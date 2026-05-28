import Article from "../../models/article.model";

export const articleService = {
  /**
   * Find all articles for client with filters, sorting, and pagination
   */
  findAll: async (query: any, pagination: any) => {
    const filter = articleService.buildFilterQuery(query);
    const sort = articleService.buildSortQuery(query.sort);
    
    return await Article.find(filter)
      .select('-content -createBy -updateBy -deletedBy -deleted -deletedAt')
      .populate("category_id", "title slug")
      .populate("author_id", "fullName")
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip)
      .lean();
  },

  /**
   * Count articles for client
   */
  count: async (query: any) => {
    const filter = articleService.buildFilterQuery(query);
    return await Article.countDocuments(filter);
  },

  /**
   * Find article by slug for client
   */
  findBySlug: async (slug: string) => {
    return await Article.findOne({ 
      slug: slug, 
      deleted: false,
      status: 'published'
    })
      .select('-createBy -updateBy -deletedBy -deleted -deletedAt')
      .populate("category_id", "title slug")
      .populate("author_id", "fullName")
      .lean();
  },

  /**
   * Increment view count
   */
  incrementView: async (id: string) => {
    return await Article.updateOne(
      { _id: id },
      { $inc: { view_count: 1 } }
    );
  },

  /**
   * Get related articles
   */
  getRelated: async (articleId: string, categoryId: string, limit: number = 4) => {
    const filter: any = {
      _id: { $ne: articleId },
      deleted: false,
      status: 'published'
    };
    if (categoryId) {
      filter.category_id = categoryId;
    }
    return await Article.find(filter)
      .select('title slug thumbnail description published_at view_count')
      .sort({ published_at: -1 })
      .limit(limit)
      .lean();
  },

  /**
   * Find featured articles
   */
  findFeatured: async (limit: number = 6) => {
    return await Article.find({
      deleted: false,
      status: 'published',
      featured: true
    })
      .select('title slug thumbnail description published_at view_count')
      .populate("category_id", "title slug")
      .sort({ published_at: -1 })
      .limit(limit)
      .lean();
  },

  /**
   * Find popular articles
   */
  findPopular: async (limit: number = 6) => {
    return await Article.find({
      deleted: false,
      status: 'published'
    })
      .select('title slug thumbnail description published_at view_count')
      .populate("category_id", "title slug")
      .sort({ view_count: -1 })
      .limit(limit)
      .lean();
  },

  /**
   * Build filter query for Client
   */
  buildFilterQuery: (query: any) => {
    const find: any = {
      deleted: false,
      status: 'published'
    };

    if (query.category) {
      find.category_id = query.category;
    }

    if (query.featured !== undefined) {
      find.featured = query.featured === 'true' || query.featured === true;
    }

    if (query.tag) {
      find.tags = query.tag;
    }

    if (query.keyword) {
      find.$text = { $search: query.keyword as string };
    }
    
    return find;
  },

  /**
   * Build sort query for Client
   */
  buildSortQuery: (sortType: string = 'newest'): any => {
    if (sortType === 'popular') {
      return { view_count: -1 };
    } else if (sortType === 'oldest') {
      return { published_at: 1 };
    }
    return { published_at: -1 };
  }
};
