import React, { useEffect, useRef } from 'react';
import { MdClose, MdZoomIn, MdZoomOut } from 'react-icons/md';

interface ImageFullscreenViewerProps {
  imageUrl: string;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Full-screen image viewer component
 * Supports touch gestures for mobile devices
 */
export default function ImageFullscreenViewer({
  imageUrl,
  isOpen,
  onClose,
}: ImageFullscreenViewerProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef(1);
  const positionRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const lastTouchDistanceRef = useRef(0);

  // Reset zoom and position when image changes or modal closes
  useEffect(() => {
    if (!isOpen) {
      scaleRef.current = 1;
      positionRef.current = { x: 0, y: 0 };
      if (imageRef.current) {
        imageRef.current.style.transform = 'scale(1) translate(0, 0)';
      }
    }
  }, [isOpen, imageUrl]);

  // Handle keyboard events
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleZoomIn = () => {
    scaleRef.current = Math.min(scaleRef.current + 0.25, 3);
    updateTransform();
  };

  const handleZoomOut = () => {
    scaleRef.current = Math.max(scaleRef.current - 0.25, 0.5);
    updateTransform();
  };

  const handleResetZoom = () => {
    scaleRef.current = 1;
    positionRef.current = { x: 0, y: 0 };
    updateTransform();
  };

  const updateTransform = () => {
    if (imageRef.current) {
      imageRef.current.style.transform = `scale(${scaleRef.current}) translate(${positionRef.current.x}px, ${positionRef.current.y}px)`;
    }
  };

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scaleRef.current > 1) {
      isDraggingRef.current = true;
      dragStartRef.current = {
        x: e.clientX - positionRef.current.x,
        y: e.clientY - positionRef.current.y,
      };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingRef.current && scaleRef.current > 1) {
      positionRef.current = {
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y,
      };
      updateTransform();
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      // Single touch - start drag
      if (scaleRef.current > 1) {
        isDraggingRef.current = true;
        dragStartRef.current = {
          x: e.touches[0].clientX - positionRef.current.x,
          y: e.touches[0].clientY - positionRef.current.y,
        };
      }
    } else if (e.touches.length === 2) {
      // Two touches - pinch to zoom
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
      lastTouchDistanceRef.current = distance;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDraggingRef.current && scaleRef.current > 1) {
      // Single touch drag
      positionRef.current = {
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y,
      };
      updateTransform();
    } else if (e.touches.length === 2) {
      // Pinch to zoom
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );

      if (lastTouchDistanceRef.current > 0) {
        const scaleChange = distance / lastTouchDistanceRef.current;
        scaleRef.current = Math.max(0.5, Math.min(scaleRef.current * scaleChange, 3));
        updateTransform();
      }
      lastTouchDistanceRef.current = distance;
    }
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
    lastTouchDistanceRef.current = 0;
  };

  // Handle double-click to zoom
  const handleDoubleClick = () => {
    if (scaleRef.current === 1) {
      scaleRef.current = 2;
    } else {
      handleResetZoom();
    }
    updateTransform();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center"
      onClick={(e) => {
        // Close on background click (not on image)
        if (e.target === containerRef.current) {
          onClose();
        }
      }}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-3 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full text-white transition-all"
        aria-label="Close"
      >
        <MdClose className="w-6 h-6" />
      </button>

      {/* Zoom controls */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 flex gap-2">
        <button
          onClick={handleZoomOut}
          className="p-3 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full text-white transition-all"
          aria-label="Zoom out"
        >
          <MdZoomOut className="w-5 h-5" />
        </button>
        <button
          onClick={handleResetZoom}
          className="px-4 py-3 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full text-white text-sm transition-all"
          aria-label="Reset zoom"
        >
          {Math.round(scaleRef.current * 100)}%
        </button>
        <button
          onClick={handleZoomIn}
          className="p-3 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full text-white transition-all"
          aria-label="Zoom in"
        >
          <MdZoomIn className="w-5 h-5" />
        </button>
      </div>

      {/* Image */}
      <img
        ref={imageRef}
        src={imageUrl}
        alt="Full screen view"
        className="max-w-full max-h-full object-contain transition-transform duration-200 ease-out cursor-move"
        style={{
          transform: `scale(${scaleRef.current}) translate(${positionRef.current.x}px, ${positionRef.current.y}px)`,
          touchAction: 'none',
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onDoubleClick={handleDoubleClick}
        draggable={false}
      />
    </div>
  );
}

