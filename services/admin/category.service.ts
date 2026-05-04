import Category from "../../models/category.model";

export const categoryService = {
  /**
   * Find all categories with filters, sorting, and pagination
   */
  findAll: async (query: any, pagination: any) => {
    const filter = categoryService.buildFilterQuery(query);
    const sort = categoryService.buildSortQuery(query.sortKey, query.sortValue);
    
    if (query.title) {
      filter.title = query.title;
    }

    return await Category.find(filter)
      .populate("parent_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);
  },

  /**
   * Count categories with filters
   */
  count: async (query: any) => {
    const filter = categoryService.buildFilterQuery(query);
    return await Category.countDocuments(filter);
  },

  /**
   * Find category by ID
   */
  findById: async (id: string) => {
    return await Category.findOne({ _id: id, deleted: false })
      .populate("parent_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
  },

  /**
   * Create category
   */
  create: async (data: any) => {
    const category = new Category(data);
    return await category.save();
  },

  /**
   * Update category
   */
  update: async (id: string, data: any) => {
    return await Category.updateOne({ _id: id, deleted: false }, data);
  },

  /**
   * Soft delete category
   */
  delete: async (id: string, updateData: any) => {
    return await Category.updateOne({ _id: id }, updateData);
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
