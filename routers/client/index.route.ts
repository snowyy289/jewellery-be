import { Router } from "express";
import productRoutes from "./product.route";
import articleRoutes from "./article.route";
import bannerRoutes from "./banner.route";

const router = Router();

// Public routes (không cần auth)
router.use('/products', productRoutes);
router.use('/articles', articleRoutes);
router.use('/banners', bannerRoutes);

export default router;
