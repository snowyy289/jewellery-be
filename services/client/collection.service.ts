import Collection from "../../models/collection.model";
import Product from "../../models/product.model";

export const collectionService = {
  /**
   * Find all active collections
   */
  findAll: async () => {
    return await Collection.find({ 
      deleted: false,
      status: 'active'
    })
      .sort({ position: 1, createdAt: -1 })
      .lean();
  },

  /**
   * Find featured collections for homepage
   */
  findFeatured: async (limit: number = 4) => {
    return await Collection.find({
      deleted: false,
      status: 'active',
      featured: true
    })
      .sort({ position: 1, createdAt: -1 })
      .limit(limit)
      .lean();
  },

  /**
   * Find collection by slug
   */
  findBySlug: async (slug: string) => {
    return await Collection.findOne({ 
      slug: slug, 
      deleted: false,
      status: 'active'
    })
      .lean();
  },

  /**
   * Find products belonging to a collection tag
   */
  findProductsByIds: async (productIds: string[], query: any, pagination: any) => {
    const filter: any = {
      _id: { $in: productIds },
      deleted: false,
      status: 'active'
    };

    // Filter by price
    if (query.minPrice || query.maxPrice) {
      filter.price = {};
      if (query.minPrice) filter.price.$gte = Number(query.minPrice);
      if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
    }

    // Sorting
    let sort: any = { createdAt: -1 };
    if (query.sortKey === "price") {
      sort = { price: query.sortValue === "asc" ? 1 : -1 };
    } else if (query.sortKey === "featured") {
      sort = { featured: -1, createdAt: -1 };
    }

    return await Product.find(filter)
      .select('title slug price discountPercentage thumbnail featured category_id brand_id tags')
      .populate('category_id', 'title slug')
      .populate('brand_id', 'title')
      .sort(sort)
      .limit(pagination.limitItems)
      .skip(pagination.skip)
      .lean();
  },

  /**
   * Count products in a collection
   */
  countProductsByIds: async (productIds: string[], query: any) => {
    const filter: any = {
      _id: { $in: productIds },
      deleted: false,
      status: 'active'
    };

    if (query.minPrice || query.maxPrice) {
      filter.price = {};
      if (query.minPrice) filter.price.$gte = Number(query.minPrice);
      if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
    }

    return await Product.countDocuments(filter);
  }
};
