import Product from "../../models/product.model";

export class ProductService {
  /**
   * Find all products for client (only active and not deleted)
   */
  static async findAll(query: any, pagination: any) {
    const filter = this.buildFilterQuery(query);
    const sort = this.buildSortQuery(query.sortKey, query.sortValue);
    
    const products = await Product.find(filter)
      .populate("category_id", "title slug")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);

    return products.map(p => this.formatProductResponse(p));
  }

  /**
   * Count products for client
   */
  static async count(query: any) {
    const filter = this.buildFilterQuery(query);
    return await Product.countDocuments(filter);
  }

  /**
   * Find product by ID for client
   */
  static async findById(id: string) {
    const product = await Product.findOne({ 
      _id: id, 
      status: 'active',
      deleted: false 
    }).populate("category_id", "title slug");
    
    return product ? this.formatProductResponse(product) : null;
  }

  /**
   * Find product by slug for client
   */
  static async findBySlug(slug: string) {
    const product = await Product.findOne({ 
      slug: slug, 
      status: 'active',
      deleted: false 
    }).populate("category_id", "title slug");
    
    return product ? this.formatProductResponse(product) : null;
  }

  /**
   * Find featured products
   */
  static async findFeatured(limit: number = 8) {
    const products = await Product.find({ 
      featured: true,
      status: 'active',
      deleted: false 
    })
      .populate("category_id", "title slug")
      .sort({ position: 'asc' })
      .limit(limit);

    return products.map(p => this.formatProductResponse(p));
  }

  /**
   * Build filter query object for Client
   */
  static buildFilterQuery(query: any) {
    const filter: any = { 
      status: 'active',
      deleted: false 
    };
    
    if (query.title) {
      filter.title = query.title;
    }
    
    if (query.category) {
      filter.category_id = query.category;
    }
    
    if (query.minPrice || query.maxPrice) {
      filter.price = {};
      if (query.minPrice) filter.price.$gte = Number(query.minPrice);
      if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
    }
    
    return filter;
  }

  /**
   * Build sort query object from sort parameters (Client)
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
   * Format product response with discount and stock info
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
