import base64
import io
import os
import time
import unittest

os.environ.update(JWT_SECRET="test-secret-that-is-long-enough-32b", OPENAI_API_KEY="test", OCR_RATE_LIMIT="3")

import jwt
from PIL import Image

import app as ocr


def token(user="u1", ttl=60):
    return {"Authorization": "Bearer " + jwt.encode({"userId": user, "exp": int(time.time()) + ttl}, os.environ["JWT_SECRET"], algorithm="HS256")}


def encoded(fmt):
    buffer = io.BytesIO()
    Image.new("RGB", (4, 4), "white").save(buffer, fmt)
    return base64.b64encode(buffer.getvalue()).decode()


class OcrServiceTest(unittest.TestCase):
    def setUp(self):
        ocr._recent_requests.clear()
        self.client = ocr.app.test_client()

    def post(self, body, headers=None):
        return self.client.post("/api/process-image", json=body, headers=headers or {})

    def test_requires_a_current_token(self):
        self.assertEqual(self.post({"image_data": encoded("PNG")}).status_code, 401)
        self.assertEqual(self.post({"image_data": encoded("PNG")}, token(ttl=-1)).status_code, 401)

    def test_refuses_bad_input(self):
        self.assertEqual(self.post({"image_data": "not-base64!"}, token()).status_code, 400)
        self.assertEqual(self.post({"image_data": encoded("BMP")}, token()).status_code, 400)
        self.assertEqual(self.post({"image_data": "A" * (9 * 1024 * 1024)}, token("u2")).status_code, 413)

    def test_limits_each_user(self):
        statuses = [self.post({}, token()).status_code for _ in range(4)]
        self.assertEqual(statuses, [400, 400, 400, 429])
        self.assertEqual(self.post({}, token("other")).status_code, 400)

    def test_discards_invented_code_and_date(self):
        reward = ocr.keep_only_what_was_read({"cupon-code": "MADEUP50", "expiry_date": "2030-01-01"}, "Save on food today")
        self.assertEqual(reward["cupon-code"], "No coupon code found")
        self.assertIsNone(reward["expiry_date"])

    def test_keeps_values_present_in_the_image(self):
        reward = ocr.keep_only_what_was_read({"cupon-code": "SAVE-20", "expiry_date": "2027-03-15"}, "Code: SAVE 20 valid till 15 Mar 2027")
        self.assertEqual((reward["cupon-code"], reward["expiry_date"]), ("SAVE-20", "2027-03-15"))


if __name__ == "__main__":
    unittest.main()
