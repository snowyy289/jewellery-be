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
import stockExportRoutes from "./stock-export.route";
import bannerRoutes from "./banner.route";
import articleRoutes from "./article.route";
import brandRoutes from "./brand.route";
import paymentRoutes from "./payment.route";
import orderRoutes from "./order.route";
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
router.use('/stock-exports', verifyToken, stockExportRoutes);
router.use('/banners', verifyToken, bannerRoutes);
router.use('/articles', verifyToken, articleRoutes);
router.use('/brands', verifyToken, brandRoutes);
router.use('/payments', verifyToken, paymentRoutes);
router.use('/orders', verifyToken, orderRoutes);

export default router;