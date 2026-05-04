import { Request, Response } from "express";
import Brand from "../../models/brand.model";
import Product from "../../models/product.model";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /admin/brands
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("brand-view");
    // If they haven't set up brand permissions yet, we might want to bypass or let them add it later.
    // For now, let's assume they will add it to the permissions list.
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem thương hiệu!" });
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
    const countBrands = await Brand.countDocuments(find);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 10,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countBrands
    );

    const brands = await Brand.find(find)
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort({ position: "asc" })
      .limit(objectPagination.limitItems)
      .skip(objectPagination.skip)
      .lean(); // Use lean to easily modify the object

    // Count products for each brand
    for (let brand of brands as any[]) {
      const productCount = await Product.countDocuments({
        brand_id: brand._id,
        deleted: false
      });
      brand.productCount = productCount;
    }

    res.json({ 
      code: "success", 
      brands,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Brand index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/brands/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("brand-create");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền tạo thương hiệu!" });
      return;
    }

    if (!req.body.position) {
      const count = await Brand.countDocuments({ deleted: false });
      req.body.position = count + 1;
    }

    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    const brand = new Brand(req.body);
    await brand.save();

    res.json({ code: "success", message: "Tạo thương hiệu thành công!" });
  } catch (error) {
    console.error("Brand create error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/brands/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("brand-edit");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền sửa thương hiệu!" });
      return;
    }

    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await Brand.updateOne({ _id: req.params.id, deleted: false }, req.body);

    res.json({ code: "success", message: "Cập nhật thương hiệu thành công!" });
  } catch (error) {
    console.error("Brand edit error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/brands/delete/:id
export const brandDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("brand-delete");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xóa thương hiệu!" });
      return;
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await Brand.updateOne({ _id: req.params.id }, updateData);

    res.json({ code: "success", message: "Xóa thương hiệu thành công!" });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
