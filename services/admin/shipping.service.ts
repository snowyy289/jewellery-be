import Order from "../../models/order.model";

export interface IShippingProvider {
  createDeliveryOrder(order: any): Promise<{ trackingNumber: string; status: string; fee: number }>;
  cancelDeliveryOrder(trackingNumber: string): Promise<boolean>;
  getDeliveryStatus(trackingNumber: string): Promise<string>;
}

export class MockShippingProvider implements IShippingProvider {
  async createDeliveryOrder(order: any): Promise<{ trackingNumber: string; status: string; fee: number }> {
    // Generate a random tracking number
    const trackingNumber = `MOCK-GHN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    // Simulate background updates:
    // 1. Transition to 'shipping' after 30 seconds
    setTimeout(async () => {
      try {
        const targetOrder = await Order.findOne({ tracking_number: trackingNumber });
        if (targetOrder && targetOrder.status === 'confirmed') {
          targetOrder.status = 'shipping';
          targetOrder.status_history.push({
            status: 'shipping',
            note: '[MockShipping] Giao hàng cho đơn vị vận chuyển thành công. Đang giao hàng.',
            changed_at: new Date()
          } as any);
          await targetOrder.save();
          console.log(`[MockShipping] Order ${targetOrder.order_code} status updated to shipping`);
        }
      } catch (err) {
        console.error('[MockShipping] Auto transition to shipping failed:', err);
      }
    }, 30000);

    // 2. Transition to 'delivered' after 90 seconds
    setTimeout(async () => {
      try {
        const targetOrder = await Order.findOne({ tracking_number: trackingNumber });
        if (targetOrder && targetOrder.status === 'shipping') {
          targetOrder.status = 'delivered';
          targetOrder.delivered_at = new Date();
          targetOrder.status_history.push({
            status: 'delivered',
            note: '[MockShipping] Đã giao hàng thành công đến khách hàng.',
            changed_at: new Date()
          } as any);
          
          if (targetOrder.payment_method === 'cod') {
            targetOrder.payment_status = 'paid';
          }
          
          await targetOrder.save();
          console.log(`[MockShipping] Order ${targetOrder.order_code} status updated to delivered`);
        }
      } catch (err) {
        console.error('[MockShipping] Auto transition to delivered failed:', err);
      }
    }, 90000);

    return {
      trackingNumber,
      status: "ready_to_pick",
      fee: order.shipping_fee || 30000
    };
  }

  async cancelDeliveryOrder(trackingNumber: string): Promise<boolean> {
    console.log(`[MockShipping] Cancelled shipping order: ${trackingNumber}`);
    return true;
  }

  async getDeliveryStatus(trackingNumber: string): Promise<string> {
    return "shipping";
  }
}

export class GhnShippingProvider implements IShippingProvider {
  private apiToken: string;
  private shopId: string;
  private baseUrl: string;

  constructor() {
    this.apiToken = process.env.GHN_API_TOKEN || "";
    this.shopId = process.env.GHN_SHOP_ID || "";
    this.baseUrl = "https://dev-online-gateway.ghn.vn/shiip/public-api/v2";
  }

  async createDeliveryOrder(order: any): Promise<{ trackingNumber: string; status: string; fee: number }> {
    if (!this.apiToken || !this.shopId) {
      throw new Error("GHN_API_TOKEN or GHN_SHOP_ID is missing in environmental variables.");
    }

    // Default testing values for GHN Sandbox
    // District ID 1442 (Quận 1, TP. HCM), Ward Code '20109' (Phường Bến Nghé)
    const toDistrictId = 1442;
    const toWardCode = "20109";

    const payload = {
      payment_type_id: 2, // Seller pays shipping
      note: order.customer_note || "Giao hàng mỹ phẩm cao cấp",
      required_note: "CHOXEMHANGKHONGTHU",
      to_name: order.shipping_address.full_name,
      to_phone: order.shipping_address.phone,
      to_address: order.shipping_address.address_line || order.shipping_address.address,
      to_ward_code: toWardCode,
      to_district_id: toDistrictId,
      cod_amount: order.payment_method === "cod" && order.payment_status === "unpaid" ? order.total : 0,
      weight: 500, // standard weight in grams
      length: 15,
      width: 15,
      height: 10,
      service_type_id: 2, // Standard delivery
      items: order.items.map((item: any) => ({
        name: item.product_title || (item.product_id ? item.product_id.title : "Sản phẩm"),
        code: item.product_sku || (item.product_id ? item.product_id.sku : "SKU"),
        quantity: item.quantity,
        price: item.price
      }))
    };

    try {
      const response = await fetch(`${this.baseUrl}/shipping-order/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Token": this.apiToken,
          "ShopId": this.shopId
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json() as any;
      if (!response.ok || result.code !== 200) {
        throw new Error(result.message || `GHN API Error: ${response.statusText}`);
      }

      return {
        trackingNumber: result.data.order_code,
        status: "ready_to_pick",
        fee: result.data.total_fee || 35000
      };
    } catch (error: any) {
      console.error("[GHNShipping] Error creating order:", error);
      throw new Error(`Failed to create GHN shipping order: ${error.message}`);
    }
  }

  async cancelDeliveryOrder(trackingNumber: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/shipping-order/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Token": this.apiToken,
          "ShopId": this.shopId
        },
        body: JSON.stringify({ order_codes: [trackingNumber] })
      });

      const result = await response.json() as any;
      return response.ok && result.code === 200;
    } catch (error) {
      console.error("[GHNShipping] Error cancelling order:", error);
      return false;
    }
  }

  async getDeliveryStatus(trackingNumber: string): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/shipping-order/detail`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Token": this.apiToken
        },
        body: JSON.stringify({ order_code: trackingNumber })
      });

      const result = await response.json() as any;
      if (response.ok && result.code === 200) {
        return result.data.status; // GHN status: 'ready_to_pick', 'picking', 'storing', 'delivering', 'delivered', etc.
      }
      return "unknown";
    } catch (error) {
      console.error("[GHNShipping] Error getting order detail:", error);
      return "unknown";
    }
  }
}

class ShippingServiceManager {
  private provider: IShippingProvider;

  constructor() {
    const carrier = process.env.SHIPPING_CARRIER || "mock";
    if (carrier.toLowerCase() === "ghn") {
      this.provider = new GhnShippingProvider();
    } else {
      this.provider = new MockShippingProvider();
    }
  }

  getProvider(): IShippingProvider {
    return this.provider;
  }
}

export const shippingService = new ShippingServiceManager().getProvider();
