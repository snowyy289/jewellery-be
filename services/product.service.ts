export class ProductService {
  /**
   * Calculate discount price based on original price and discount percentage
   * @param price - Original price
   * @param discountPercentage - Discount percentage (0-100)
   * @returns Discounted price
   */
  static calculateDiscountPrice(price: number, discountPercentage: number): number {
    if (!discountPercentage || discountPercentage === 0) {
      return price;
    }
    return price - (price * discountPercentage / 100);
  }

  /**
   * Check if product is out of stock
   * @param stock - Current stock quantity
   * @returns True if out of stock, false otherwise
   */
  static isOutOfStock(stock: number): boolean {
    return stock === 0;
  }

  /**
   * Format product response with calculated fields
   * @param product - Product document from database
   * @returns Formatted product object with discountPrice and outOfStock
   */
  static formatProductResponse(product: any) {
    const productObj = product.toObject ? product.toObject() : product;
    return {
      ...productObj,
      discountPrice: this.calculateDiscountPrice(productObj.price, productObj.discountPercentage || 0),
      outOfStock: this.isOutOfStock(productObj.stock)
    };
  }

  /**
   * Build filter query object from request query parameters
   * @param query - Request query parameters
   * @returns MongoDB filter object
   */
  static buildFilterQuery(query: any) {
    const filter: any = { deleted: false };
    
    // Filter by status
    if (query.status) {
      filter.status = query.status;
    }
    
    // Filter by category
    if (query.category) {
      filter.category_id = query.category;
    }
    
    // Filter by featured flag
    if (query.featured !== undefined) {
      filter.featured = query.featured === 'true' || query.featured === true;
    }
    
    // Filter by price range
    if (query.minPrice || query.maxPrice) {
      filter.price = {};
      if (query.minPrice) {
        filter.price.$gte = Number(query.minPrice);
      }
      if (query.maxPrice) {
        filter.price.$lte = Number(query.maxPrice);
      }
    }
    
    return filter;
  }

  /**
   * Build sort query object from sort parameters
   * @param sortKey - Field to sort by (price, createdAt, position)
   * @param sortValue - Sort direction (asc, desc)
   * @returns MongoDB sort object
   */
  static buildSortQuery(sortKey?: string, sortValue?: string) {
    if (!sortKey) {
      return { position: 'asc' };
    }
    
    const sortObj: any = {};
    sortObj[sortKey] = sortValue === 'desc' ? 'desc' : 'asc';
    return sortObj;
  }
}
