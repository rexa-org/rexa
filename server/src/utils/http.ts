/** An error whose message is safe to send to the client. */
export class HttpError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}
