import { Request, Response } from "express";
import { convertToSlug } from "../../helpers/slug.helper";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { brandService } from "../../services/admin/brand.service";

// [GET] /admin/brands
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("brand-view");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem thương hiệu!" });
    }

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      req.query.title = searchObject.regex as any;
    }

    // Pagination
    const countBrands = await brandService.count(req.query);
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

    const brands = await brandService.findAll(req.query, objectPagination);

    // Filter Status (for UI)
    const filterStatus = filterStatusHelper(req.query);

    res.status(200).json({ 
      code: 200,
      message: "Get brands successfully",
      data: brands,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Brand index error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/brands/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("brand-create");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền tạo thương hiệu!" });
    }

    if (!req.body.position) {
      const count = await brandService.count({});
      req.body.position = count + 1;
    }

    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    await brandService.create(req.body);

    res.status(201).json({ code: 201, message: "Tạo thương hiệu thành công!" });
  } catch (error) {
    console.error("Brand create error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/brands/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("brand-edit");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền sửa thương hiệu!" });
    }

    if (req.body.title) {
      req.body.slug = convertToSlug(req.body.title);
    }

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await brandService.update(req.params.id as string, req.body);

    res.status(200).json({ code: 200, message: "Cập nhật thương hiệu thành công!" });
  } catch (error) {
    console.error("Brand edit error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/brands/delete/:id
export const brandDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("brand-delete");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xóa thương hiệu!" });
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await brandService.delete(req.params.id as string, updateData);

    res.status(200).json({ code: 200, message: "Xóa thương hiệu thành công!" });
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};
