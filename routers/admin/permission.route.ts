import { Router } from "express";
import * as controller from "../../controllers/admin/permission.controller";
import { verifyToken } from "../../middlewares/auth.middleware";

const router: Router = Router();

router.get("/", verifyToken, controller.index);
router.post("/create", verifyToken, controller.createPost);
router.post("/sync", verifyToken, controller.syncPermissions);
router.patch("/edit/:id", verifyToken, controller.editPatch);
router.delete("/delete/:id", verifyToken, controller.deletePermission);

export const permissionRoute: Router = router;
