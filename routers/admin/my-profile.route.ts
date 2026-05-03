import { Router } from "express";
import multer from "multer";
import * as cloudinaryHelper from "../../helpers/cloudinary.helper";
import { index, updateProfile, changePassword } from "../../controllers/admin/my-profile.controller";
import * as validate from "../../validations/admin/my-profile.validation";
import { verifyToken } from "../../middlewares/auth.middleware";
import * as uploadCloud from "../../middlewares/admin/upload-cloudinary.middleware";

const router = Router();
const upload = multer({ storage: cloudinaryHelper.storage('admin-avatar') });

router.get("/", verifyToken, index);
router.patch("/update", verifyToken, upload.single("avatar"), uploadCloud.upload, validate.updateProfile, updateProfile);
router.patch("/change-password", verifyToken, validate.changePassword, changePassword);

export default router;
