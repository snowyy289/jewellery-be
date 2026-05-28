import { Request, Response } from "express";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { articleCategoryService } from "../../services/admin/article-category.service";

// [GET] /admin/article-categories
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-category-view");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem danh mục bài viết!" });
    }

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      req.query.title = searchObject.regex as any;
    }

    // Pagination
    const countCategories = await articleCategoryService.count(req.query);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 10,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countCategories
    );

    const categories = await articleCategoryService.findAll(req.query, objectPagination);

    // Filter Status (for UI)
    const filterStatus = filterStatusHelper(req.query);

    res.status(200).json({ 
      code: 200,
      message: "Get article categories successfully",
      data: categories,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Article Category index error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [GET] /admin/article-categories/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-category-view");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem danh mục bài viết!" });
    }

    const category = await articleCategoryService.findById(req.params.id as string);

    if (!category) {
      return res.status(404).json({ code: 404, message: "Danh mục không tồn tại!" });
    }

    res.status(200).json({ code: 200, message: "Get article category successfully", data: category });
  } catch (error) {
    console.error("Article Category detail error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/article-categories/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-category-create");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền tạo danh mục bài viết!" });
    }

    if (!req.body.position) {
      const count = await articleCategoryService.count({});
      req.body.position = count + 1;
    }

    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    if (req.body.parent_id === "") {
      req.body.parent_id = null;
    }

    await articleCategoryService.create(req.body);

    res.status(201).json({ code: 201, message: "Tạo danh mục thành công!" });
  } catch (error) {
    console.error("Article Category create error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/article-categories/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-category-edit");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền sửa danh mục bài viết!" });
    }

    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    if (req.body.parent_id === "") {
      req.body.parent_id = null;
    }

    await articleCategoryService.update(req.params.id as string, req.body);

    res.status(200).json({ code: 200, message: "Cập nhật danh mục thành công!" });
  } catch (error) {
    console.error("Article Category edit error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/article-categories/delete/:id
export const categoryDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("article-category-delete");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xóa danh mục bài viết!" });
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await articleCategoryService.delete(req.params.id as string, updateData);

    res.status(200).json({ code: 200, message: "Xóa danh mục thành công!" });
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};
