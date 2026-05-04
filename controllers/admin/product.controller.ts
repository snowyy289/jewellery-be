import { Request, Response } from "express";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { ProductService } from "../../services/admin/product.service";

// [GET] /admin/products
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem sản phẩm!" });
      return;
    }

    // Build search regex if needed
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      req.query.title = searchObject.regex as any;
    }

    // Pagination
    const countProducts = await ProductService.count(req.query);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 10,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countProducts
    );

    const products = await ProductService.findAll(req.query, objectPagination);

    // Filter Status (for UI)
    const filterStatus = filterStatusHelper(req.query);

    res.json({ 
      code: "success", 
      products,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Product index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/products/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-create");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền tạo sản phẩm!" });
      return;
    }

    // Force stock to 0 when creating new product
    req.body.stock = 0;

    // Auto-assign position if not provided
    if (!req.body.position) {
      const count = await ProductService.count({});
      req.body.position = count + 1;
    }

    // Generate slug from title
    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    // Set audit fields
    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    await ProductService.create(req.body);

    res.json({ code: "success", message: "Tạo sản phẩm thành công!" });
  } catch (error: any) {
    console.error("Product create error:", error);
    if (error.code === 11000) {
      if (error.keyPattern.slug) {
        res.json({ code: "error", message: "Slug đã tồn tại!" });
      } else if (error.keyPattern.sku) {
        res.json({ code: "error", message: "Mã SKU đã tồn tại!" });
      } else {
        res.json({ code: "error", message: "Dữ liệu trùng lặp!" });
      }
    } else {
      res.json({ code: "error", message: "Lỗi Server!" });
    }
  }
};

// [GET] /admin/products/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem sản phẩm!" });
      return;
    }

    const product = await ProductService.findById(req.params.id as string);

    if (!product) {
      res.json({ code: "error", message: "Sản phẩm không tồn tại!" });
      return;
    }

    res.json({ code: "success", product });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/products/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-edit");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền sửa sản phẩm!" });
      return;
    }

    // Prevent direct stock modification
    if (req.body.stock !== undefined) {
      delete req.body.stock;
    }

    // Regenerate slug if title changed
    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    // Set updateBy field
    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await ProductService.update(req.params.id as string, req.body);

    res.json({ code: "success", message: "Cập nhật sản phẩm thành công!" });
  } catch (error: any) {
    if (error.code === 11000) {
      if (error.keyPattern.slug) {
        res.json({ code: "error", message: "Slug đã tồn tại!" });
      } else if (error.keyPattern.sku) {
        res.json({ code: "error", message: "Mã SKU đã tồn tại!" });
      } else {
        res.json({ code: "error", message: "Dữ liệu trùng lặp!" });
      }
    } else {
      res.json({ code: "error", message: "Lỗi Server!" });
    }
  }
};

// [DELETE] /admin/products/delete/:id
export const productDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-delete");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xóa sản phẩm!" });
      return;
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await ProductService.delete(req.params.id as string, updateData);

    res.json({ code: "success", message: "Xóa sản phẩm thành công!" });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
