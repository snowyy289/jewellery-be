import { Router } from "express";
import { loginPost, forgotPasswordPost, otpPasswordPost, resetPasswordPost, logoutPost } from "../../controllers/admin/auth.controller";
import * as validate from "../../validations/admin/auth.validation";

const router = Router();

router.post("/login", validate.loginPost, loginPost);
router.post("/forgot-password", forgotPasswordPost);
router.post("/otp-password", otpPasswordPost);
router.post("/reset-password", validate.resetPasswordPost, resetPasswordPost);
router.post("/logout", logoutPost);

export default router;
