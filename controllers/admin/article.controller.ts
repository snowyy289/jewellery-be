import { Request, Response } from "express";
import Article from "../../models/article.model";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /admin/articles
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-view");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem bài viết!" });
      return;
    }

    let find: any = {
      deleted: false
    };

    // Filter by status
    const filterStatus = filterStatusHelper(req.query);
    if (req.query.status) {
      find.status = req.query.status;
    }

    // Filter by category
    if (req.query.category) {
      find.category_id = req.query.category;
    }

    // Filter by featured
    if (req.query.featured !== undefined) {
      find.featured = req.query.featured === 'true';
    }

    // Filter by author
    if (req.query.author) {
      find.author_id = req.query.author;
    }

    // Search by title
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      find.title = searchObject.regex;
    }

    // Pagination
    const countArticles = await Article.countDocuments(find);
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

    // Sort
    let sort: any = { published_at: -1, createdAt: -1 };
    if (req.query.sortKey) {
      const sortKey = req.query.sortKey as string;
      const sortValue = req.query.sortValue === 'asc' ? 1 : -1;
      sort = { [sortKey]: sortValue };
    }

    const articles = await Article.find(find)
      .populate("category_id", "title slug")
      .populate("author_id", "fullName email")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sort)
      .limit(objectPagination.limitItems)
      .skip(objectPagination.skip);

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

    const article = await Article.findOne({ _id: req.params.id, deleted: false })
      .populate("category_id", "title slug")
      .populate("author_id", "fullName email")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");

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
    
    // Check permission (allow if has wildcard "*" or specific permission)
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-create");
    
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền tạo bài viết!" });
      return;
    }

    console.log("Creating article with data:", {
      title: req.body.title,
      thumbnail: req.body.thumbnail,
      images: req.body.images,
      hasFiles: !!req.files
    });

    // Auto-assign position if not provided
    if (!req.body.position) {
      const count = await Article.countDocuments({ deleted: false });
      req.body.position = count + 1;
    }

    // Clean up empty string values for ObjectId fields
    if (req.body.category_id === "" || req.body.category_id === "undefined") {
      delete req.body.category_id;
    }

    // Generate slug from title
    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    // Set author
    if (reqAuth.account) {
      req.body.author_id = reqAuth.account.id;
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    // Set published_at if status is published
    if (req.body.status === 'published' && !req.body.published_at) {
      req.body.published_at = new Date();
    }

    const article = new Article(req.body);
    await article.save();

    console.log("Article created successfully:", article._id);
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

    // Get current article
    const currentArticle = await Article.findOne({ _id: req.params.id, deleted: false });
    if (!currentArticle) {
      res.json({ code: "error", message: "Bài viết không tồn tại!" });
      return;
    }

    // Clean up empty string values for ObjectId fields
    if (req.body.category_id === "" || req.body.category_id === "undefined") {
      delete req.body.category_id;
    }

    // Regenerate slug if title changed
    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    // Set published_at when changing from draft to published
    if (req.body.status === 'published' && currentArticle.status !== 'published' && !req.body.published_at) {
      req.body.published_at = new Date();
    }

    // Set updateBy field
    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await Article.updateOne({ _id: req.params.id, deleted: false }, req.body);

    res.json({ code: "success", message: "Cập nhật bài viết thành công!" });
  } catch (error: any) {
    console.error("Article edit error:", error);
    if (error.code === 11000) {
      res.json({ code: "error", message: "Slug đã tồn tại!" });
    } else {
      res.json({ code: "error", message: "Lỗi Server!" });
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

    await Article.updateOne({ _id: req.params.id }, updateData);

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

    // Set published_at when publishing
    if (status === 'published') {
      const article = await Article.findOne({ _id: req.params.id, deleted: false });
      if (article && !article.published_at) {
        updateData.published_at = new Date();
      }
    }

    await Article.updateOne({ _id: req.params.id, deleted: false }, updateData);

    res.json({ code: "success", message: "Cập nhật trạng thái thành công!" });
  } catch (error) {
    console.error("Article change status error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/articles/increment-view/:id
export const incrementView = async (req: Request, res: Response) => {
  try {
    await Article.updateOne(
      { _id: req.params.id, deleted: false },
      { $inc: { view_count: 1 } }
    );

    res.json({ code: "success" });
  } catch (error) {
    console.error("Article increment view error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
