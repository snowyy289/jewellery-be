import Banner from "../../models/banner.model";

export const bannerService = {
  /**
   * Find all banners with filters, sorting, and pagination
   */
  findAll: async (query: any, pagination: any) => {
    const filter = bannerService.buildFilterQuery(query);
    const sort = bannerService.buildSortQuery(query.sortKey, query.sortValue);
    
    if (query.title) {
      filter.title = query.title;
    }

    return await Banner.find(filter)
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);
  },

  /**
   * Count banners with filters
   */
  count: async (query: any) => {
    const filter = bannerService.buildFilterQuery(query);
    return await Banner.countDocuments(filter);
  },

  /**
   * Find banner by ID
   */
  findById: async (id: string) => {
    return await Banner.findOne({ _id: id, deleted: false })
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
  },

  /**
   * Create banner
   */
  create: async (data: any) => {
    const banner = new Banner(data);
    return await banner.save();
  },

  /**
   * Update banner
   */
  update: async (id: string, data: any) => {
    return await Banner.updateOne({ _id: id, deleted: false }, data);
  },

  /**
   * Soft delete banner
   */
  delete: async (id: string, updateData: any) => {
    return await Banner.updateOne({ _id: id }, updateData);
  },

  /**
   * Increment view/click count
   */
  incrementStats: async (id: string, field: 'view_count' | 'click_count') => {
    return await Banner.updateOne(
      { _id: id, deleted: false },
      { $inc: { [field]: 1 } }
    );
  },

  /**
   * Build filter query for Admin
   */
  buildFilterQuery: (query: any) => {
    const find: any = { deleted: false };
    
    if (query.status) {
      find.status = query.status;
    }
    
    if (query.position) {
      find.position = query.position;
    }
    
    return find;
  },

  /**
   * Build sort query for Admin
   */
  buildSortQuery: (sortKey: string = "position", sortValue: string = "asc"): any => {
    return { [sortKey]: sortValue === "desc" ? -1 : 1, order: 1 };
  }
};
