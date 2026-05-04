import { Router } from "express";
import multer from "multer";
import * as cloudinaryHelper from "../../helpers/cloudinary.helper";
import * as controller from "../../controllers/admin/brand.controller";
import * as validate from "../../validations/admin/brand.validation";
import * as uploadCloud from "../../middlewares/admin/upload-cloudinary.middleware";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();
const upload = multer({ storage: cloudinaryHelper.storage('brand-thumbnail') });

router.get("/", verifyToken, controller.index);
router.post("/create", verifyToken, upload.single("thumbnail"), uploadCloud.upload, validate.brandCreatePost, controller.createPost);
router.patch("/edit/:id", verifyToken, upload.single("thumbnail"), uploadCloud.upload, validate.brandEditPatch, controller.editPatch);
router.delete("/delete/:id", verifyToken, controller.brandDelete);

export default router;
