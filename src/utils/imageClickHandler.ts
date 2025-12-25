/**
 * Utility to make images in HTML content clickable for full-screen viewing
 * Uses event delegation for better reliability - single listener on container
 * 
 * @param containerSelector - CSS selector for the container element (e.g., '.article-content')
 * @param onImageClick - Callback function that receives the image URL when an image is clicked
 * @returns Cleanup function to remove event listeners
 */
export function makeImagesClickable(
  containerSelector: string,
  onImageClick: (imageUrl: string) => void
): () => void {
  const container = document.querySelector(containerSelector);
  if (!container) {
    console.warn(`[makeImagesClickable] Container not found: ${containerSelector}`);
    return () => {}; // Return empty cleanup function
  }

  // Use event delegation - single click handler on container
  const clickHandler = (e: Event) => {
    const target = e.target as HTMLElement;
    // Check if clicked element is an image or inside an image
    const img = target.closest('img');
    if (img) {
      e.preventDefault();
      e.stopPropagation();
      
      const imageUrl = img.src || img.getAttribute('src') || '';
      if (imageUrl) {
        onImageClick(imageUrl);
      }
    }
  };

  // Hover handler for images
  const mouseEnterHandler = (e: Event) => {
    const target = e.target as HTMLElement;
    const img = target.closest('img');
    if (img) {
      img.style.opacity = '0.9';
    }
  };

  const mouseLeaveHandler = (e: Event) => {
    const target = e.target as HTMLElement;
    const img = target.closest('img');
    if (img) {
      img.style.opacity = '1';
    }
  };

  // Add event listeners to container (event delegation)
  container.addEventListener('click', clickHandler, true); // Use capture phase
  container.addEventListener('mouseenter', mouseEnterHandler, true);
  container.addEventListener('mouseleave', mouseLeaveHandler, true);

  // Style all images in the container
  const images = container.querySelectorAll('img');
  images.forEach((img) => {
    img.style.cursor = 'pointer';
    img.style.transition = 'opacity 0.2s';
  });

  // Return cleanup function
  return () => {
    container.removeEventListener('click', clickHandler, true);
    container.removeEventListener('mouseenter', mouseEnterHandler, true);
    container.removeEventListener('mouseleave', mouseLeaveHandler, true);
    
    // Reset styles
    images.forEach((img) => {
      img.style.cursor = '';
      img.style.opacity = '';
    });
  };
}


