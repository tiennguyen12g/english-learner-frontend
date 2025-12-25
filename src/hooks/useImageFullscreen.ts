import { useState, useCallback, useRef } from 'react';

/**
 * Hook for managing full-screen image viewer state
 * @returns Object with viewer state and control functions
 */
export function useImageFullscreen() {
  const [isOpen, setIsOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>('');

  const openViewer = useCallback((url: string) => {
    setImageUrl(url);
    setIsOpen(true);
  }, []);

  const closeViewer = useCallback(() => {
    setIsOpen(false);
    // Dispatch custom event to notify that viewer closed
    // This allows components to re-setup image handlers if needed
    window.dispatchEvent(new CustomEvent('image-viewer-closed'));
    // Clear image URL after animation completes
    setTimeout(() => setImageUrl(''), 200);
  }, []);

  return {
    isOpen,
    imageUrl,
    openViewer,
    closeViewer,
  };
}

