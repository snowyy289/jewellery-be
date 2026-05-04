import Permission from "../../models/permission.model";

export const permissionService = {
  /**
   * Find all active permissions
   */
  findAll: async () => {
    return await Permission.find({ deleted: false }).sort({ group: 1, createdAt: "desc" });
  },

  /**
   * Find permission by ID
   */
  findById: async (id: string) => {
    return await Permission.findOne({ _id: id, deleted: false });
  },

  /**
   * Find permission by value
   */
  findByValue: async (value: string, excludeId?: string) => {
    const query: any = { value, deleted: false };
    if (excludeId) {
        query._id = { $ne: excludeId };
    }
    return await Permission.findOne(query);
  },

  /**
   * Create permission
   */
  create: async (data: any) => {
    const permission = new Permission(data);
    return await permission.save();
  },

  /**
   * Update permission
   */
  update: async (id: string, data: any) => {
    return await Permission.updateOne({ _id: id, deleted: false }, data);
  },

  /**
   * Soft delete permission
   */
  delete: async (id: string, updateData: any) => {
    return await Permission.updateOne({ _id: id }, updateData);
  },

  /**
   * Sync permissions from a list
   */
  sync: async (dataToSync: any[]) => {
    let syncedCount = 0;
    let skippedCount = 0;

    for (const item of dataToSync) {
      const exists = await permissionService.findByValue(item.value);
      if (!exists) {
        await permissionService.create({
          title: item.label,
          value: item.value,
          group: item.group,
          description: `Quyền thuộc nhóm ${item.group}`
        });
        syncedCount++;
      } else {
        skippedCount++;
      }
    }

    return { syncedCount, skippedCount };
  }
};
