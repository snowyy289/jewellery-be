import { Router } from "express";
import * as controller from "../../controllers/client/collection.controller";

const router = Router();

router.get("/", controller.index);
router.get("/featured", controller.featured);
router.get("/detail/:slug", controller.detail);

export default router;
