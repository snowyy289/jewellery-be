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
      res.json({ code: "error", message: "Không có quyền xem nhà cung cấp!" });
      return;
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

    res.json({ 
      code: "success", 
      suppliers,
      pagination: objectPagination,
      filterStatus: filterStatus
    });
  } catch (error) {
    console.error("Supplier index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /admin/suppliers/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("supplier-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem nhà cung cấp!" });
      return;
    }

    const supplier = await supplierService.findById(req.params.id as string);

    if (!supplier) {
      res.json({ code: "error", message: "Nhà cung cấp không tồn tại!" });
      return;
    }

    res.json({ code: "success", supplier });
  } catch (error) {
    console.error("Supplier detail error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/suppliers/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("supplier-create");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền tạo nhà cung cấp!" });
      return;
    }

    // Check if code already exists
    if (req.body.code) {
      const exists = await supplierService.findByCode(req.body.code);
      if (exists) {
        res.json({ code: "error", message: "Mã nhà cung cấp đã tồn tại!" });
        return;
      }
    }

    // Set audit fields
    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    await supplierService.create(req.body);

    res.json({ code: "success", message: "Tạo nhà cung cấp thành công!" });
  } catch (error) {
    console.error("Supplier create error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/suppliers/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("supplier-edit");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền sửa nhà cung cấp!" });
      return;
    }

    // Check if code already exists (exclude current supplier)
    if (req.body.code) {
      const exists = await supplierService.findByCode(req.body.code, req.params.id as string);
      if (exists) {
        res.json({ code: "error", message: "Mã nhà cung cấp đã tồn tại!" });
        return;
      }
    }

    // Set updateBy field
    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await supplierService.update(req.params.id as string, req.body);

    res.json({ code: "success", message: "Cập nhật nhà cung cấp thành công!" });
  } catch (error) {
    console.error("Supplier edit error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/suppliers/delete/:id
export const supplierDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("supplier-delete");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xóa nhà cung cấp!" });
      return;
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date()
    };

    if (reqAuth.account) {
      updateData.deletedBy = reqAuth.account.id;
    }

    await supplierService.delete(req.params.id as string, updateData);

    res.json({ code: "success", message: "Xóa nhà cung cấp thành công!" });
  } catch (error) {
    console.error("Supplier delete error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
