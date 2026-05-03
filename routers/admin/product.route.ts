import express from "express";
import multer from "multer";
import * as cloudinaryHelper from "../../helpers/cloudinary.helper";
import * as controller from "../../controllers/admin/product.controller";
import * as validate from "../../validations/admin/product.validation";
import { verifyToken } from "../../middlewares/auth.middleware";
import * as uploadCloud from "../../middlewares/admin/upload-cloudinary.middleware";

const router = express.Router();
const upload = multer({ storage: cloudinaryHelper.storage('products') });

router.get("/", verifyToken, controller.index);

router.post(
  "/create",
  verifyToken,
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'images', maxCount: 10 }
  ]),
  uploadCloud.upload,
  validate.productCreatePost,
  controller.createPost
);

router.get("/detail/:id", verifyToken, controller.detail);

router.patch(
  "/edit/:id",
  verifyToken,
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'images', maxCount: 10 }
  ]),
  uploadCloud.upload,
  validate.productEditPatch,
  controller.editPatch
);

router.delete("/delete/:id", verifyToken, controller.productDelete);

export default router;
