import { Router } from "express";
import multer from "multer";
import * as cloudinaryHelper from "../../helpers/cloudinary.helper";
import * as controller from "../../controllers/admin/user.controller";
import * as validate from "../../validations/admin/user.validation";
import * as uploadCloud from "../../middlewares/admin/upload-cloudinary.middleware";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();
const upload = multer({ storage: cloudinaryHelper.storage('user-avatar') });

router.get("/", verifyToken, controller.index);
router.get("/detail/:id", verifyToken, controller.detail);
router.post("/create", verifyToken, upload.single("avatar"), uploadCloud.upload, validate.userCreatePost, controller.createPost);
router.patch("/edit/:id", verifyToken, upload.single("avatar"), uploadCloud.upload, validate.userEditPatch, controller.editPatch);
router.delete("/delete/:id", verifyToken, controller.userDelete);

export default router;
