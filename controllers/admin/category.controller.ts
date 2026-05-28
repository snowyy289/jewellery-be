import { Request, Response } from "express";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { categoryService } from "../../services/admin/category.service";

// [GET] /admin/categories
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("category-view");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem danh mục!" });
    }

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      req.query.title = searchObject.regex as any;
    }

    // Pagination
    const countCategories = await categoryService.count(req.query);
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

    const categories = await categoryService.findAll(req.query, objectPagination);

    // Filter Status (for UI)
    const filterStatus = filterStatusHelper(req.query);

    res.status(200).json({ 
      code: 200,
      message: "Get categories successfully",
      data: categories,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Category index error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [GET] /admin/categories/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("category-view");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem danh mục!" });
    }

    const category = await categoryService.findById(req.params.id as string);

    if (!category) {
      return res.status(404).json({ code: 404, message: "Danh mục không tồn tại!" });
    }

    res.status(200).json({ code: 200, message: "Get category successfully", data: category });
  } catch (error) {
    console.error("Category detail error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/categories/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("category-create");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền tạo danh mục!" });
    }

    if (!req.body.position) {
      const count = await categoryService.count({});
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

    await categoryService.create(req.body);

    res.status(201).json({ code: 201, message: "Tạo danh mục thành công!" });
  } catch (error) {
    console.error("Category create error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/categories/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("category-edit");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền sửa danh mục!" });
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

    await categoryService.update(req.params.id as string, req.body);

    res.status(200).json({ code: 200, message: "Cập nhật danh mục thành công!" });
  } catch (error) {
    console.error("Category edit error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/categories/delete/:id
export const categoryDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("category-delete");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xóa danh mục!" });
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await categoryService.delete(req.params.id as string, updateData);

    res.status(200).json({ code: 200, message: "Xóa danh mục thành công!" });
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};
