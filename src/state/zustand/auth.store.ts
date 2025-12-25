import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User } from '@/types/api.types';

/**
 * Auth Store State Interface
 */
interface AuthState {
  // User data
  user: User | null;
  isAuthenticated: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setAuth: (user: User) => void;
  clearAuth: () => void;
  updateUser: (updates: Partial<User>) => void;
}

/**
 * Auth Store with localStorage persistence
 * 
 * Note: Tokens are stored in httpOnly cookies by the backend,
 * so we only store user profile data here.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // Initial state
      user: null,
      isAuthenticated: false,

      // Set user data
      setUser: (user) => {
        set({
          user,
          isAuthenticated: !!user,
        });
      },

      // Set authentication (user logged in)
      setAuth: (user) => {
        set({
          user,
          isAuthenticated: true,
        });
      },

      // Clear authentication (user logged out)
      clearAuth: () => {
        set({
          user: null,
          isAuthenticated: false,
        });
      },

      // Update user data partially (with deep merge for nested objects)
      updateUser: (updates) => {
        console.log("🔵 [updateUser] Updating user with:", updates);
        set((state) => {
          if (!state.user) {
            console.log("❌ [updateUser] No user in state");
            return { user: null };
          }
          
          console.log("🔵 [updateUser] Current user:", state.user);
          
          // Deep merge for nested objects like profile
          const updatedUser = { ...state.user };
          
          // Handle profile separately for deep merge
          if (updates.profile) {
            if (state.user.profile) {
              updatedUser.profile = { ...state.user.profile, ...updates.profile };
            } else {
              updatedUser.profile = { ...updates.profile };
            }
            console.log("🔵 [updateUser] Updated profile:", updatedUser.profile);
          }
          
          // Merge other top-level properties (except profile which we handled above)
          Object.keys(updates).forEach((key) => {
            if (key !== 'profile') {
              (updatedUser as any)[key] = (updates as any)[key];
            }
          });
          
          console.log("✅ [updateUser] Final updated user:", updatedUser);
          return { user: updatedUser };
        });
      },
    }),
    {
      name: 'auth-storage', // localStorage key
      storage: createJSONStorage(() => localStorage),
      // Only persist user data, not isAuthenticated (will be derived from user)
      partialize: (state) => ({
        user: state.user,
        // isAuthenticated will be computed from user presence
      }),
    }
  )
);

/**
 * Helper hook to check if user is authenticated
 */
export const useIsAuthenticated = () => {
  const user = useAuthStore((state) => state.user);
  return !!user;
};

/**
 * Helper hook to get current user
 */
export const useCurrentUser = () => {
  return useAuthStore((state) => state.user);
};
