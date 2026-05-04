import User from "../../models/user.model";
import bcrypt from "bcryptjs";

export const userService = {
  /**
   * Find all users with filters, sorting, and pagination
   */
  findAll: async (query: any, pagination: any) => {
    const filter = userService.buildFilterQuery(query);
    const sort = userService.buildSortQuery(query.sortKey, query.sortValue);
    
    return await User.find(filter)
      .populate("role_id", "name")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);
  },

  /**
   * Count users with filters
   */
  count: async (query: any) => {
    const filter = userService.buildFilterQuery(query);
    return await User.countDocuments(filter);
  },

  /**
   * Find user by ID
   */
  findById: async (id: string) => {
    return await User.findOne({ _id: id, deleted: false })
      .populate("role_id", "name")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
  },

  /**
   * Find user by email
   */
  findByEmail: async (email: string, excludeId?: string) => {
    const query: any = { email, deleted: false };
    if (excludeId) {
        query._id = { $ne: excludeId };
    }
    return await User.findOne(query);
  },

  /**
   * Create user
   */
  create: async (data: any) => {
    const user = new User(data);
    return await user.save();
  },

  /**
   * Update user
   */
  update: async (id: string, data: any) => {
    return await User.updateOne({ _id: id, deleted: false }, data);
  },

  /**
   * Soft delete user
   */
  delete: async (id: string, updateData: any) => {
    return await User.updateOne({ _id: id }, updateData);
  },

  /**
   * Compare password
   */
  comparePassword: async (userId: string, password: string) => {
    const user = await User.findOne({ _id: userId, deleted: false });
    if (!user) return false;
    return await bcrypt.compare(password, user.password as string);
  },

  /**
   * Update password
   */
  updatePassword: async (userId: string, password: string, updateBy?: string) => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    return await User.updateOne(
      { _id: userId, deleted: false },
      { 
        password: hashedPassword,
        updateBy: updateBy || userId
      }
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

    if (query.fullName || query.email || query.keyword) {
        const keyword = query.fullName || query.email || query.keyword;
        const regex = new RegExp(keyword as string, "i");
        find.$or = [
            { fullName: regex },
            { email: regex }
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
