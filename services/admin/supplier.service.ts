import Supplier from "../../models/supplier.model";

export const supplierService = {
  /**
   * Find all suppliers with filters, sorting, and pagination
   */
  findAll: async (query: any, pagination: any) => {
    const filter = supplierService.buildFilterQuery(query);
    const sort = supplierService.buildSortQuery(query.sortKey, query.sortValue);
    
    return await Supplier.find(filter)
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);
  },

  /**
   * Count suppliers with filters
   */
  count: async (query: any) => {
    const filter = supplierService.buildFilterQuery(query);
    return await Supplier.countDocuments(filter);
  },

  /**
   * Find supplier by ID
   */
  findById: async (id: string) => {
    return await Supplier.findOne({ _id: id, deleted: false })
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
  },

  /**
   * Find supplier by code
   */
  findByCode: async (code: string, excludeId?: string) => {
    const query: any = { code, deleted: false };
    if (excludeId) {
        query._id = { $ne: excludeId };
    }
    return await Supplier.findOne(query);
  },

  /**
   * Create supplier
   */
  create: async (data: any) => {
    const supplier = new Supplier(data);
    return await supplier.save();
  },

  /**
   * Update supplier
   */
  update: async (id: string, data: any) => {
    return await Supplier.updateOne({ _id: id, deleted: false }, data);
  },

  /**
   * Soft delete supplier
   */
  delete: async (id: string, updateData: any) => {
    return await Supplier.updateOne({ _id: id }, updateData);
  },

  /**
   * Build filter query for Admin
   */
  buildFilterQuery: (query: any) => {
    const find: any = { deleted: false };
    
    if (query.status) {
      find.status = query.status;
    }

    if (query.name || query.keyword) {
        const keyword = query.name || query.keyword;
        const regex = new RegExp(keyword as string, "i");
        find.$or = [
            { name: regex },
            { code: regex },
            { contact_person: regex },
            { phone: regex }
        ];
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
