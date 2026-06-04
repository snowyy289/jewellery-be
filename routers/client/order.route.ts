import express from "express";
import { orderController } from "../../controllers/client/order.controller";
import { orderValidation } from "../../validations/client/order.validation";
import { verifyToken as authMiddleware } from "../../middlewares/auth.middleware";

const router = express.Router();

// Validation middleware
const validate = (schema: any) => {
  return (req: any, res: any, next: any) => {
    const { error } = schema.validate(req.body);
    if (error) {
      console.error('[BE VALIDATION ERROR]:', error.details[0].message, req.body);
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }
    next();
  };
};

// All order routes require authentication
router.post('/test', (req, res) => { res.send('TEST OK'); });
router.post('/checkout', authMiddleware, validate(orderValidation.createOrder), orderController.checkout);
router.get('/', authMiddleware, orderController.getUserOrders);
router.get('/:order_code', authMiddleware, orderController.getOrderDetails);
router.post('/:order_code/cancel', authMiddleware, validate(orderValidation.cancelOrder), orderController.cancelOrder);
router.post('/:order_code/return', authMiddleware, validate(orderValidation.returnOrder), orderController.requestReturn);

// Public tracking (no auth required)
router.get('/:order_code/track', orderController.trackOrder);

export default router;
