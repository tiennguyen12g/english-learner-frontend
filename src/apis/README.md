# API Client Documentation

This folder contains all API client functions for communicating with the backend.

## Structure

```
apis/
  ├── client.ts          # Axios instance with configuration
  ├── auth.api.ts        # Authentication API functions
  ├── index.tsx          # Main export file
  └── README.md          # This file
```

## Configuration

The API client uses environment variables for configuration. Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:3000
```

If not specified, it defaults to `http://localhost:3000` (typical NestJS backend port).

## Usage

### Import API Functions

```typescript
// Import individual functions
import { registerUser, loginUser, logoutUser } from '@apis';

// Or import the API object
import { AuthAPI } from '@apis';

// Or import types
import type { LoginRequest, RegisterRequest, User } from '@apis';
```

### Authentication APIs

#### Register User

```typescript
import { registerUser } from '@apis';

const handleRegister = async () => {
  try {
    const response = await registerUser({
      email: 'user@example.com',
      password: 'password123',
      firstName: 'John', // optional
      lastName: 'Doe',   // optional
    });

    if (response.status === 'Success') {
      console.log('Registration successful:', response.result);
    } else {
      console.error('Registration failed:', response.result);
    }
  } catch (error) {
    console.error('Registration error:', error);
  }
};
```

#### Login User

```typescript
import { loginUser } from '@apis';

const handleLogin = async () => {
  try {
    const response = await loginUser({
      email: 'user@example.com',
      password: 'password123',
      network_name: 'web', // optional
    });

    if (response.status === 'Success') {
      console.log('Login successful:', response.data);
      // Access tokens are automatically stored in httpOnly cookies
    } else {
      console.error('Login failed:', response.message);
    }
  } catch (error) {
    console.error('Login error:', error);
  }
};
```

**Note:** The backend automatically sets `access_token` and `refresh_token` as httpOnly cookies on successful login. These cookies are sent automatically with subsequent requests.

#### Refresh Token

```typescript
import { refreshToken } from '@apis';

const handleRefreshToken = async () => {
  try {
    const response = await refreshToken();
    // New tokens are automatically set in cookies by the backend
    console.log('Token refreshed:', response.success);
  } catch (error) {
    console.error('Refresh token error:', error);
  }
};
```

#### Logout User

```typescript
import { logoutUser } from '@apis';

const handleLogout = async () => {
  try {
    const response = await logoutUser();
    // Cookies are automatically cleared by the backend
    console.log('Logged out:', response.message);
  } catch (error) {
    console.error('Logout error:', error);
  }
};
```

### Using with React Query

```typescript
import { useMutation } from '@tanstack/react-query';
import { loginUser, registerUser } from '@apis';

// Login mutation
export const useLoginMutation = () => {
  return useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      if (data.status === 'Success') {
        // Handle successful login
        console.log('User logged in:', data.data);
      }
    },
    onError: (error) => {
      // Handle error
      console.error('Login error:', error);
    },
  });
};

// Register mutation
export const useRegisterMutation = () => {
  return useMutation({
    mutationFn: registerUser,
  });
};
```

## TypeScript Types

All API types are exported from `@apis`:

```typescript
import type {
  User,
  UserRole,
  UserProfile,
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  RefreshTokenResponse,
  LogoutResponse,
  ResponseDataOutput,
  ApiStatus,
} from '@apis';
```

## Cookie-Based Authentication

The backend uses httpOnly cookies for authentication:

- **access_token**: Short-lived token (15 minutes), automatically sent with requests
- **refresh_token**: Long-lived token (30 days), used to refresh access token

The axios client is configured with `withCredentials: true` to ensure cookies are sent with requests.

## Error Handling

The API client includes error interceptors that handle common HTTP errors. You can extend the interceptors in `client.ts` to add custom error handling logic.

```typescript
// Example: Custom error handling in client.ts
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - could trigger token refresh
      // or redirect to login
    }
    return Promise.reject(error);
  }
);
```

## Adding New APIs

To add new API endpoints:

1. Create a new file: `apis/[feature].api.ts`
2. Import and use `apiClient` from `./client`
3. Export functions from the file
4. Add exports to `apis/index.tsx`

Example:

```typescript
// apis/user.api.ts
import { apiClient } from './client';

export const getUserProfile = async (userId: string) => {
  const response = await apiClient.get(`/api/v1/users/${userId}`);
  return response.data;
};

// apis/index.tsx
export { getUserProfile } from './user.api';
```
