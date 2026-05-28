import { Router } from "express";
import * as controller from "../../controllers/admin/voucher.controller";
import * as validate from "../../validations/admin/voucher.validation";

const router = Router();

router.get("/", controller.index);
router.post("/create", validate.createPost, controller.createPost);
router.get("/detail/:id", controller.detail);
router.patch("/edit/:id", validate.editPatch, controller.editPatch);
router.delete("/delete/:id", controller.voucherDelete);

export default router;
