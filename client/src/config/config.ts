const trim = (value: string | undefined) => (value ?? '').trim();

const envApiUrl = trim(import.meta.env.VITE_API_URL).replace(/\/+$/, '');
const envDemo = trim(import.meta.env.VITE_DEMO_MODE).toLowerCase();
const envOcrUrl = trim(import.meta.env.VITE_OCR_URL).replace(/\/+$/, '');

const resolveDemoMode = (): boolean => {
    if (envDemo === 'true' || envDemo === '1') return true;
    if (envDemo === 'false' || envDemo === '0') return false;
    if (envApiUrl) return false;
    // Local `vite` still talks to a local API unless demo mode is forced.
    if (import.meta.env.DEV) return false;
    // Production builds without an API URL stay usable as a static demo.
    return true;
};

export const CONFIG = {
    API_URL: envApiUrl || (import.meta.env.DEV ? 'http://localhost:5000/api' : ''),
    APP_NAME: 'reXa',
    TOKEN_KEY: 'token',
    DEMO_MODE: resolveDemoMode(),
    OCR_URL: envOcrUrl,
};
