import axios, { type AxiosInstance, type AxiosRequestConfig, AxiosError } from 'axios';

/**
 * Get API Base URL
 * Priority:
 * 1. Environment variable VITE_API_BASE_URL (if set)
 * 2. Auto-detect from current hostname (for mobile/remote access)
 * 3. Default to localhost for local development
 */
function getApiBaseUrl(): string {
  // If environment variable is set, use it (highest priority)
  if (import.meta.env.VITE_API_BASE_URL) {
    console.log('🔵 [API Client] Using API URL from environment variable:', import.meta.env.VITE_API_BASE_URL);
    return import.meta.env.VITE_API_BASE_URL;
  }

  // Get current hostname and protocol from browser
  const hostname = window.location.hostname;
  const protocol = window.location.protocol; // Will be 'https:' if frontend is HTTPS
  
  console.log('🔵 [API Client] Current hostname:', hostname);
  console.log('🔵 [API Client] Current protocol:', protocol);
  
  // Use nginx proxy on port 443 (HTTPS) - nginx will forward to backend on port 3000 (HTTP)
  // This ensures proper cookie handling with sameSite: 'none' and secure: true
  const apiUrl = `${protocol}//${hostname}:443`;
  console.log('✅ [API Client] Using nginx proxy API URL:', apiUrl);
  console.log('ℹ️ [API Client] Nginx will forward requests to backend on port 3000');
  
  return apiUrl;
}

// Initialize API_BASE_URL at module load time
const API_BASE_URL = getApiBaseUrl();
console.log('🔵 [API Client] Final API Base URL:', API_BASE_URL);

/**
 * Axios instance with default configuration
 * - withCredentials: true is required for httpOnly cookies (access_token, refresh_token)
 * - Base URL configured for the backend API
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Required for httpOnly cookies
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Log the actual baseURL being used (for debugging)
console.log('🔵 [API Client] Axios instance created with baseURL:', apiClient.defaults.baseURL);

/**
 * Request interceptor
 * Can be used to add auth tokens to headers if needed (though backend uses cookies)
 */
apiClient.interceptors.request.use(
  (config) => {
    // Log the full URL being used for debugging
    const fullUrl = config.baseURL ? `${config.baseURL}${config.url}` : config.url;
    console.log(`🔵 [API Client] Making ${config.method?.toUpperCase()} request to:`, fullUrl);
    console.log(`🔵 [API Client] BaseURL:`, config.baseURL, '| URL:', config.url);
    console.log(`🔵 [API Client] withCredentials:`, config.withCredentials);
    console.log(`🔵 [API Client] Cookies available:`, document.cookie);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor
 * Handles common error cases, automatic token refresh, and logging
 */

// Track if we're currently refreshing the token to prevent multiple refresh calls
let isRefreshing = false;
// Queue of failed requests that will be retried after token refresh
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (error?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    // Handle common errors
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const data = error.response.data as any;

      if (status === 401) {
        // Unauthorized - try to refresh token
        console.log('🔵 [API Client] Received 401 Unauthorized - Attempting to refresh token...');

        // Don't retry if this is already a refresh token request (to avoid infinite loop)
        if (originalRequest.url?.includes('/refresh-token')) {
          console.error('❌ [API Client] Refresh token failed - User needs to login again');
          // Clear auth and redirect to login would happen here
          return Promise.reject(error);
        }

        // If we're already refreshing, queue this request
        if (isRefreshing) {
          console.log('🔵 [API Client] Token refresh already in progress - Queuing request');
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then(() => {
              // Retry the original request after token is refreshed
              return apiClient(originalRequest);
            })
            .catch((err) => {
              return Promise.reject(err);
            });
        }

        // Start refreshing token
        isRefreshing = true;
        originalRequest._retry = true; // Mark request to prevent infinite retry

        try {
          console.log('🔵 [API Client] Calling refresh token endpoint...');
          // Import refreshToken function dynamically to avoid circular dependency
          const { refreshToken } = await import('./auth.api');
          
          await refreshToken();
          console.log('✅ [API Client] Token refreshed successfully');
          
          // Process queued requests
          processQueue(null, null);
          isRefreshing = false;

          // Retry the original request with new token (cookies are automatically sent)
          return apiClient(originalRequest);
        } catch (refreshError) {
          console.error('❌ [API Client] Token refresh failed:', refreshError);
          // Clear auth store and redirect to login
          processQueue(refreshError, null);
          isRefreshing = false;
          
          // Clear auth state - dispatch custom event for app to handle
          // The app can listen to this event and redirect to login
          window.dispatchEvent(new CustomEvent('auth:refresh-failed', { 
            detail: { error: refreshError } 
          }));
          
          return Promise.reject(refreshError);
        }
      } else if (status === 403) {
        console.error('❌ [API Client] Forbidden request (403)');
      } else if (status >= 500) {
        console.error('❌ [API Client] Server error:', data);
      }
    } else if (error.code === 'ERR_NETWORK' || error.message?.includes('ERR_CONNECTION_REFUSED')) {
      // Network error - backend server not running or unreachable
      console.error('❌ [API Client] Network error - Backend server may not be running');
      console.error('❌ [API Client] Check if backend is running on:', error.config?.baseURL || API_BASE_URL);
    } else if (error.request) {
      // Request was made but no response received
      console.error('❌ [API Client] No response received - Backend server may not be running');
      console.error('❌ [API Client] Request URL:', error.config?.url);
      console.error('❌ [API Client] Base URL:', error.config?.baseURL);
    } else {
      // Error in request setup
      console.error('❌ [API Client] Error setting up request:', error.message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
