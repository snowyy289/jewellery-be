import { Request, Response } from "express";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { supplierService } from "../../services/admin/supplier.service";

// [GET] /admin/suppliers
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("supplier-view");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem nhà cung cấp!" });
    }

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      req.query.keyword = searchObject.regex as any;
    }

    // Pagination
    const countSuppliers = await supplierService.count(req.query);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 10,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countSuppliers
    );

    const suppliers = await supplierService.findAll(req.query, objectPagination);

    // Filter Status (for UI)
    const filterStatus = filterStatusHelper(req.query);

    res.status(200).json({ 
      code: 200,
      message: "Get suppliers successfully",
      data: suppliers,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Supplier index error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [GET] /admin/suppliers/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("supplier-view");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xem nhà cung cấp!" });
    }

    const supplier = await supplierService.findById(req.params.id as string);

    if (!supplier) {
      return res.status(404).json({ code: 404, message: "Nhà cung cấp không tồn tại!" });
    }

    res.status(200).json({ code: 200, message: "Get supplier successfully", data: supplier });
  } catch (error) {
    console.error("Supplier detail error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [POST] /admin/suppliers/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("supplier-create");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền tạo nhà cung cấp!" });
    }

    // Check if code already exists
    if (req.body.code) {
      const exists = await supplierService.findByCode(req.body.code);
      if (exists) {
        return res.status(400).json({ code: 400, message: "Mã nhà cung cấp đã tồn tại!" });
      }
    }

    // Set audit fields
    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    await supplierService.create(req.body);

    res.status(201).json({ code: 201, message: "Tạo nhà cung cấp thành công!" });
  } catch (error) {
    console.error("Supplier create error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/suppliers/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("supplier-edit");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền sửa nhà cung cấp!" });
    }

    // Check if code already exists (exclude current supplier)
    if (req.body.code) {
      const exists = await supplierService.findByCode(req.body.code, req.params.id as string);
      if (exists) {
        return res.status(400).json({ code: 400, message: "Mã nhà cung cấp đã tồn tại!" });
      }
    }

    // Set updateBy field
    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await supplierService.update(req.params.id as string, req.body);

    res.status(200).json({ code: 200, message: "Cập nhật nhà cung cấp thành công!" });
  } catch (error) {
    console.error("Supplier edit error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/suppliers/delete/:id
export const supplierDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("supplier-delete");
    if (reqAuth.permissions && !hasPermission) {
      return res.status(403).json({ code: 403, message: "Không có quyền xóa nhà cung cấp!" });
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await supplierService.delete(req.params.id as string, updateData);

    res.status(200).json({ code: 200, message: "Xóa nhà cung cấp thành công!" });
  } catch (error) {
    console.error("Supplier delete error:", error);
    res.status(500).json({ code: 500, message: "Lỗi Server!" });
  }
};
