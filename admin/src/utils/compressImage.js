const MAX_WIDTH = 1200;
const MAX_HEIGHT = 1200;
const JPEG_QUALITY = 0.82;
const MAX_BYTES = 900 * 1024;

function isImageFile(file) {
  return (
    file?.type?.startsWith("image/") ||
    /\.(png|jpe?g|webp|avif|gif)$/i.test(file?.name || "")
  );
}

function isAvifFile(file) {
  return file?.type === "image/avif" || /\.avif$/i.test(file?.name || "");
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      let result = reader.result;
      if (
        typeof result === "string" &&
        result.startsWith("data:application/octet-stream") &&
        isAvifFile(file)
      ) {
        result = result.replace(
          "data:application/octet-stream",
          "data:image/avif",
        );
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image file"));
    };

    img.src = url;
  });
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to compress image"));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality,
    );
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read compressed image"));
    reader.readAsDataURL(blob);
  });
}

export async function compressImageFile(file) {
  if (!isImageFile(file)) {
    throw new Error("Please upload a valid image file (PNG, JPG, WEBP, or AVIF)");
  }

  if (isAvifFile(file)) {
    return fileToDataUrl(file);
  }

  const img = await loadImage(file);
  const scale = Math.min(MAX_WIDTH / img.width, MAX_HEIGHT / img.height, 1);
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  let quality = JPEG_QUALITY;
  let blob = await canvasToBlob(canvas, quality);

  while (blob.size > MAX_BYTES && quality > 0.5) {
    quality -= 0.08;
    blob = await canvasToBlob(canvas, quality);
  }

  return blobToDataUrl(blob);
}
