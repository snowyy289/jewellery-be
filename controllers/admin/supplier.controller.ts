import { Request, Response } from "express";
import Supplier from "../../models/supplier.model";
import { filterStatusHelper } from "../../helpers/filterStatus.helper";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /admin/suppliers
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("supplier-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem nhà cung cấp!" });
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
      find.$or = [
        { name: searchObject.regex },
        { code: searchObject.regex },
        { contact_person: searchObject.regex },
        { phone: searchObject.regex }
      ];
    }

    // Pagination
    const countSuppliers = await Supplier.countDocuments(find);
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

    const suppliers = await Supplier.find(find)
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName")
      .sort({ createdAt: -1 })
      .limit(objectPagination.limitItems)
      .skip(objectPagination.skip);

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

    const supplier = await Supplier.findOne({ _id: req.params.id, deleted: false })
      .populate("createBy", "fullName")
      .populate("updateBy", "fullName");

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

    console.log("Supplier create body:", req.body);

    // Check if code already exists
    const existSupplier = await Supplier.findOne({ code: req.body.code, deleted: false });
    if (existSupplier) {
      res.json({ code: "error", message: "Mã nhà cung cấp đã tồn tại!" });
      return;
    }

    // Set audit fields
    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    const supplier = new Supplier(req.body);
    await supplier.save();

    res.json({ code: "success", message: "Tạo nhà cung cấp thành công!" });
  } catch (error: any) {
    console.error("Supplier create error:", error);
    if (error && error.code === 11000) {
      res.json({ code: "error", message: "Mã nhà cung cấp đã tồn tại!" });
    } else {
      res.json({ code: "error", message: "Lỗi Server!" });
    }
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
      const existSupplier = await Supplier.findOne({ 
        code: req.body.code, 
        deleted: false,
        _id: { $ne: req.params.id }
      });
      if (existSupplier) {
        res.json({ code: "error", message: "Mã nhà cung cấp đã tồn tại!" });
        return;
      }
    }

    // Set updateBy field
    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await Supplier.updateOne({ _id: req.params.id, deleted: false }, req.body);

    res.json({ code: "success", message: "Cập nhật nhà cung cấp thành công!" });
  } catch (error: any) {
    console.error("Supplier edit error:", error);
    if (error.code === 11000) {
      res.json({ code: "error", message: "Mã nhà cung cấp đã tồn tại!" });
    } else {
      res.json({ code: "error", message: "Lỗi Server!" });
    }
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

    await Supplier.updateOne({ _id: req.params.id }, updateData);

    res.json({ code: "success", message: "Xóa nhà cung cấp thành công!" });
  } catch (error) {
    console.error("Supplier delete error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
