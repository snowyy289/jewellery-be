import { Router } from "express";
import * as controller from "../../controllers/admin/stock-export.controller";
import * as validate from "../../validations/admin/stock-export.validation";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/", verifyToken, controller.index);
router.get("/detail/:id", verifyToken, controller.detail);
router.post("/create", verifyToken, validate.stockExportCreatePost, controller.createPost);
router.patch("/edit/:id", verifyToken, validate.stockExportEditPatch, controller.editPatch);
router.post("/confirm/:id", verifyToken, controller.confirm);
router.post("/cancel/:id", verifyToken, controller.cancel);
router.delete("/delete/:id", verifyToken, controller.stockExportDelete);

export default router;
