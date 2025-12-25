import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Login from "@components/auth/Login";
import SignUp from "@components/auth/SignUp";
import LanguageSwitcher from "@components/LanguageSwitcher";
import AuthLayout from "@/layout/AuthLayout";
import { useLoginMutation, useRegisterMutation } from "@/state/queries/auth.query";
import { useToastSeri } from "@/hooks/useToastSeri";
import { Notification } from "@tnbt/react-favorit-style";
import type { NotificationPosition } from "@tnbt/react-favorit-style";
import { useAuthStore } from "@/state/zustand";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  const { notificationToasts, successToast, errorToast, removeToast } = useToastSeri();
  
  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();
  const { setAuth } = useAuthStore();

  // Helper to get position classes for toast rendering
  const getPositionClasses = (position: NotificationPosition = "top-right"): string => {
    const positionMap: Record<NotificationPosition, string> = {
      "top-left": "fixed top-4 left-4",
      "top-center": "fixed top-4 left-1/2 -translate-x-1/2",
      "top-right": "fixed top-4 right-4",
      "bottom-left": "fixed bottom-4 left-4",
      "bottom-center": "fixed bottom-4 left-1/2 -translate-x-1/2",
      "bottom-right": "fixed bottom-4 right-4",
    };
    return positionMap[position];
  };

  // Group toasts by position for rendering
  const toastsByPosition = useMemo(() => {
    const grouped: Record<NotificationPosition, typeof notificationToasts> = {
      "top-left": [],
      "top-center": [],
      "top-right": [],
      "bottom-left": [],
      "bottom-center": [],
      "bottom-right": [],
    };

    notificationToasts.forEach((toast) => {
      const position = toast.position || "top-right";
      grouped[position].push(toast);
    });

    return grouped;
  }, [notificationToasts]);

  // Disable scroll when component mounts
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  /**
   * Split full name into firstName and lastName
   * If name is "John Doe", returns { firstName: "John", lastName: "Doe" }
   * If name is "John", returns { firstName: "John", lastName: undefined }
   */
  const splitName = (fullName: string): { firstName?: string; lastName?: string } => {
    const trimmed = fullName.trim();
    if (!trimmed) return {};
    
    const parts = trimmed.split(/\s+/);
    if (parts.length === 1) {
      return { firstName: parts[0] };
    }
    
    const firstName = parts[0];
    const lastName = parts.slice(1).join(' ');
    return { firstName, lastName };
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await loginMutation.mutateAsync({
        email,
        password,
      });

      if (response.status === 'Success') {
        // Save user data to Zustand store (will persist to localStorage)
        setAuth(response.data);
        
        successToast(
          'Login Successful',
          `Welcome back, ${response.data.email}!`
        );
        // Navigate to dashboard or home after successful login
        // TODO: Update with your actual dashboard route
        setTimeout(() => {
          navigate('/');
        }, 1000);
      } else {
        errorToast(
          'Login Failed',
          response.message || 'Invalid email or password'
        );
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.result?.message 
        || error?.response?.data?.message 
        || error?.message 
        || 'An error occurred during login';
      
      errorToast(
        'Login Failed',
        errorMessage
      );
    }
  };

  const handleSignUp = async (name: string, email: string, password: string) => {
    try {
      const { firstName, lastName } = splitName(name);
      
      const response = await registerMutation.mutateAsync({
        email,
        password,
        firstName,
        lastName,
      });

      // Backend returns ResponseDataOutput format
      if (response.status === 'Success') {
        const result = response.result as any;
        if (result && (result.status === 'Success' || result.user)) {
          successToast(
            'Registration Successful',
            'Your account has been created successfully!'
          );
          // Switch to login after successful registration
          setTimeout(() => {
            setIsLogin(true);
          }, 1500);
        } else {
          errorToast(
            'Registration Failed',
            result?.message || 'Failed to create account'
          );
        }
      } else {
        const errorResult = response.result as any;
        errorToast(
          'Registration Failed',
          errorResult?.message || errorResult?.errorMessage || 'Failed to create account'
        );
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.result?.message 
        || error?.response?.data?.result?.errorMessage
        || error?.response?.data?.message 
        || error?.message 
        || 'An error occurred during registration';
      
      errorToast(
        'Registration Failed',
        errorMessage
      );
    }
  };

  const handleSocialAuth = (provider: "github" | "google" | "facebook") => {
    console.log(`Social ${isLogin ? "Login" : "Sign Up"}:`, provider);
    // Add your social auth logic here
    errorToast(
      'Coming Soon',
      `${provider} authentication is not yet implemented`
    );
  };

  const handleForgotPassword = () => {
    console.log("Forgot Password");
    // Add your forgot password logic here
    errorToast(
      'Coming Soon',
      'Password reset feature is not yet implemented'
    );
  };

  return (
    <AuthLayout>
      {/* Content */}
      <div className="relative self-stretch w-full flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md">
          {isLogin ? (
            <Login 
              onLogin={handleLogin} 
              onSocialLogin={handleSocialAuth} 
              onSwitchToSignUp={() => setIsLogin(false)} 
              onForgotPassword={handleForgotPassword} 
            />
          ) : (
            <SignUp 
              onSignUp={handleSignUp} 
              onSocialSignUp={handleSocialAuth} 
              onSwitchToLogin={() => setIsLogin(true)}
              setSwitchToLogin={setIsLogin}
            />
          )}

          {/* Language Switcher */}
          {/* <div className="mt-6 flex justify-center">
            <div className="bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm rounded-lg p-2 border border-white/30">
              <LanguageSwitcher />
            </div>
          </div> */}
        </div>
      </div>

      {/* Render toasts grouped by position */}
      {(Object.keys(toastsByPosition) as NotificationPosition[]).map((position) => {
        const toasts = toastsByPosition[position];
        if (toasts.length === 0) return null;

        return (
          <div key={position} className={`${getPositionClasses(position)} z-50 space-y-2`}>
            {toasts.map((toast) => (
              <Notification key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
            ))}
          </div>
        );
      })}
    </AuthLayout>
  );
}

