import { Router } from "express";
import * as controller from "../../controllers/client/review.controller";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();

router.get("/product/:productId", controller.getReviewsForProduct);
router.post("/create", verifyToken, controller.createReview);

export const reviewRoutes = router;
