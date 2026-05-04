import Product from "../../models/product.model";

export class ProductService {
  /**
   * Get all products with filters, sorting, and pagination
   */
  static async findAll(query: any, pagination: any) {
    const filter = this.buildFilterQuery(query);
    const sort = this.buildSortQuery(query.sortKey, query.sortValue);
    
    const products = await Product.find(filter)
      .populate("category_id", "title")
      .populate("brand_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);

    return products.map(p => this.formatProductResponse(p));
  }

  /**
   * Count products with filters
   */
  static async count(query: any) {
    const filter = this.buildFilterQuery(query);
    return await Product.countDocuments(filter);
  }

  /**
   * Find product by ID
   */
  static async findById(id: string) {
    const product = await Product.findOne({ _id: id, deleted: false })
      .populate("category_id", "title slug")
      .populate("brand_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
    
    return product ? this.formatProductResponse(product) : null;
  }

  /**
   * Create new product
   */
  static async create(data: any) {
    const product = new Product(data);
    return await product.save();
  }

  /**
   * Update product
   */
  static async update(id: string, data: any) {
    return await Product.updateOne({ _id: id, deleted: false }, data);
  }

  /**
   * Soft delete product
   */
  static async delete(id: string, updateData: any) {
    return await Product.updateOne({ _id: id }, updateData);
  }

  /**
   * Build filter query object for Admin
   */
  static buildFilterQuery(query: any) {
    const filter: any = { deleted: false };
    
    if (query.status) {
      filter.status = query.status;
    }
    
    if (query.category) {
      filter.category_id = query.category;
    }
    
    if (query.featured !== undefined) {
      filter.featured = query.featured === 'true' || query.featured === true;
    }
    
    if (query.title) {
        filter.title = query.title; // Regex will be handled by caller or here
    }

    return filter;
  }

  /**
   * Build sort query object for Admin
   */
  static buildSortQuery(sortKey?: string, sortValue?: string): any {
    if (!sortKey) {
      return { position: 'asc' };
    }
    
    const sortObj: any = {};
    sortObj[sortKey] = sortValue === 'desc' ? 'desc' : 'asc';
    return sortObj;
  }

  /**
   * Format product for Admin
   */
  static formatProductResponse(product: any) {
    const productObj = product.toObject ? product.toObject() : product;
    return {
      ...productObj,
      discountPrice: productObj.price - (productObj.price * (productObj.discountPercentage || 0) / 100),
      outOfStock: productObj.stock === 0
    };
  }
}
