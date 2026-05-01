import { Request, Response, NextFunction } from "express";
import {
  uploadFile,
  getFileUrl,
  getSignedDownloadUrl,
  getSignedUploadUrl,
  downloadFile,
  deleteFile,
} from "../../services/s3.service";
import Media from "../../DB/models/media.model";
import { AppError } from "../../common/utils/app_error";
import { AuthRequest } from "../../common/middlewares/authentication.middleware";


export const uploadFileHandler = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.file) throw new AppError("No file provided", 400);

    const { originalname, mimetype, buffer, size } = req.file;
    const folder = (req.query.folder as string) || "uploads";

    const key = await uploadFile(buffer, originalname, mimetype, folder);

    const url = getFileUrl(key);

    const media = await Media.create({
      userId: req.user!.id,
      key,
      originalName: originalname,
      mimeType: mimetype,
      size,
      folder,
      url,
    });

    res.status(201).json({
      success: true,
      message: "File uploaded successfully",
      data: { mediaId: media._id, key, url },
    });
  } catch (error) {
    next(error);
  }
};

export const getFileHandler = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const media = await Media.findById(req.params.mediaId);
    if (!media) throw new AppError("File not found", 404);

    res.status(200).json({
      success: true,
      data: {
        url: media.url,
        originalName: media.originalName,
        mimeType: media.mimeType,
        size: media.size,
        createdAt: media.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};


export const downloadFileHandler = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const media = await Media.findById(req.params.mediaId);
    if (!media) throw new AppError("File not found", 404);

    const fileBuffer = await downloadFile(media.key);

    res.setHeader("Content-Type", media.mimeType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${media.originalName}"`
    );
    res.setHeader("Content-Length", fileBuffer.length);

    res.send(fileBuffer);
  } catch (error) {
    next(error);
  }
};

export const getSignedUrlHandler = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const media = await Media.findById(req.params.mediaId);
    if (!media) throw new AppError("File not found", 404);

    const expiresIn = parseInt(req.query.expiresIn as string) || 900;

    const signedUrl = await getSignedDownloadUrl(media.key, expiresIn);

    res.status(200).json({
      success: true,
      data: {
        signedUrl,
        expiresInSeconds: expiresIn,
        key: media.key,
      },
    });
  } catch (error) {
    next(error);
  }
};


export const getSignedUploadUrlHandler = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { fileName, mimeType, folder } = req.body;

    if (!fileName || !mimeType)
      throw new AppError("fileName and mimeType are required", 400);

    const { uploadUrl, key } = await getSignedUploadUrl(
      fileName,
      mimeType,
      folder || "uploads"
    );

    res.status(200).json({
      success: true,
      data: {
        uploadUrl,
        key,
        expiresInSeconds: 300,
      },
    });
  } catch (error) {
    next(error);
  }
};


export const deleteFileHandler = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const media = await Media.findById(req.params.mediaId);
    if (!media) throw new AppError("File not found", 404);

    if (
      media.userId.toString() !== req.user!.id &&
      req.user!.role !== "admin"
    ) {
      throw new AppError("Not authorized to delete this file", 403);
    }

    await deleteFile(media.key);

    await Media.findByIdAndDelete(req.params.mediaId);

    res.status(200).json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
