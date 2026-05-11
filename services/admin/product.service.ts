import Product from "../../models/product.model";
import { getAllChildCategoryIds } from "../../helpers/category.helper";

export const productService = {
  /**
   * Get all products with filters, sorting, and pagination
   */
  findAll: async (query: any, pagination: any) => {
    const filter = await productService.buildFilterQuery(query);
    const sort = productService.buildSortQuery(query.sortKey, query.sortValue);
    
    const products = await Product.find(filter)
      .populate("category_id", "title")
      .populate("brand_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);

    return products.map(p => productService.formatProductResponse(p));
  },

  /**
   * Count products with filters
   */
  count: async (query: any) => {
    const filter = await productService.buildFilterQuery(query);
    return await Product.countDocuments(filter);
  },

  /**
   * Find product by ID
   */
  findById: async (id: string) => {
    const product = await Product.findOne({ _id: id, deleted: false })
      .populate("category_id", "title slug")
      .populate("brand_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
    
    return product ? productService.formatProductResponse(product) : null;
  },

  /**
   * Create new product
   */
  create: async (data: any) => {
    const product = new Product(data);
    return await product.save();
  },

  /**
   * Update product
   */
  update: async (id: string, data: any) => {
    return await Product.updateOne({ _id: id, deleted: false }, data);
  },

  /**
   * Soft delete product
   */
  delete: async (id: string, updateData: any) => {
    return await Product.updateOne({ _id: id }, updateData);
  },

  /**
   * Build filter query object for Admin
   */
  buildFilterQuery: async (query: any) => {
    const filter: any = { deleted: false };
    
    if (query.status) {
      filter.status = query.status;
    }
    
    if (query.category) {
      // Get all child categories recursively
      const categoryIds = await getAllChildCategoryIds(query.category);
      filter.category_id = { $in: categoryIds };
      console.log("🔍 Filter by categories (including children):", categoryIds);
    }

    if (query.brand) {
      filter.brand_id = query.brand;
    }
    
    if (query.featured !== undefined) {
      filter.featured = query.featured === 'true' || query.featured === true;
    }
    
    if (query.title) {
      // query.title có thể là string hoặc RegExp từ searchHelper
      filter.title = query.title;
      console.log("🔍 Filter title:", filter.title);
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

    // Filter by updateBy (người cập nhật)
    if (query.updateBy) {
      filter.updateBy = query.updateBy;
    }

    console.log("🔍 Final filter:", JSON.stringify(filter, null, 2));
    return filter;
  },

  /**
   * Build sort query object for Admin
   */
  buildSortQuery: (sortKey?: string, sortValue?: string): any => {
    if (!sortKey) {
      return { position: 'asc' };
    }
    
    const sortObj: any = {};
    sortObj[sortKey] = sortValue === 'desc' ? 'desc' : 'asc';
    return sortObj;
  },

  /**
   * Format product for Admin
   */
  formatProductResponse: (product: any) => {
    const productObj = product.toObject ? product.toObject() : product;
    return {
      ...productObj,
      discountPrice: productObj.price - (productObj.price * (productObj.discountPercentage || 0) / 100),
      outOfStock: productObj.stock === 0
    };
  }
};
