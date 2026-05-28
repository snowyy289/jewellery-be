import { Router } from "express";
import authRoutes from "./auth.route";
import roleRoutes from "./role.route";
import categoryRoutes from "./category.route";
import myProfileRoutes from "./my-profile.route";
import { permissionRoute } from "./permission.route";
import userRoutes from "./user.route";
import productRoutes from "./product.route";
import supplierRoutes from "./supplier.route";
import stockImportRoutes from "./stock-import.route";
import bannerRoutes from "./banner.route";
import articleRoutes from "./article.route";
import articleCategoryRoutes from "./article-category.route";
import brandRoutes from "./brand.route";
import paymentRoutes from "./payment.route";
import orderRoutes from "./order.route";
import collectionRoutes from "./collection.route";
import voucherRoutes from "./voucher.route";
import notificationRoutes from "./notification.route";
import chatRoutes from "./chat.route";
import { verifyToken } from "../../middlewares/auth.middleware";

const router = Router();

// Public routes (không cần auth)
router.use('/auth', authRoutes);

// Protected routes (cần auth)
router.use('/roles', verifyToken, roleRoutes);
router.use('/categories', verifyToken, categoryRoutes);
router.use('/my-profile', verifyToken, myProfileRoutes);
router.use('/permissions', verifyToken, permissionRoute);
router.use('/users', verifyToken, userRoutes);
router.use('/products', verifyToken, productRoutes);
router.use('/suppliers', verifyToken, supplierRoutes);
router.use('/stock-imports', verifyToken, stockImportRoutes);
router.use('/banners', verifyToken, bannerRoutes);
router.use('/articles', verifyToken, articleRoutes);
router.use('/article-categories', verifyToken, articleCategoryRoutes);
router.use('/brands', verifyToken, brandRoutes);
router.use('/payments', verifyToken, paymentRoutes);
router.use('/orders', verifyToken, orderRoutes);
router.use('/collections', verifyToken, collectionRoutes);
router.use('/vouchers', verifyToken, voucherRoutes);
router.use('/notifications', verifyToken, notificationRoutes);
router.use('/chats', verifyToken, chatRoutes);

export default router;