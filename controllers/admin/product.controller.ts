import { Request, Response } from "express";
import Product from "../../models/product.model";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { ProductService } from "../../services/product.service";

// [GET] /admin/products
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("product-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem sản phẩm!" });
      return;
    }

    // Build filter query
    let find = ProductService.buildFilterQuery(req.query);

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      find.title = searchObject.regex;
    }

    // Filter Status
    const filterStatus = filterStatusHelper(req.query);

    // Pagination
    const countProducts = await Product.countDocuments(find);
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

    // Build sort query
    const sortQuery = ProductService.buildSortQuery(
      req.query.sortKey as string,
      req.query.sortValue as string
    );

    const products = await Product.find(find)
      .populate("category_id", "title")
      .populate("brand_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort(sortQuery)
      .limit(objectPagination.limitItems)
      .skip(objectPagination.skip);

    // Format products with calculated fields
    const formattedProducts = products.map(product => 
      ProductService.formatProductResponse(product)
    );

    res.json({ 
      code: "success", 
      products: formattedProducts,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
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
    // Stock should only be updated via stock import/export
    req.body.stock = 0;

    // Auto-assign position if not provided
    if (!req.body.position) {
      const count = await Product.countDocuments({ deleted: false });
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

    const product = new Product(req.body);
    await product.save();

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

    const product = await Product.findOne({ _id: req.params.id, deleted: false })
      .populate("category_id", "title slug")
      .populate("brand_id", "title")
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");

    if (!product) {
      res.json({ code: "error", message: "Sản phẩm không tồn tại!" });
      return;
    }

    const formattedProduct = ProductService.formatProductResponse(product);

    res.json({ code: "success", product: formattedProduct });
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
    // Stock should only be updated via stock import/export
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

    await Product.updateOne({ _id: req.params.id, deleted: false }, req.body);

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

    await Product.updateOne({ _id: req.params.id }, updateData);

    res.json({ code: "success", message: "Xóa sản phẩm thành công!" });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
