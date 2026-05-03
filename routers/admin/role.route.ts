import { Router } from "express";
import { roleList, rolePermissions, roleCreatePost, roleEditPatch, roleDelete } from "../../controllers/admin/role.controller";
import * as validate from "../../validations/admin/role.validation";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/", verifyToken, roleList);
router.get("/permissions", verifyToken, rolePermissions);
router.post("/create", verifyToken, validate.roleCreatePost, roleCreatePost);
router.patch("/edit/:id", verifyToken, validate.roleEditPatch, roleEditPatch);
router.delete("/delete/:id", verifyToken, roleDelete);

export default router;
