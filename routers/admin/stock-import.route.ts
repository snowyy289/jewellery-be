import { Router } from "express";
import * as controller from "../../controllers/admin/stock-import.controller";
import * as validate from "../../validations/admin/stock-import.validation";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/", verifyToken, controller.index);
router.get("/detail/:id", verifyToken, controller.detail);
router.post("/create", verifyToken, validate.stockImportCreatePost, controller.createPost);
router.patch("/edit/:id", verifyToken, validate.stockImportEditPatch, controller.editPatch);
router.post("/confirm/:id", verifyToken, controller.confirm);
router.post("/cancel/:id", verifyToken, controller.cancel);
router.delete("/delete/:id", verifyToken, controller.stockImportDelete);

export default router;
