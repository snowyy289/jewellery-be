import { Router } from "express";
import multer from "multer";
import * as cloudinaryHelper from "../../helpers/cloudinary.helper";
import * as controller from "../../controllers/admin/collection.controller";
import * as validate from "../../validations/admin/collection.validation";
import * as uploadCloud from "../../middlewares/admin/upload-cloudinary.middleware";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();
const upload = multer({ 
    storage: cloudinaryHelper.storage('collection-images'),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
    }
});

router.get("/", verifyToken, controller.index);
router.get("/detail/:id", verifyToken, controller.detail);

const cpUpload = upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'cover_image', maxCount: 1 }
]);

router.post("/create", verifyToken, cpUpload, uploadCloud.upload, validate.collectionCreatePost, controller.createPost);
router.patch("/edit/:id", verifyToken, cpUpload, uploadCloud.upload, validate.collectionEditPatch, controller.editPatch);
router.patch("/change-status/:id", verifyToken, controller.changeStatus);
router.delete("/delete/:id", verifyToken, controller.collectionDelete);

export default router;
