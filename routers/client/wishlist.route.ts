import { Router } from "express";
import { wishlistController } from "../../controllers/client/wishlist.controller";
import { verifyToken as requireClientAuth } from "../../middlewares/auth.middleware";

const router = Router();

// Các route wishlist đều yêu cầu đăng nhập
router.use(requireClientAuth);

router.get("/", wishlistController.getWishlist);
router.post("/toggle", wishlistController.toggleWishlist);

export default router;
