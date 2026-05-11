import Cart from "../../models/cart.model";
import Product from "../../models/product.model";
import { redisHelper, CACHE_KEYS } from "../../helpers/redis.helper";

export const cartService = {
  // Get or create cart
  getOrCreateCart: async (userId: string | null, sessionId: string) => {
    try {
      // Try to get from cache first
      const cacheKey = userId 
        ? CACHE_KEYS.USER_CART(userId)
        : CACHE_KEYS.SESSION_CART(sessionId);
      
      const cachedCart = await redisHelper.get(cacheKey);
      if (cachedCart) {
        return cachedCart;
      }
      
      // Find cart in database
      let cart = await Cart.findOne(
        userId ? { user_id: userId, deleted: false } : { session_id: sessionId, deleted: false }
      ).populate('items.product_id');

      // Create new cart if not found
      if (!cart) {
        cart = await Cart.create({
          user_id: userId,
          session_id: sessionId,
          items: [],
          subtotal: 0,
          total: 0
        });
      }

      // Cache the cart
      const ttl = userId ? 7 * 24 * 3600 : 24 * 3600; // 7 days for user, 1 day for guest
      await redisHelper.set(cacheKey, cart, ttl);

      return cart;
    } catch (error) {
      throw error;
    }
  },

  // Add item to cart
  addItem: async (cartId: string, productId: string, quantity: number) => {
    try {
      // Validate product
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      if (product.status !== 'active') {
        throw new Error('Product is not available');
      }

      if (product.stock < quantity) {
        throw new Error(`Insufficient stock. Only ${product.stock} items available`);
      }

      // Get cart
      const cart = await Cart.findById(cartId);
      if (!cart) {
        throw new Error('Cart not found');
      }

      // Check if item already exists
      const existingItemIndex = cart.items.findIndex(
        (item: any) => item.product_id.toString() === productId
      );

      if (existingItemIndex > -1) {
        // Update quantity
        const newQuantity = cart.items[existingItemIndex].quantity + quantity;
        
        if (product.stock < newQuantity) {
          throw new Error(`Insufficient stock. Only ${product.stock} items available`);
        }
        
        cart.items[existingItemIndex].quantity = newQuantity;
      } else {
        // Add new item
        cart.items.push({
          product_id: productId,
          quantity,
          price: product.price,
          discount_percentage: product.discountPercentage || 0,
          selected: true
        } as any);
      }

      // Recalculate totals
      await cartService.calculateTotal(cart);
      await cart.save();

      // Invalidate cache
      await cartService.invalidateCache(cart);

      // Return populated cart
      return await Cart.findById(cart._id).populate('items.product_id');
    } catch (error) {
      throw error;
    }
  },

  // Update item quantity
  updateItemQuantity: async (cartId: string, productId: string, quantity: number) => {
    try {
      const cart = await Cart.findById(cartId);
      if (!cart) {
        throw new Error('Cart not found');
      }

      const itemIndex = cart.items.findIndex(
        (item: any) => item.product_id.toString() === productId
      );

      if (itemIndex === -1) {
        throw new Error('Item not found in cart');
      }

      if (quantity === 0) {
        // Remove item if quantity is 0
        cart.items.splice(itemIndex, 1);
      } else {
        // Validate stock
        const product = await Product.findById(productId);
        if (!product) {
          throw new Error('Product not found');
        }

        if (product.stock < quantity) {
          throw new Error(`Insufficient stock. Only ${product.stock} items available`);
        }

        // Update quantity
        cart.items[itemIndex].quantity = quantity;
      }

      // Recalculate totals
      await cartService.calculateTotal(cart);
      await cart.save();

      // Invalidate cache
      await cartService.invalidateCache(cart);

      return await Cart.findById(cart._id).populate('items.product_id');
    } catch (error) {
      throw error;
    }
  },

  // Remove item from cart
  removeItem: async (cartId: string, productId: string) => {
    try {
      const cart = await Cart.findById(cartId);
      if (!cart) {
        throw new Error('Cart not found');
      }

      const itemIndex = cart.items.findIndex(
        (item: any) => item.product_id.toString() === productId
      );

      if (itemIndex === -1) {
        throw new Error('Item not found in cart');
      }

      cart.items.splice(itemIndex, 1);

      // Recalculate totals
      await cartService.calculateTotal(cart);
      await cart.save();

      // Invalidate cache
      await cartService.invalidateCache(cart);

      return await Cart.findById(cart._id).populate('items.product_id');
    } catch (error) {
      throw error;
    }
  },

  // Clear cart
  clearCart: async (cartId: string) => {
    try {
      const cart = await Cart.findById(cartId);
      if (!cart) {
        throw new Error('Cart not found');
      }

      cart.items = [] as any;
      cart.subtotal = 0;
      cart.discount_amount = 0;
      cart.voucher_code = null;
      cart.total = 0;

      await cart.save();

      // Invalidate cache
      await cartService.invalidateCache(cart);

      return cart;
    } catch (error) {
      throw error;
    }
  },

  // Calculate cart total
  calculateTotal: async (cart: any) => {
    try {
      let subtotal = 0;

      for (const item of cart.items) {
        const itemPrice = item.price * (1 - item.discount_percentage / 100);
        subtotal += itemPrice * item.quantity;
      }

      cart.subtotal = Math.round(subtotal);
      cart.total = Math.round(subtotal - cart.discount_amount);

      return cart;
    } catch (error) {
      throw error;
    }
  },

  // Validate stock availability
  validateStock: async (cartId: string) => {
    try {
      const cart = await Cart.findById(cartId).populate('items.product_id');
      if (!cart) {
        throw new Error('Cart not found');
      }

      const unavailableItems: any[] = [];

      for (const item of cart.items) {
        const product: any = item.product_id;
        
        if (!product || product.status !== 'active') {
          unavailableItems.push({
            product_id: product?._id,
            product_title: product?.title,
            reason: 'Product is not available'
          });
        } else if (product.stock < item.quantity) {
          unavailableItems.push({
            product_id: product._id,
            product_title: product.title,
            reason: `Insufficient stock. Only ${product.stock} items available`,
            available_stock: product.stock,
            requested_quantity: item.quantity
          });
        }
      }

      return {
        valid: unavailableItems.length === 0,
        unavailable_items: unavailableItems
      };
    } catch (error) {
      throw error;
    }
  },

  // Merge guest cart with user cart on login
  mergeGuestCart: async (guestSessionId: string, userId: string) => {
    try {
      // Find guest cart
      const guestCart = await Cart.findOne({ session_id: guestSessionId, deleted: false });
      if (!guestCart || guestCart.items.length === 0) {
        return null;
      }

      // Find or create user cart
      let userCart = await Cart.findOne({ user_id: userId, deleted: false });
      if (!userCart) {
        // Convert guest cart to user cart
        guestCart.user_id = userId as any;
        guestCart.merged = true;
        await guestCart.save();
        
        // Invalidate caches
        await redisHelper.del(CACHE_KEYS.SESSION_CART(guestSessionId));
        await redisHelper.del(CACHE_KEYS.USER_CART(userId));
        
        return await Cart.findById(guestCart._id).populate('items.product_id');
      }

      // Merge items from guest cart to user cart
      for (const guestItem of guestCart.items) {
        const existingItemIndex = userCart.items.findIndex(
          (item: any) => item.product_id.toString() === guestItem.product_id.toString()
        );

        if (existingItemIndex > -1) {
          // Update quantity
          userCart.items[existingItemIndex].quantity += guestItem.quantity;
        } else {
          // Add new item
          userCart.items.push(guestItem);
        }
      }

      // Recalculate totals
      await cartService.calculateTotal(userCart);
      await userCart.save();

      // Mark guest cart as merged and delete
      guestCart.merged = true;
      guestCart.deleted = true;
      await guestCart.save();

      // Invalidate caches
      await redisHelper.del(CACHE_KEYS.SESSION_CART(guestSessionId));
      await redisHelper.del(CACHE_KEYS.USER_CART(userId));

      return await Cart.findById(userCart._id).populate('items.product_id');
    } catch (error) {
      throw error;
    }
  },

  // Invalidate cart cache
  invalidateCache: async (cart: any) => {
    try {
      if (cart.user_id) {
        await redisHelper.del(CACHE_KEYS.USER_CART(cart.user_id.toString()));
      }
      if (cart.session_id) {
        await redisHelper.del(CACHE_KEYS.SESSION_CART(cart.session_id));
      }
    } catch (error) {
      console.error('Error invalidating cart cache:', error);
    }
  },

  // Cleanup expired carts (to be called by cron job)
  cleanupExpiredCarts: async () => {
    try {
      const now = new Date();
      const result = await Cart.updateMany(
        { expires_at: { $lt: now }, deleted: false },
        { deleted: true, deletedAt: now }
      );
      
      console.log(`Cleaned up ${result.modifiedCount} expired carts`);
      return result.modifiedCount;
    } catch (error) {
      console.error('Error cleaning up expired carts:', error);
      throw error;
    }
  }
};
