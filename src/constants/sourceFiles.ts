export const ALLOWED_SOURCE_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_SOURCE_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_SOURCE_FILE_NAME_LENGTH = 255;
