import Brand from "../../models/brand.model";
import Product from "../../models/product.model";

export const brandService = {
  /**
   * Find all brands with filters, sorting, and pagination
   */
  findAll: async (query: any, pagination: any) => {
    const filter = brandService.buildFilterQuery(query);
    const sort = brandService.buildSortQuery(query.sortKey, query.sortValue);
    
    if (query.title) {
      filter.title = query.title;
    }

    const brands = await Brand.find(filter)
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip)
      .lean();

    // Count products for each brand
    for (let brand of brands as any[]) {
      const productCount = await Product.countDocuments({
        brand_id: brand._id,
        deleted: false
      });
      brand.productCount = productCount;
    }

    return brands;
  },

  /**
   * Count brands with filters
   */
  count: async (query: any) => {
    const filter = brandService.buildFilterQuery(query);
    return await Brand.countDocuments(filter);
  },

  /**
   * Find brand by ID
   */
  findById: async (id: string) => {
    return await Brand.findOne({ _id: id, deleted: false })
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
  },

  /**
   * Create brand
   */
  create: async (data: any) => {
    const brand = new Brand(data);
    return await brand.save();
  },

  /**
   * Update brand
   */
  update: async (id: string, data: any) => {
    return await Brand.updateOne({ _id: id, deleted: false }, data);
  },

  /**
   * Soft delete brand
   */
  delete: async (id: string, updateData: any) => {
    return await Brand.updateOne({ _id: id }, updateData);
  },

  /**
   * Build filter query for Admin
   */
  buildFilterQuery: (query: any) => {
    const find: any = { deleted: false };
    
    if (query.status) {
      find.status = query.status;
    }
    
    return find;
  },

  /**
   * Build sort query for Admin
   */
  buildSortQuery: (sortKey: string = "position", sortValue: string = "asc"): any => {
    return { [sortKey]: sortValue === "desc" ? -1 : 1 };
  }
};
