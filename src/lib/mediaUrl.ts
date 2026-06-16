/**
 * Resolves a backend media URL to ensure it works in all environments.
 *
 * Problem: /storage/... paths are served as STATIC files by the web server,
 * completely bypassing Laravel's CORS middleware. When the frontend (Vercel)
 * makes a cross-origin XHR/fetch request to these paths via ngrok, the
 * preflight OPTIONS request fails with "No Access-Control-Allow-Origin header".
 *
 * Fix: Rewrite /storage/{path} URLs to /api/v1/media/{path} — a real Laravel
 * route that flows through the CORS middleware, returning the file with the
 * correct Access-Control-Allow-Origin header.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://tighten-epidermal-hug.ngrok-free.dev';

export function resolveMediaUrl(url: string | null | undefined): string | null {
    if (!url) return null;

    let resolved = url;

    // 1. Normalize localhost/127.0.0.1 origins to the configured API base URL
    if (/https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(resolved)) {
        try {
            const urlObj = new URL(resolved);
            const baseObj = new URL(API_BASE_URL);
            urlObj.protocol = baseObj.protocol;
            urlObj.hostname = baseObj.hostname;
            urlObj.port = baseObj.port;
            resolved = urlObj.toString();
        } catch {
            // If URL parsing fails, keep original
        }
    }

    // 2. Rewrite /storage/{path} → /api/v1/media/{path}
    //    This forces the request through Laravel (CORS-aware) instead of the
    //    static file server (CORS-blind).
    try {
        const urlObj = new URL(resolved);
        const storageMatch = urlObj.pathname.match(/^\/storage\/(.+)$/);
        if (storageMatch) {
            urlObj.pathname = `/api/v1/media/${storageMatch[1]}`;
            resolved = urlObj.toString();
        }
    } catch {
        // If URL parsing fails, keep original
    }

    return resolved;
}
