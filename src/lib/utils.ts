import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function resizeImage(fileOrDataUri: File | string, maxWidth = 1024, maxHeight = 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = typeof fileOrDataUri === 'string' ? fileOrDataUri : URL.createObjectURL(fileOrDataUri);

    img.onload = () => {
      if (typeof fileOrDataUri !== 'string') {
        URL.revokeObjectURL(img.src);
      }

      let { width, height } = img;

      if (width <= maxWidth && height <= maxHeight) {
        // If the image is already smaller than the max dimensions, no need to resize.
        // We still need to draw it to a canvas to ensure we have a data URI.
         if (typeof fileOrDataUri === 'string' && fileOrDataUri.startsWith('data:')) {
            resolve(fileOrDataUri);
            return;
        }
      }

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        return reject(new Error('Could not get canvas context.'));
      }

      ctx.drawImage(img, 0, 0, width, height);

      // For JPEGs, you can also specify the quality
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9); 
      resolve(dataUrl);
    };

    img.onerror = (error) => {
      if (typeof fileOrDataUri !== 'string') {
         URL.revokeObjectURL(img.src);
      }
      reject(error);
    };
  });
}
