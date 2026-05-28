import Collection from "../../models/collection.model";

export const collectionService = {
  findAll: async (query: any, pagination: any) => {
    const filter = collectionService.buildFilterQuery(query);
    const sort = collectionService.buildSortQuery(query.sortKey, query.sortValue);
    
    if (query.title) {
      filter.title = new RegExp(query.title, "i");
    }

    return await Collection.find(filter)
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);
  },

  count: async (query: any) => {
    const filter = collectionService.buildFilterQuery(query);
    if (query.title) {
      filter.title = new RegExp(query.title, "i");
    }
    return await Collection.countDocuments(filter);
  },

  findById: async (id: string) => {
    return await Collection.findOne({ _id: id, deleted: false }).populate('products', 'title _id');
  },

  create: async (data: any) => {
    const collection = new Collection(data);
    return await collection.save();
  },

  update: async (id: string, data: any) => {
    return await Collection.updateOne({ _id: id, deleted: false }, data);
  },

  delete: async (id: string, updateData: any) => {
    return await Collection.updateOne({ _id: id }, updateData);
  },

  buildFilterQuery: (query: any) => {
    const find: any = { deleted: false };
    if (query.status) {
      find.status = query.status;
    }
    return find;
  },

  buildSortQuery: (sortKey: string = "position", sortValue: string = "asc"): any => {
    return { [sortKey]: sortValue === "desc" ? -1 : 1, createdAt: -1 };
  }
};
