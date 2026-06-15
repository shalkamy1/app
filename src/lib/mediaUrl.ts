/**
 * Resolves a backend media URL to ensure it works in all environments.
 *
 * When accessing via ngrok, direct <img src="..."> loads are blocked by the
 * ngrok browser-warning page. The workaround is to append the
 * `ngrok-skip-browser-warning` query parameter, which bypasses the warning
 * for direct resource requests.
 *
 * This utility also handles cases where the URL may point to localhost
 * by rewriting it to use the configured API base URL.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://tighten-epidermal-hug.ngrok-free.dev';

export function resolveMediaUrl(url: string | null | undefined): string | null {
    if (!url) return null;

    let resolved = url;

    // If the URL points to localhost/127.0.0.1, rewrite the origin to the API base URL
    if (/https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(resolved)) {
        const urlObj = new URL(resolved);
        const baseObj = new URL(API_BASE_URL);
        urlObj.protocol = baseObj.protocol;
        urlObj.hostname = baseObj.hostname;
        urlObj.port = baseObj.port;
        resolved = urlObj.toString();
    }

    // Append ngrok bypass param if the URL goes through ngrok
    if (resolved.includes('ngrok')) {
        const separator = resolved.includes('?') ? '&' : '?';
        resolved = `${resolved}${separator}ngrok-skip-browser-warning=1`;
    }

    return resolved;
}
