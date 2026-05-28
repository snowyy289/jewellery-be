import { Router } from "express";
import * as controller from "../../controllers/client/category.controller";

const router = Router();

router.get("/", controller.index);

export default router;
