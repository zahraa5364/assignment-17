import { Router } from "express";
import {
  uploadFileHandler,
  getFileHandler,
  downloadFileHandler,
  getSignedUrlHandler,
  getSignedUploadUrlHandler,
  deleteFileHandler,
} from "./upload.service";
import { authentication } from "../../common/middlewares/authentication.middleware";
import { uploadImage, uploadAny } from "../../common/middlewares/multer.middleware";

const router = Router();

router.use(authentication);

router.post("/", uploadAny.single("file"), uploadFileHandler);

router.post("/signed-upload-url", getSignedUploadUrlHandler);

router.get("/:mediaId", getFileHandler);

router.get("/:mediaId/download", downloadFileHandler);

router.get("/:mediaId/signed-url", getSignedUrlHandler);

router.delete("/:mediaId", deleteFileHandler);

export default router;
