import Article from "../../models/article.model";

export const articleService = {
  /**
   * Find all articles with filters, sorting, and pagination
   */
  findAll: async (query: any, pagination: any) => {
    const filter = articleService.buildFilterQuery(query);
    const sort = articleService.buildSortQuery(query.sortKey, query.sortValue);
    
    if (query.title) {
      filter.title = query.title;
    }

    return await Article.find(filter)
      .populate("category_id", "title slug")
      .populate("author_id", "fullName email")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip);
  },

  /**
   * Count articles with filters
   */
  count: async (query: any) => {
    const filter = articleService.buildFilterQuery(query);
    return await Article.countDocuments(filter);
  },

  /**
   * Find article by ID
   */
  findById: async (id: string) => {
    return await Article.findOne({ _id: id, deleted: false })
      .populate("category_id", "title slug")
      .populate("author_id", "fullName email")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");
  },

  /**
   * Create article
   */
  create: async (data: any) => {
    const article = new Article(data);
    return await article.save();
  },

  /**
   * Update article
   */
  update: async (id: string, data: any) => {
    return await Article.updateOne({ _id: id, deleted: false }, data);
  },

  /**
   * Soft delete article
   */
  delete: async (id: string, updateData: any) => {
    return await Article.updateOne({ _id: id }, updateData);
  },

  /**
   * Increment view count
   */
  incrementView: async (id: string) => {
    return await Article.updateOne(
      { _id: id, deleted: false },
      { $inc: { view_count: 1 } }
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
    
    if (query.category) {
      find.category_id = query.category;
    }
    
    if (query.featured !== undefined) {
      find.featured = query.featured === 'true' || query.featured === true;
    }
    
    if (query.author) {
      find.author_id = query.author;
    }
    
    return find;
  },

  /**
   * Build sort query for Admin
   */
  buildSortQuery: (sortKey: string = "published_at", sortValue: string = "desc"): any => {
    const sort: any = { [sortKey]: sortValue === "asc" ? 1 : -1 };
    if (sortKey !== 'createdAt') {
        sort.createdAt = -1;
    }
    return sort;
  }
};
