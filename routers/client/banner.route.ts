import { Router } from "express";
import * as controller from "../../controllers/client/banner.controller";

const router = Router();

router.get("/", controller.index);
router.post("/track-view/:id", controller.trackView);
router.post("/track-click/:id", controller.trackClick);

export default router;
