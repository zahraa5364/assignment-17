import multer, { FileFilterCallback } from "multer";
import { Request } from "express";
import { AppError } from "../utils/app_error";

// ─── File Size Limits ────────────────────────────────────────────────────────
const FILE_SIZE_LIMITS = {
  image: 5 * 1024 * 1024,   
  video: 50 * 1024 * 1024,  
  file: 10 * 1024 * 1024,   
};

// ─── Allowed MIME Types ───────────────────────────────────────────────────────
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/ogg"];
const ALLOWED_FILE_TYPES  = [
  ...ALLOWED_IMAGE_TYPES,
  ...ALLOWED_VIDEO_TYPES,
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const memoryStorage = multer.memoryStorage();

const makeFileFilter =
  (allowedTypes: string[]) =>
  (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new AppError(
          `File type not allowed. Allowed types: ${allowedTypes.join(", ")}`,
          400
        ) as any
      );
    }
  };


export const uploadImage = multer({
  storage: memoryStorage,
  limits: { fileSize: FILE_SIZE_LIMITS.image },
  fileFilter: makeFileFilter(ALLOWED_IMAGE_TYPES),
});

export const uploadVideo = multer({
  storage: memoryStorage,
  limits: { fileSize: FILE_SIZE_LIMITS.video },
  fileFilter: makeFileFilter(ALLOWED_VIDEO_TYPES),
});

export const uploadAny = multer({
  storage: memoryStorage,
  limits: { fileSize: FILE_SIZE_LIMITS.file },
  fileFilter: makeFileFilter(ALLOWED_FILE_TYPES),
});

export const uploadMultipleImages = multer({
  storage: memoryStorage,
  limits: { fileSize: FILE_SIZE_LIMITS.image },
  fileFilter: makeFileFilter(ALLOWED_IMAGE_TYPES),
});
