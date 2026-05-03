import Product from "../models/product.model";
import StockImport from "../models/stock-import.model";

export class StockImportService {
  /**
   * Generate unique import code
   * Format: PN-YYYYMMDD-XXX
   */
  static async generateImportCode(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const dateStr = `${year}${month}${day}`;
    
    // Count imports today
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));
    
    const count = await StockImport.countDocuments({
      import_date: { $gte: startOfDay, $lte: endOfDay }
    });
    
    const sequence = String(count + 1).padStart(3, '0');
    return `PN-${dateStr}-${sequence}`;
  }

  /**
   * Calculate totals from items
   */
  static calculateTotals(items: any[]) {
    let total_quantity = 0;
    let total_amount = 0;
    
    items.forEach(item => {
      total_quantity += item.quantity;
      total_amount += item.total;
    });
    
    return { total_quantity, total_amount };
  }

  /**
   * Update product stock when confirming import
   */
  static async updateProductStock(items: any[], session?: any) {
    for (const item of items) {
      await Product.updateOne(
        { _id: item.product_id },
        { $inc: { stock: item.quantity } },
        { session }
      );
    }
  }

  /**
   * Rollback product stock when cancelling import
   */
  static async rollbackProductStock(items: any[], session?: any) {
    for (const item of items) {
      await Product.updateOne(
        { _id: item.product_id },
        { $inc: { stock: -item.quantity } },
        { session }
      );
    }
  }

  /**
   * Validate stock import items
   */
  static async validateItems(items: any[]): Promise<{ valid: boolean, message?: string }> {
    if (!items || items.length === 0) {
      return { valid: false, message: "Phải có ít nhất 1 sản phẩm!" };
    }

    // Check for duplicate products
    const productIds = items.map(item => item.product_id.toString());
    const uniqueIds = new Set(productIds);
    if (productIds.length !== uniqueIds.size) {
      return { valid: false, message: "Không được nhập trùng sản phẩm!" };
    }

    // Validate each item
    for (const item of items) {
      if (!item.product_id) {
        return { valid: false, message: "Thiếu thông tin sản phẩm!" };
      }
      if (!item.quantity || item.quantity <= 0) {
        return { valid: false, message: "Số lượng phải lớn hơn 0!" };
      }
      if (item.import_price === undefined || item.import_price < 0) {
        return { valid: false, message: "Giá nhập không hợp lệ!" };
      }

      // Check if product exists
      const product = await Product.findOne({ _id: item.product_id, deleted: false });
      if (!product) {
        return { valid: false, message: `Sản phẩm không tồn tại!` };
      }
    }

    return { valid: true };
  }
}
