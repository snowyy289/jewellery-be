import { Router } from "express";
import multer from "multer";
import * as cloudinaryHelper from "../../helpers/cloudinary.helper";
import * as controller from "../../controllers/admin/article-category.controller";
import * as validate from "../../validations/admin/article-category.validation";
import * as uploadCloud from "../../middlewares/admin/upload-cloudinary.middleware";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();
const upload = multer({ storage: cloudinaryHelper.storage('article-category-thumbnail') });

router.get("/", verifyToken, controller.index);
router.get("/detail/:id", verifyToken, controller.detail);
router.post("/create", verifyToken, upload.single("thumbnail"), uploadCloud.upload, validate.categoryCreatePost, controller.createPost);
router.patch("/edit/:id", verifyToken, upload.single("thumbnail"), uploadCloud.upload, validate.categoryEditPatch, controller.editPatch);
router.delete("/delete/:id", verifyToken, controller.categoryDelete);

export default router;
