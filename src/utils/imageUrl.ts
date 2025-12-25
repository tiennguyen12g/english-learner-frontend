/**
 * Utility to get the correct image URL
 * Converts relative URLs to use the API base URL so images load correctly
 */

/**
 * Get API Base URL (same logic as client.ts)
 * This should match the API client base URL exactly
 */
function getApiBaseUrl(): string {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  // Always use nginx proxy on port 443 for image loading
  // This matches the API client configuration
  return `${protocol}//${hostname}:443`;
}

/**
 * Convert relative image URL to absolute URL using API base URL
 * This ensures images load correctly in both development and production
 * 
 * @param imageUrl - Relative URL (e.g., /uploads/articles/...) or absolute URL
 * @returns Absolute URL that will work for image loading
 */
export function getImageUrl(imageUrl: string | undefined | null): string {
  if (!imageUrl) {
    return '';
  }

  // If already an absolute URL (starts with http:// or https://), normalize it
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    // Normalize localhost/network IP URLs to use port 443
    const url = new URL(imageUrl);
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname.startsWith('172.16.')) {
      // If port is missing or not 443, set it to 443
      if (!url.port || url.port !== '443') {
        url.port = '443';
        return url.toString();
      }
    }
    return imageUrl;
  }

  // If it's a relative URL starting with /, prepend API base URL
  if (imageUrl.startsWith('/')) {
    const apiBaseUrl = getApiBaseUrl();
    // Remove trailing slash from API base URL if present
    const baseUrl = apiBaseUrl.endsWith('/') ? apiBaseUrl.slice(0, -1) : apiBaseUrl;
    return `${baseUrl}${imageUrl}`;
  }

  // If it's a relative URL without leading slash, add it
  return `/${imageUrl}`;
}

