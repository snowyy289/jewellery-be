import { Request, Response } from "express";
import { cartService } from "../../services/client/cart.service";
import { v4 as uuidv4 } from 'uuid';

// Helper to get session ID
const getSessionId = (req: Request): string => {
  // Try to get from header first
  let sessionId = req.headers['x-session-id'] as string;
  
  // If not in header, generate new one
  if (!sessionId) {
    sessionId = uuidv4();
  }
  
  return sessionId;
};

export const cartController = {
  // Get cart
  getCart: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id || null;
      const sessionId = getSessionId(req);

      const cart = await cartService.getOrCreateCart(userId, sessionId);

      res.status(200).json({
        success: true,
        data: cart,
        session_id: sessionId // Return session ID for guest users
      });
    } catch (error: any) {
      console.error("GET CART ERROR:", error);
      res.status(400).json({
        success: false,
        message: error.message,
        stack: error.stack
      });
    }
  },

  // Add to cart
  addToCart: async (req: Request, res: Response) => {
    try {
      const { product_id, quantity } = req.body;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id || null;
      const sessionId = getSessionId(req);

      // Get or create cart
      const cart = await cartService.getOrCreateCart(userId, sessionId);

      // Add item
      const updatedCart = await cartService.addItem(cart._id.toString(), product_id, quantity);

      res.status(200).json({
        success: true,
        message: 'Product added to cart successfully',
        data: updatedCart,
        session_id: sessionId
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update cart item quantity
  updateCart: async (req: Request, res: Response) => {
    try {
      const { product_id } = req.params;
      const { quantity } = req.body;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id || null;
      const sessionId = getSessionId(req);

      // Get cart
      const cart = await cartService.getOrCreateCart(userId, sessionId);

      // Update item
      const productId = Array.isArray(product_id) ? product_id[0] : product_id;
      const updatedCart = await cartService.updateItemQuantity(cart._id.toString(), productId, quantity);

      res.status(200).json({
        success: true,
        message: 'Cart updated successfully',
        data: updatedCart
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Remove from cart
  removeFromCart: async (req: Request, res: Response) => {
    try {
      const { product_id } = req.params;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id || null;
      const sessionId = getSessionId(req);

      // Get cart
      const cart = await cartService.getOrCreateCart(userId, sessionId);

      // Remove item
      const productId = Array.isArray(product_id) ? product_id[0] : product_id;
      const updatedCart = await cartService.removeItem(cart._id.toString(), productId);

      res.status(200).json({
        success: true,
        message: 'Product removed from cart successfully',
        data: updatedCart
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Clear cart
  clearCart: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id || null;
      const sessionId = getSessionId(req);

      // Get cart
      const cart = await cartService.getOrCreateCart(userId, sessionId);

      // Clear cart
      const clearedCart = await cartService.clearCart(cart._id.toString());

      res.status(200).json({
        success: true,
        message: 'Cart cleared successfully',
        data: clearedCart
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update item selection
  updateItemSelection: async (req: Request, res: Response) => {
    try {
      const { product_id } = req.params;
      const { selected } = req.body;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id || null;
      const sessionId = getSessionId(req);

      const cart = await cartService.getOrCreateCart(userId, sessionId);
      const productId = Array.isArray(product_id) ? product_id[0] : product_id;
      
      const updatedCart = await cartService.updateItemSelection(cart._id.toString(), productId, selected);

      res.status(200).json({
        success: true,
        message: 'Item selection updated',
        data: updatedCart
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Select all items
  selectAllItems: async (req: Request, res: Response) => {
    try {
      const { selected } = req.body;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id || null;
      const sessionId = getSessionId(req);

      const cart = await cartService.getOrCreateCart(userId, sessionId);
      const updatedCart = await cartService.selectAllItems(cart._id.toString(), selected);

      res.status(200).json({
        success: true,
        message: 'Cart selection updated',
        data: updatedCart
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Validate cart stock
  validateStock: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id || null;
      const sessionId = getSessionId(req);

      // Get cart
      const cart = await cartService.getOrCreateCart(userId, sessionId);

      // Validate stock
      const validation = await cartService.validateStock(cart._id.toString());

      res.status(200).json({
        success: true,
        data: validation
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Merge guest cart with user cart (called after login)
  mergeCart: async (req: Request, res: Response) => {
    try {
      const { guest_session_id } = req.body;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      // Merge carts
      const mergedCart = await cartService.mergeGuestCart(guest_session_id, userId);

      res.status(200).json({
        success: true,
        message: 'Cart merged successfully',
        data: mergedCart
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Apply voucher
  applyVoucher: async (req: Request, res: Response) => {
    try {
      const { voucher_code } = req.body;
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      const cart = await cartService.getOrCreateCart(userId, '');
      const updatedCart = await cartService.applyVoucher(cart._id.toString(), voucher_code, userId);

      res.status(200).json({
        success: true,
        message: 'Voucher applied successfully',
        data: updatedCart
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  },

  // Remove voucher
  removeVoucher: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).account?._id || (req as any).account?.id || (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      const cart = await cartService.getOrCreateCart(userId, '');
      const updatedCart = await cartService.removeVoucher(cart._id.toString());

      res.status(200).json({
        success: true,
        message: 'Voucher removed successfully',
        data: updatedCart
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
};
