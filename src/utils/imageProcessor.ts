/**
 * Utility functions for processing images in editor content
 */

import { getImageUrl } from './imageUrl';

/**
 * Compress and resize an image file
 * @param file - Original image file
 * @param maxWidth - Maximum width in pixels (default: 1920)
 * @param maxHeight - Maximum height in pixels (default: 1920)
 * @param quality - JPEG quality 0-1 (default: 0.75)
 * @param maxSizeMB - Maximum file size in MB (default: 2MB)
 * @returns Compressed image file (or original if compression doesn't help)
 */
export async function compressImage(
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1920,
  quality: number = 0.75,
  maxSizeMB: number = 2
): Promise<File> {
  const originalSizeMB = file.size / (1024 * 1024);
  
  // If file is already small enough, return as-is
  if (originalSizeMB <= maxSizeMB) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Calculate new dimensions
        let width = img.width;
        let height = img.height;

        // Only resize if image is larger than max dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        // Create canvas and draw resized image
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { 
          alpha: false, // Disable alpha for JPEG
          willReadFrequently: false 
        });
        
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        // Use better image rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Determine output format - always use JPEG for better compression
        // unless original is PNG with transparency (but we disabled alpha, so JPEG is fine)
        const outputType = 'image/jpeg';
        let currentQuality = quality;

        // Function to try compression with given quality
        const tryCompress = (q: number): void => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                // If compression fails, return original
                console.warn('Compression failed, using original file');
                resolve(file);
                return;
              }

              const compressedSizeMB = blob.size / (1024 * 1024);
              const sizeReduction = ((originalSizeMB - compressedSizeMB) / originalSizeMB * 100).toFixed(1);

              // If compressed version is actually smaller, use it
              if (compressedSizeMB < originalSizeMB) {
                const compressedFile = new File(
                  [blob],
                  file.name.replace(/\.[^/.]+$/, '.jpg'), // Change extension to .jpg
                  { type: outputType }
                );
                console.log(`✅ Image compressed: ${originalSizeMB.toFixed(2)}MB → ${compressedSizeMB.toFixed(2)}MB (${sizeReduction}% reduction)`);
                resolve(compressedFile);
              } else if (compressedSizeMB <= maxSizeMB) {
                // Even if bigger than original, if it's under maxSizeMB, use it
                const compressedFile = new File(
                  [blob],
                  file.name.replace(/\.[^/.]+$/, '.jpg'),
                  { type: outputType }
                );
                console.log(`⚠️ Image slightly larger but under limit: ${originalSizeMB.toFixed(2)}MB → ${compressedSizeMB.toFixed(2)}MB`);
                resolve(compressedFile);
              } else if (q > 0.5 && q > quality - 0.3) {
                // Try lower quality
                tryCompress(Math.max(0.5, q - 0.1));
              } else if (width > maxWidth * 0.6) {
                // Try smaller dimensions
                const newWidth = Math.round(width * 0.8);
                const newHeight = Math.round(height * 0.8);
                canvas.width = newWidth;
                canvas.height = newHeight;
                ctx.drawImage(img, 0, 0, newWidth, newHeight);
                tryCompress(0.7);
              } else {
                // Last resort: return the compressed version even if it's not ideal
                // Better than failing completely
                const compressedFile = new File(
                  [blob],
                  file.name.replace(/\.[^/.]+$/, '.jpg'),
                  { type: outputType }
                );
                console.warn(`⚠️ Image still large after compression: ${compressedSizeMB.toFixed(2)}MB, using compressed version`);
                resolve(compressedFile);
              }
            },
            outputType,
            q
          );
        };

        // Start compression
        tryCompress(currentQuality);
      };
      img.onerror = () => {
        console.warn('Failed to load image for compression, using original');
        resolve(file);
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      console.warn('Failed to read file for compression, using original');
      resolve(file);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Extracts base64 images from HTML content and uploads them
 * @param htmlContent - HTML content that may contain base64 images
 * @param uploadCallback - Function to upload image file and return URL
 * @returns HTML content with base64 images replaced by server URLs
 */
export async function processImagesInContent(
  htmlContent: string,
  uploadCallback: (file: File) => Promise<string>
): Promise<string> {
  // Find all base64 image data URLs
  const base64Regex = /<img[^>]+src="(data:image\/[^;]+;base64,[^"]+)"[^>]*>/g;
  const matches = Array.from(htmlContent.matchAll(base64Regex));
  
  if (matches.length === 0) {
    return htmlContent; // No base64 images found
  }

  let processedContent = htmlContent;

  // Process each base64 image
  for (const match of matches) {
    const base64Data = match[1];
    
    try {
      // Convert base64 to blob
      const response = await fetch(base64Data);
      const blob = await response.blob();
      
      // Determine file extension from MIME type
      const mimeType = blob.type;
      const extension = mimeType.split('/')[1] || 'png';
      
      // Create a File object from blob
      let file = new File([blob], `image-${Date.now()}.${extension}`, { type: blob.type });
      
      // Compress image before upload to reduce size
      try {
        file = await compressImage(file);
        console.log(`✅ Image compressed: ${(blob.size / 1024 / 1024).toFixed(2)}MB → ${(file.size / 1024 / 1024).toFixed(2)}MB`);
      } catch (compressError) {
        console.warn('Failed to compress image, uploading original:', compressError);
        // Continue with original file if compression fails
      }
      
      // Upload the image
      const imageUrl = await uploadCallback(file);
      
      // Ensure the URL is absolute (using API base URL) so it loads correctly
      const absoluteImageUrl = getImageUrl(imageUrl);
      
      // Replace base64 data URL with server URL
      processedContent = processedContent.replace(
        base64Data,
        absoluteImageUrl
      );
    } catch (error) {
      console.error('Failed to process image:', error);
      // Keep the base64 image if upload fails
    }
  }

  return processedContent;
}

/**
 * Extracts all image URLs from HTML content
 * @param htmlContent - HTML content
 * @returns Array of image URLs (both base64 and regular URLs)
 */
export function extractImageUrls(htmlContent: string): string[] {
  const imgRegex = /<img[^>]+src="([^"]+)"[^>]*>/g;
  const matches = Array.from(htmlContent.matchAll(imgRegex));
  return matches.map(match => match[1]);
}

/**
 * Checks if content contains base64 images
 * @param htmlContent - HTML content
 * @returns true if content contains base64 images
 */
export function hasBase64Images(htmlContent: string): boolean {
  const base64Regex = /data:image\/[^;]+;base64,/;
  return base64Regex.test(htmlContent);
}

