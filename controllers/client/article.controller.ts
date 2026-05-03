import { Request, Response } from "express";
import Article from "../../models/article.model";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /client/articles
export const index = async (req: Request, res: Response) => {
  try {
    let find: any = {
      deleted: false,
      status: 'published'
    };

    // Filter by category
    if (req.query.category) {
      find.category_id = req.query.category;
    }

    // Filter by featured
    if (req.query.featured !== undefined) {
      find.featured = req.query.featured === 'true';
    }

    // Filter by tags
    if (req.query.tag) {
      find.tags = req.query.tag;
    }

    // Search by keyword
    if (req.query.keyword) {
      find.$text = { $search: req.query.keyword as string };
    }

    // Pagination
    const countArticles = await Article.countDocuments(find);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 12,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countArticles
    );

    // Sort
    let sort: any = { published_at: -1 };
    if (req.query.sort === 'popular') {
      sort = { view_count: -1 };
    } else if (req.query.sort === 'oldest') {
      sort = { published_at: 1 };
    }

    const articles = await Article.find(find)
      .select('-content -createBy -updateBy -deletedBy -deleted -deletedAt')
      .populate("category_id", "title slug")
      .populate("author_id", "fullName")
      .sort(sort)
      .limit(objectPagination.limitItems)
      .skip(objectPagination.skip)
      .lean();

    res.json({ 
      code: "success", 
      articles,
      pagination: objectPagination
    });
  } catch (error) {
    console.error("Client article index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/articles/detail/:slug
export const detail = async (req: Request, res: Response) => {
  try {
    const article = await Article.findOne({ 
      slug: req.params.slug, 
      deleted: false,
      status: 'published'
    })
      .select('-createBy -updateBy -deletedBy -deleted -deletedAt')
      .populate("category_id", "title slug")
      .populate("author_id", "fullName")
      .lean();

    if (!article) {
      res.json({ code: "error", message: "Bài viết không tồn tại!" });
      return;
    }

    // Increment view count
    await Article.updateOne(
      { _id: article._id },
      { $inc: { view_count: 1 } }
    );

    // Get related articles (same category, exclude current)
    const relatedArticles = await Article.find({
      category_id: article.category_id,
      _id: { $ne: article._id },
      deleted: false,
      status: 'published'
    })
      .select('title slug thumbnail description published_at view_count')
      .sort({ published_at: -1 })
      .limit(4)
      .lean();

    res.json({ 
      code: "success", 
      article,
      relatedArticles
    });
  } catch (error) {
    console.error("Client article detail error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/articles/featured
export const featured = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 6;

    const articles = await Article.find({
      deleted: false,
      status: 'published',
      featured: true
    })
      .select('title slug thumbnail description published_at view_count')
      .populate("category_id", "title slug")
      .sort({ published_at: -1 })
      .limit(limit)
      .lean();

    res.json({ 
      code: "success", 
      articles
    });
  } catch (error) {
    console.error("Client article featured error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/articles/popular
export const popular = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 6;

    const articles = await Article.find({
      deleted: false,
      status: 'published'
    })
      .select('title slug thumbnail description published_at view_count')
      .populate("category_id", "title slug")
      .sort({ view_count: -1 })
      .limit(limit)
      .lean();

    res.json({ 
      code: "success", 
      articles
    });
  } catch (error) {
    console.error("Client article popular error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
