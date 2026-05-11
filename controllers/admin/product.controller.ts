import { Request, Response } from "express";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { productService } from "../../services/admin/product.service";

// [GET] /admin/products
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-view");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem sản phẩm!" });
    }

    // Build search regex if needed
    const searchObject = searchHelper(req.query);
    console.log("🔍 Search Object:", searchObject);
    
    // Create a mutable query object
    const queryFilter: any = { ...req.query };
    if (searchObject.regex) {
      queryFilter.title = searchObject.regex;
      console.log("🔍 Setting title filter to regex:", searchObject.regex);
    }

    // Pagination
    const countProducts = await productService.count(queryFilter);
    console.log("📊 Count products:", countProducts);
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

    const products = await productService.findAll(queryFilter, objectPagination);

    // Filter Status (for UI)
    const filterStatus = filterStatusHelper(req.query);

    res.status(200).json({ 
      code: 200,
      message: "Get products successfully",
      data: products,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Product index error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/products/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-create");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền tạo sản phẩm!" });
    }

    // Force stock to 0 when creating new product
    req.body.stock = 0;

    // Auto-assign position if not provided
    if (!req.body.position) {
      const count = await productService.count({});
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

    await productService.create(req.body);

    res.status(201).json({ code: 201, message: "Tạo sản phẩm thành công!" });
  } catch (error: any) {
    console.error("Product create error:", error);
    if (error.code === 11000) {
      if (error.keyPattern.slug) {
        return res.status(400).json({ code: 400, message: "Slug đã tồn tại!" });
      } else if (error.keyPattern.sku) {
        return res.status(400).json({ code: 400, message: "Mã SKU đã tồn tại!" });
      } else {
        return res.status(400).json({ code: 400, message: "Dữ liệu trùng lặp!" });
      }
    }
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [GET] /admin/products/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-view");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem sản phẩm!" });
    }

    const product = await productService.findById(req.params.id as string);

    if (!product) {
      return res.status(404).json({ code: 404, message: "Sản phẩm không tồn tại!" });
    }

    res.status(200).json({ code: 200, message: "Get product successfully", data: product });
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/products/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-edit");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền sửa sản phẩm!" });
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

    await productService.update(req.params.id as string, req.body);

    res.status(200).json({ code: 200, message: "Cập nhật sản phẩm thành công!" });
  } catch (error: any) {
    if (error.code === 11000) {
      if (error.keyPattern.slug) {
        return res.status(400).json({ code: 400, message: "Slug đã tồn tại!" });
      } else if (error.keyPattern.sku) {
        return res.status(400).json({ code: 400, message: "Mã SKU đã tồn tại!" });
      } else {
        return res.status(400).json({ code: 400, message: "Dữ liệu trùng lặp!" });
      }
    }
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/products/delete/:id
export const productDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-delete");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xóa sản phẩm!" });
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await productService.delete(req.params.id as string, updateData);

    res.status(200).json({ code: 200, message: "Xóa sản phẩm thành công!" });
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};
