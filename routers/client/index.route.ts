import { Router } from "express";
import productRoutes from "./product.route";
import articleRoutes from "./article.route";
import bannerRoutes from "./banner.route";
import cartRoutes from "./cart.route";
import orderRoutes from "./order.route";
import paymentRoutes from "./payment.route";

const router = Router();

// Public routes (không cần auth)
router.use('/products', productRoutes);
router.use('/articles', articleRoutes);
router.use('/banners', bannerRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/payment', paymentRoutes);

export default router;
