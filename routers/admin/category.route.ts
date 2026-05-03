import { Router } from "express";
import multer from "multer";
import * as cloudinaryHelper from "../../helpers/cloudinary.helper";
import * as controller from "../../controllers/admin/category.controller";
import * as validate from "../../validations/admin/category.validation";
import * as uploadCloud from "../../middlewares/admin/upload-cloudinary.middleware";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();
const upload = multer({ storage: cloudinaryHelper.storage('category-thumbnail') });

router.get("/", verifyToken, controller.index);
router.post("/create", verifyToken, upload.single("thumbnail"), uploadCloud.upload, validate.categoryCreatePost, controller.createPost);
router.patch("/edit/:id", verifyToken, upload.single("thumbnail"), uploadCloud.upload, validate.categoryEditPatch, controller.editPatch);
router.delete("/delete/:id", verifyToken, controller.categoryDelete);

export default router;
