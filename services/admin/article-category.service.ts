import ArticleCategory from "../../models/article-category.model";

export const articleCategoryService = {
  findAll: async (query: any, pagination: any) => {
    const filter = articleCategoryService.buildFilterQuery(query);
    const sort = articleCategoryService.buildSortQuery(query.sortKey, query.sortValue);
    
    if (query.title) {
      filter.title = query.title;
    }

    return await ArticleCategory.find(filter)
      .populate("parent_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);
  },

  count: async (query: any) => {
    const filter = articleCategoryService.buildFilterQuery(query);
    return await ArticleCategory.countDocuments(filter);
  },

  findById: async (id: string) => {
    return await ArticleCategory.findOne({ _id: id, deleted: false })
      .populate("parent_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
  },

  create: async (data: any) => {
    const category = new ArticleCategory(data);
    return await category.save();
  },

  update: async (id: string, data: any) => {
    return await ArticleCategory.updateOne({ _id: id, deleted: false }, data);
  },

  delete: async (id: string, updateData: any) => {
    return await ArticleCategory.updateOne({ _id: id }, updateData);
  },

  buildFilterQuery: (query: any) => {
    const find: any = { deleted: false };
    
    if (query.status) {
      find.status = query.status;
    }
    
    return find;
  },

  buildSortQuery: (sortKey: string = "position", sortValue: string = "asc"): any => {
    return { [sortKey]: sortValue === "desc" ? -1 : 1 };
  }
};
