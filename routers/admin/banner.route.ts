import { Router } from "express";
import multer from "multer";
import * as cloudinaryHelper from "../../helpers/cloudinary.helper";
import * as controller from "../../controllers/admin/banner.controller";
import * as validate from "../../validations/admin/banner.validation";
import * as uploadCloud from "../../middlewares/admin/upload-cloudinary.middleware";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();
const upload = multer({ 
    storage: cloudinaryHelper.storage('banner-images'),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
    }
});

router.get("/", verifyToken, controller.index);
router.get("/detail/:id", verifyToken, controller.detail);
router.post("/create", verifyToken, upload.single("image"), uploadCloud.upload, validate.bannerCreatePost, controller.createPost);
router.patch("/edit/:id", verifyToken, upload.single("image"), uploadCloud.upload, validate.bannerEditPatch, controller.editPatch);
router.patch("/change-status/:id", verifyToken, controller.changeStatus);
router.delete("/delete/:id", verifyToken, controller.bannerDelete);
router.post("/increment-view/:id", controller.incrementView);
router.post("/increment-click/:id", controller.incrementClick);

export default router;
