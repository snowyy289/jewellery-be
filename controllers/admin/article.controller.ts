import { Request, Response } from "express";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { articleService } from "../../services/admin/article.service";

// [GET] /admin/articles
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-view");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem bài viết!" });
      return;
    }

    // Search by title
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      req.query.title = searchObject.regex as any;
    }

    // Pagination
    const countArticles = await articleService.count(req.query);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 10,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countArticles
    );

    const articles = await articleService.findAll(req.query, objectPagination);

    // Filter Status (for UI)
    const filterStatus = filterStatusHelper(req.query);

    res.json({ 
      code: "success", 
      articles,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Article index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /admin/articles/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-view");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem bài viết!" });
      return;
    }

    const article = await articleService.findById(req.params.id as string);

    if (!article) {
      res.json({ code: "error", message: "Bài viết không tồn tại!" });
      return;
    }

    res.json({ code: "success", article });
  } catch (error) {
    console.error("Article detail error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/articles/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-create");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền tạo bài viết!" });
      return;
    }

    // Auto-assign position if not provided
    if (!req.body.position) {
      const count = await articleService.count({});
      req.body.position = count + 1;
    }

    // Clean up empty string values
    if (req.body.category_id === "" || req.body.category_id === "undefined") {
      delete req.body.category_id;
    }

    // Generate slug
    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    // Set author and audit fields
    if (reqAuth.account) {
      req.body.author_id = reqAuth.account.id;
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    // Set published_at
    if (req.body.status === 'published' && !req.body.published_at) {
      req.body.published_at = new Date();
    }

    const article = await articleService.create(req.body);

    res.json({ code: "success", message: "Tạo bài viết thành công!", article });
  } catch (error: any) {
    console.error("Article create error:", error);
    if (error.code === 11000) {
      res.json({ code: "error", message: "Slug đã tồn tại!" });
    } else {
      res.json({ code: "error", message: error.message || "Lỗi Server!" });
    }
  }
};

// [PATCH] /admin/articles/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-edit");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền sửa bài viết!" });
      return;
    }

    const currentArticle = await articleService.findById(req.params.id as string);
    if (!currentArticle) {
      res.json({ code: "error", message: "Bài viết không tồn tại!" });
      return;
    }

    if (req.body.category_id === "" || req.body.category_id === "undefined") {
      delete req.body.category_id;
    }

    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    if (req.body.status === 'published' && currentArticle.status !== 'published' && !req.body.published_at) {
      req.body.published_at = new Date();
    }

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await articleService.update(req.params.id as string, req.body);

    res.json({ code: "success", message: "Cập nhật bài viết thành công!" });
  } catch (error: any) {
    console.error("Article edit error:", error);
    require('fs').appendFileSync('error.log', JSON.stringify({ message: error.message, stack: error.stack, code: error.code }) + '\n');
    if (error.code === 11000) {
      res.json({ code: "error", message: "Slug đã tồn tại!" });
    } else {
      res.json({ code: "error", message: "Lỗi Server: " + error.message });
    }
  }
};

// [DELETE] /admin/articles/delete/:id
export const articleDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-delete");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xóa bài viết!" });
      return;
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await articleService.delete(req.params.id as string, updateData);

    res.json({ code: "success", message: "Xóa bài viết thành công!" });
  } catch (error) {
    console.error("Article delete error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/articles/change-status/:id
export const changeStatus = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-edit");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền sửa bài viết!" });
      return;
    }

    const { status } = req.body;
    const updateData: any = {
      status,
      updateBy: reqAuth.account?.id
    };

    if (status === 'published') {
      const article = await articleService.findById(req.params.id as string);
      if (article && !article.published_at) {
        updateData.published_at = new Date();
      }
    }

    await articleService.update(req.params.id as string, updateData);

    res.json({ code: "success", message: "Cập nhật trạng thái thành công!" });
  } catch (error) {
    console.error("Article change status error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/articles/increment-view/:id
export const incrementView = async (req: Request, res: Response) => {
  try {
    await articleService.incrementView(req.params.id as string);
    res.json({ code: "success" });
  } catch (error) {
    console.error("Article increment view error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
