import { Router } from "express";
import * as controller from "../../controllers/client/article.controller";

const router = Router();

router.get("/", controller.index);
router.get("/featured", controller.featured);
router.get("/popular", controller.popular);
router.get("/detail/:slug", controller.detail);

export default router;
