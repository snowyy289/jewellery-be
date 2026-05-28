import Cart from "../../models/cart.model";
import Product from "../../models/product.model";
import Voucher from "../../models/voucher.model";
import Order from "../../models/order.model";
import { redisHelper, CACHE_KEYS } from "../../helpers/redis.helper";

const getProductId = (productId: any): string => {
  if (!productId) return '';
  if (typeof productId === 'string') return productId;
  if (productId._id) return productId._id.toString();
  return productId.toString();
};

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
        (item: any) => getProductId(item.product_id) === getProductId(productId)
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
        (item: any) => getProductId(item.product_id) === getProductId(productId)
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
        (item: any) => getProductId(item.product_id) === getProductId(productId)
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
      // Ensure products are populated so we can check their categories
      cart = await cart.populate('items.product_id');

      let subtotal = 0;
      let eligibleSubtotal = 0; // Subtotal of items that the voucher applies to
      
      // Get the voucher first to know its category
      let voucher = null;
      if (cart.voucher_code) {
        voucher = await Voucher.findOne({
          code: cart.voucher_code,
          status: "active",
          deleted: false
        });
      }

      for (const item of cart.items) {
        if (item.selected !== false) {
          const itemPrice = item.price * (1 - item.discount_percentage / 100);
          const lineTotal = itemPrice * item.quantity;
          subtotal += lineTotal;

          if (voucher) {
            const product = item.product_id;
            // Check if voucher has no category restriction, or if the product belongs to the restricted category
            if (!voucher.applicable_category || (product && product.category_id && product.category_id.toString() === voucher.applicable_category.toString())) {
              eligibleSubtotal += lineTotal;
            }
          }
        }
      }

      cart.subtotal = Math.round(subtotal);

      // Re-calculate voucher discount if present
      if (voucher) {
        if (eligibleSubtotal === 0 || eligibleSubtotal < voucher.min_order_value) {
          // If eligible items subtotal drops below min_order_value, remove voucher
          cart.voucher_code = null;
          cart.discount_amount = 0;
        } else {
          // Recalculate discount based on eligibleSubtotal ONLY
          let discount = 0;
          if (voucher.discount_type === "fixed") {
            // Fixed discount is capped at eligibleSubtotal
            discount = Math.min(voucher.discount_value, eligibleSubtotal);
          } else if (voucher.discount_type === "percent") {
            discount = (eligibleSubtotal * voucher.discount_value) / 100;
            if (voucher.max_discount && discount > voucher.max_discount) {
              discount = voucher.max_discount;
            }
          }
          cart.discount_amount = Math.round(discount);
        }
      } else {
        cart.discount_amount = 0;
      }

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
        if (item.selected === false) continue; // Skip unselected items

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
          (item: any) => getProductId(item.product_id) === getProductId(guestItem.product_id)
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
  },

  // Update item selection status
  updateItemSelection: async (cartId: string, productId: string, selected: boolean) => {
    try {
      const cart = await Cart.findById(cartId);
      if (!cart) {
        throw new Error('Cart not found');
      }

      const itemIndex = cart.items.findIndex(
        (item: any) => getProductId(item.product_id) === getProductId(productId)
      );

      if (itemIndex === -1) {
        throw new Error('Item not found in cart');
      }

      cart.items[itemIndex].selected = selected;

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

  // Select/Deselect all items
  selectAllItems: async (cartId: string, selected: boolean) => {
    try {
      const cart = await Cart.findById(cartId);
      if (!cart) {
        throw new Error('Cart not found');
      }

      for (const item of cart.items) {
        item.selected = selected;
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

  // Remove only selected items (after successful checkout)
  removeSelectedItems: async (cartId: string) => {
    try {
      const cart = await Cart.findById(cartId);
      if (!cart) {
        throw new Error('Cart not found');
      }

      // Keep only items that are NOT selected
      cart.items = cart.items.filter((item: any) => item.selected === false) as any;
      cart.voucher_code = null;
      cart.discount_amount = 0;

      // Recalculate totals (which should be 0 because all remaining items are unselected)
      await cartService.calculateTotal(cart);
      await cart.save();

      // Invalidate cache
      await cartService.invalidateCache(cart);

      return cart;
    } catch (error) {
      throw error;
    }
  },

  // Apply Voucher
  applyVoucher: async (cartId: string, voucherCode: string, userId: string) => {
    try {
      const cart = await Cart.findById(cartId);
      if (!cart) {
        throw new Error('Cart not found');
      }

      const voucher = await Voucher.findOne({
        code: voucherCode.toUpperCase(),
        status: "active",
        deleted: false
      });

      if (!voucher) {
        throw new Error('Mã giảm giá không tồn tại hoặc đã hết hạn.');
      }

      // Check dates
      const now = new Date();
      if (now < voucher.start_date || now > voucher.end_date) {
        throw new Error('Mã giảm giá không trong thời gian sử dụng.');
      }

      // Check usage limits
      if (voucher.usage_limit > 0 && voucher.used_count >= voucher.usage_limit) {
        throw new Error('Mã giảm giá đã hết lượt sử dụng.');
      }

      // Check if user has already used this voucher
      const hasUsed = await Order.exists({
        user_id: userId,
        voucher_code: voucher.code,
        status: { $ne: 'cancelled' },
        deleted: false
      });

      if (hasUsed) {
        throw new Error('Bạn đã sử dụng mã giảm giá này rồi.');
      }

      // Ensure total selected items meet min_order_value
      // Populate first
      await cart.populate('items.product_id');

      let eligibleSubtotal = 0;
      for (const item of cart.items) {
        if (item.selected !== false) {
          const product = item.product_id as any;
          // Price with product's internal discount
          const itemPrice = item.price * (1 - item.discount_percentage / 100);
          const lineTotal = itemPrice * item.quantity;
          
          if (!voucher.applicable_category || (product && product.category_id && product.category_id.toString() === voucher.applicable_category.toString())) {
              eligibleSubtotal += lineTotal;
          }
        }
      }

      if (eligibleSubtotal === 0) {
        throw new Error('Giỏ hàng không có sản phẩm nào thuộc danh mục áp dụng của mã này.');
      }

      if (eligibleSubtotal < voucher.min_order_value) {
        throw new Error(`Đơn hàng cần mua thêm ${(voucher.min_order_value - eligibleSubtotal).toLocaleString('vi-VN')}₫ sản phẩm hợp lệ để áp dụng mã này.`);
      }

      // Apply
      cart.voucher_code = voucher.code;
      
      await cartService.calculateTotal(cart);
      await cart.save();
      await cartService.invalidateCache(cart);

      return await Cart.findById(cart._id).populate('items.product_id');
    } catch (error) {
      throw error;
    }
  },

  // Remove Voucher
  removeVoucher: async (cartId: string) => {
    try {
      const cart = await Cart.findById(cartId);
      if (!cart) {
        throw new Error('Cart not found');
      }

      cart.voucher_code = null;
      cart.discount_amount = 0;
      
      await cartService.calculateTotal(cart);
      await cart.save();
      await cartService.invalidateCache(cart);

      return await Cart.findById(cart._id).populate('items.product_id');
    } catch (error) {
      throw error;
    }
  }
};
