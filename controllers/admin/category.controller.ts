import { Request, Response } from "express";
import Category from "../../models/category.model";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /admin/categories
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("category-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem danh mục!" });
      return;
    }

    let find: any = {
      deleted: false
    };

    // Filter Status
    const filterStatus = filterStatusHelper(req.query);
    if (req.query.status) {
      find.status = req.query.status;
    }

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      find.title = searchObject.regex;
    }

    // Pagination
    const countCategories = await Category.countDocuments(find);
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

    const categories = await Category.find(find)
      .populate("parent_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort({ position: "asc" })
      .limit(objectPagination.limitItems)
      .skip(objectPagination.skip);

    res.json({ 
      code: "success", 
      categories,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Category index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/categories/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("category-create");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền tạo danh mục!" });
      return;
    }

    if (!req.body.position) {
      const count = await Category.countDocuments({ deleted: false });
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

    const category = new Category(req.body);
    await category.save();

    res.json({ code: "success", message: "Tạo danh mục thành công!" });
  } catch (error) {
    console.error("Category create error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/categories/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("category-edit");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền sửa danh mục!" });
      return;
    }

    if (req.body.parent_id === req.params.id) {
      res.json({ code: "error", message: "Danh mục cha không thể là chính nó!" });
      return;
    }

    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    if (req.body.parent_id === "") {
      req.body.parent_id = null;
    }

    await Category.updateOne({ _id: req.params.id, deleted: false }, req.body);

    res.json({ code: "success", message: "Cập nhật danh mục thành công!" });
  } catch (error) {
    console.error("Category edit error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/categories/delete/:id
export const categoryDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("category-delete");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xóa danh mục!" });
      return;
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await Category.updateOne({ _id: req.params.id }, updateData);

    res.json({ code: "success", message: "Xóa danh mục thành công!" });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
