import express from "express";
import { shippingController } from "../../controllers/client/shipping.controller";

const router = express.Router();

// GHN Webhook callback (public endpoint - no auth required)
router.post("/ghn-webhook", shippingController.ghnWebhook);

// Simulation webhook for testing
router.post("/simulate-webhook", shippingController.simulateWebhook);

export default router;
