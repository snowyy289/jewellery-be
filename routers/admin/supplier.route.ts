import { Router } from "express";
import * as controller from "../../controllers/admin/supplier.controller";
import * as validate from "../../validations/admin/supplier.validation";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/", verifyToken, controller.index);
router.get("/detail/:id", verifyToken, controller.detail);
router.post("/create", verifyToken, validate.supplierCreatePost, controller.createPost);
router.patch("/edit/:id", verifyToken, validate.supplierEditPatch, controller.editPatch);
router.delete("/delete/:id", verifyToken, controller.supplierDelete);

export default router;
