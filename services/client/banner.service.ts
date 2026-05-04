import Banner from "../../models/banner.model";

export const bannerService = {
  /**
   * Find all banners for client
   */
  findAll: async (query: any) => {
    const find = bannerService.buildFilterQuery(query);
    const sort = bannerService.buildSortQuery();

    return await Banner.find(find)
      .select('-createBy -updateBy -deletedBy -deleted -deletedAt')
      .sort(sort)
      .lean();
  },

  /**
   * Increment view/click count for client
   */
  incrementStats: async (id: string, field: 'view_count' | 'click_count') => {
    return await Banner.updateOne(
      { _id: id, deleted: false, status: 'active' },
      { $inc: { [field]: 1 } }
    );
  },

  /**
   * Build filter query for Client (only active and within date range)
   */
  buildFilterQuery: (query: any) => {
    const now = new Date();
    const find: any = {
      deleted: false,
      status: 'active',
      $or: [
        { start_date: null },
        { start_date: { $lte: now } }
      ],
      $and: [
        {
          $or: [
            { end_date: null },
            { end_date: { $gte: now } }
          ]
        }
      ]
    };
    
    if (query.position) {
      find.position = query.position;
    }
    
    return find;
  },

  /**
   * Build sort query for Client
   */
  buildSortQuery: (): any => {
    return { order: 1 };
  }
};
