import express from "express";
import { cartController } from "../../controllers/client/cart.controller";
import { cartValidation } from "../../validations/client/cart.validation";
import { verifyToken as authMiddleware } from "../../middlewares/auth.middleware";

const router = express.Router();

// Validation middleware
const validate = (schema: any) => {
  return (req: any, res: any, next: any) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }
    next();
  };
};

// Optional auth middleware - works for both guest and authenticated users
const optionalAuth = (req: any, res: any, next: any) => {
  // Try to authenticate, but don't fail if no token
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    authMiddleware(req, res, (err: any) => {
      // Continue even if auth fails
      next();
    });
  } else {
    next();
  }
};

// Routes (no auth required for cart - works for both guest and logged-in users)
router.get('/', optionalAuth, cartController.getCart);
router.post('/add', optionalAuth, validate(cartValidation.addToCart), cartController.addToCart);
router.put('/update/:product_id', optionalAuth, validate(cartValidation.updateCart), cartController.updateCart);
router.patch('/item-selection/:product_id', optionalAuth, cartController.updateItemSelection);
router.patch('/select-all', optionalAuth, cartController.selectAllItems);
router.delete('/remove/:product_id', optionalAuth, cartController.removeFromCart);
router.delete('/clear', optionalAuth, cartController.clearCart);
router.get('/validate-stock', optionalAuth, cartController.validateStock);

// Voucher routes (requires authentication)
router.post('/apply-voucher', authMiddleware, cartController.applyVoucher);
router.post('/remove-voucher', authMiddleware, cartController.removeVoucher);

// Merge cart (requires authentication)
router.post('/merge', authMiddleware, validate(cartValidation.mergeCart), cartController.mergeCart);

export default router;
