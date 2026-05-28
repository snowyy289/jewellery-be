import { Router } from "express";
import productRoutes from "./product.route";
import articleRoutes from "./article.route";
import bannerRoutes from "./banner.route";
import cartRoutes from "./cart.route";
import wishlistRoutes from "./wishlist.route";
import orderRoutes from "./order.route";
import paymentRoutes from "./payment.route";
import authRoutes from "./auth.route";
import shippingRoutes from "./shipping.route";
import voucherRoutes from "./voucher.route";
import collectionRoutes from "./collection.route";
import { reviewRoutes } from "./review.route";
import categoryRoutes from "./category.route";

const router = Router();

// Public routes (không cần auth)
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/articles', articleRoutes);
router.use('/banners', bannerRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/orders', orderRoutes);
router.use('/payment', paymentRoutes);
router.use('/shipping', shippingRoutes);
router.use('/vouchers', voucherRoutes);
router.use('/collections', collectionRoutes);
router.use('/reviews', reviewRoutes);
router.use('/categories', categoryRoutes);

export default router;
