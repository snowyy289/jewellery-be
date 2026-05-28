import Voucher from "../../models/voucher.model";

export class VoucherService {
  /**
   * Find all vouchers with filters, sorting, and pagination
   */
  static async findAll(query: any, pagination: any) {
    const filter = this.buildFilterQuery(query);
    const sort = this.buildSortQuery(query.sortKey, query.sortValue);
    
    return await Voucher.find(filter)
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);
  }

  /**
   * Count vouchers with filters
   */
  static async count(query: any) {
    const filter = this.buildFilterQuery(query);
    return await Voucher.countDocuments(filter);
  }

  /**
   * Find voucher by ID
   */
  static async findById(id: string) {
    return await Voucher.findOne({ _id: id, deleted: false })
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
  }

  /**
   * Find voucher by code
   */
  static async findByCode(code: string, excludeId?: string) {
    const query: any = { code: code.toUpperCase(), deleted: false };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    return await Voucher.findOne(query);
  }

  /**
   * Create voucher
   */
  static async create(data: any, createBy: string) {
    if (data.code) {
      data.code = data.code.toUpperCase();
    }
    const voucher = new Voucher({
      ...data,
      createBy
    });
    return await voucher.save();
  }

  /**
   * Update voucher
   */
  static async update(id: string, data: any, updateBy: string) {
    if (data.code) {
      data.code = data.code.toUpperCase();
    }
    return await Voucher.updateOne(
      { _id: id, deleted: false },
      { ...data, updateBy }
    );
  }

  /**
   * Delete voucher (soft delete)
   */
  static async delete(id: string, deletedBy: string) {
    return await Voucher.updateOne(
      { _id: id, deleted: false },
      { 
        deleted: true, 
        deletedAt: new Date(),
        updateBy: deletedBy
      }
    );
  }

  /**
   * Build filter query from request parameters
   */
  static buildFilterQuery(query: any) {
    const filter: any = { deleted: false };
    
    if (query.status) {
      filter.status = query.status;
    }

    if (query.discount_type) {
        filter.discount_type = query.discount_type;
    }
    
    if (query.keyword) {
      const regex = new RegExp(query.keyword, "i");
      filter.$or = [
        { code: regex },
        { description: regex }
      ];
    }
    
    return filter;
  }

  /**
   * Build sort query from sort parameters
   */
  static buildSortQuery(sortKey?: string, sortValue?: string): any {
    if (!sortKey) {
      return { createdAt: -1 };
    }
    
    const sortObj: any = {};
    sortObj[sortKey] = sortValue === 'asc' ? 1 : -1;
    return sortObj;
  }
}
