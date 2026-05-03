import express from "express";
import * as controller from "../../controllers/client/product.controller";

const router = express.Router();

router.get("/", controller.index);

router.get("/featured", controller.featured);

router.get("/slug/:slug", controller.detailBySlug);

router.get("/:id", controller.detail);

export default router;
