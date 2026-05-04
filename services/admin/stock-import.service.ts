import Product from "../../models/product.model";
import StockImport from "../../models/stock-import.model";

export class StockImportService {
  /**
   * Find all stock imports with filters, sorting, and pagination
   */
  static async findAll(query: any, pagination: any) {
    const find = StockImportService.buildFilterQuery(query);
    const sort = StockImportService.buildSortQuery(query.sortKey, query.sortValue);
    
    return await StockImport.find(find)
      .populate("supplier_id", "name code")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .populate("confirmedBy", "fullName")
      .populate("cancelledBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);
  }

  /**
   * Count stock imports with filters
   */
  static async count(query: any) {
    const find = StockImportService.buildFilterQuery(query);
    return await StockImport.countDocuments(find);
  }

  /**
   * Find stock import by ID
   */
  static async findById(id: string) {
    return await StockImport.findOne({ _id: id, deleted: false });
  }

  /**
   * Create stock import
   */
  static async create(data: any) {
    const stockImport = new StockImport(data);
    return await stockImport.save();
  }

  /**
   * Update stock import
   */
  static async update(id: string, data: any, session?: any) {
    const options: any = {};
    if (session) options.session = session;
    return await StockImport.updateOne({ _id: id, deleted: false }, data, options);
  }

  /**
   * Build filter query for Admin
   */
  static buildFilterQuery(query: any) {
    const find: any = { deleted: false };
    
    if (query.status) {
      find.status = query.status;
    }
    
    if (query.supplier_id) {
      find.supplier_id = query.supplier_id;
    }
    
    if (query.keyword) {
      find.import_code = new RegExp(query.keyword as string, "i");
    }

    if (query.startDate || query.endDate) {
        find.import_date = {};
        if (query.startDate) {
          find.import_date.$gte = new Date(query.startDate as string);
        }
        if (query.endDate) {
          find.import_date.$lte = new Date(query.endDate as string);
        }
    }
    
    return find;
  }

  /**
   * Build sort query for Admin
   */
  static buildSortQuery(sortKey: string = "createdAt", sortValue: string = "desc"): any {
    return { [sortKey]: sortValue === "desc" ? -1 : 1 };
  }

  /**
   * Generate unique import code
   */
  static async generateImportCode(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const dateStr = `${year}${month}${day}`;
    
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));
    
    const count = await StockImport.countDocuments({
      import_date: { $gte: startOfDay, $lte: endOfDay }
    });
    
    const sequence = String(count + 1).padStart(3, '0');
    return `PN-${dateStr}-${sequence}`;
  }

  /**
   * Calculate totals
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
   * Update product stock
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
   * Rollback product stock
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
   * Validate items
   */
  static async validateItems(items: any[]): Promise<{ valid: boolean, message?: string }> {
    if (!items || items.length === 0) {
      return { valid: false, message: "Phải có ít nhất 1 sản phẩm!" };
    }

    const productIds = items.map(item => item.product_id.toString());
    const uniqueIds = new Set(productIds);
    if (productIds.length !== uniqueIds.size) {
      return { valid: false, message: "Không được nhập trùng sản phẩm!" };
    }

    for (const item of items) {
      if (!item.product_id) return { valid: false, message: "Thiếu thông tin sản phẩm!" };
      if (!item.quantity || item.quantity <= 0) return { valid: false, message: "Số lượng phải lớn hơn 0!" };
      
      const product = await Product.findOne({ _id: item.product_id, deleted: false });
      if (!product) return { valid: false, message: `Sản phẩm không tồn tại!` };
    }

    return { valid: true };
  }
}
