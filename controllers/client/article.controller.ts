import { Request, Response } from "express";
import { paginationHelper } from "../../helpers/pagination.helper";
import { articleService } from "../../services/client/article.service";

// [GET] /client/articles
export const index = async (req: Request, res: Response) => {
  try {
    // Pagination
    const countArticles = await articleService.count(req.query);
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

    const articles = await articleService.findAll(req.query, objectPagination);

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
    const article = await articleService.findBySlug(req.params.slug as string);

    if (!article) {
      res.json({ code: "error", message: "Bài viết không tồn tại!" });
      return;
    }

    // Increment view count
    await articleService.incrementView(article._id.toString());

    // Get related articles
    let categoryId = "";
    if (article.category_id) {
      categoryId = (article.category_id as any)._id 
        ? (article.category_id as any)._id.toString() 
        : article.category_id.toString();
    }
    const relatedArticles = await articleService.getRelated(article._id.toString(), categoryId, 4);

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
    const articles = await articleService.findFeatured(limit);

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
    const articles = await articleService.findPopular(limit);

    res.json({ 
      code: "success", 
      articles
    });
  } catch (error) {
    console.error("Client article popular error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
