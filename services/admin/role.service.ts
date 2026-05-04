import Role from "../../models/role.model";

export const roleService = {
  /**
   * Find all roles with filters, sorting, and pagination
   */
  findAll: async (query: any, pagination: any) => {
    const filter = roleService.buildFilterQuery(query);
    const sort = roleService.buildSortQuery(query.sortKey, query.sortValue);
    
    return await Role.find(filter)
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);
  },

  /**
   * Count roles with filters
   */
  count: async (query: any) => {
    const filter = roleService.buildFilterQuery(query);
    return await Role.countDocuments(filter);
  },

  /**
   * Find role by ID
   */
  findById: async (id: string) => {
    return await Role.findOne({ _id: id, deleted: false })
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
  },

  /**
   * Create role
   */
  create: async (data: any) => {
    const role = new Role(data);
    return await role.save();
  },

  /**
   * Update role
   */
  update: async (id: string, data: any) => {
    return await Role.updateOne({ _id: id, deleted: false }, data);
  },

  /**
   * Soft delete role
   */
  delete: async (id: string, updateData: any) => {
    return await Role.updateOne({ _id: id }, updateData);
  },

  /**
   * Build filter query for Admin
   */
  buildFilterQuery: (query: any) => {
    const find: any = { deleted: false };
    
    if (query.name || query.keyword) {
        const keyword = query.name || query.keyword;
        find.name = new RegExp(keyword as string, "i");
    }
    
    return find;
  },

  /**
   * Build sort query for Admin
   */
  buildSortQuery: (sortKey: string = "createdAt", sortValue: string = "desc"): any => {
    return { [sortKey]: sortValue === "asc" ? 1 : -1 };
  }
};
