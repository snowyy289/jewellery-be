import { Router } from "express";
import * as controller from "../../controllers/client/auth.controller";

import { verifyToken } from "../../middlewares/auth.middleware";
import * as cloudinaryHelper from "../../helpers/cloudinary.helper";
import * as uploadCloud from "../../middlewares/admin/upload-cloudinary.middleware";
import multer from "multer";

const upload = multer({ storage: cloudinaryHelper.storage('avatars') });
const router = Router();

router.post("/register", controller.registerPost);
router.post("/login", controller.loginPost);
router.get("/me", verifyToken, controller.getMe);
router.patch("/profile", verifyToken, upload.single("avatar"), uploadCloud.upload, controller.updateProfile);

export default router;
