import { Request, Response } from "express";
import mongoose from "mongoose";
import { StockImportService } from "../../services/admin/stock-import.service";
import { paginationHelper } from "../../helpers/pagination.helper";

// [GET] /admin/stock-imports
export const index = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-import-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem phiếu nhập kho!" });
      return;
    }

    const countImports = await StockImportService.count(req.query);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 10,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countImports
    );

    const imports = await StockImportService.findAll(req.query, objectPagination);

    res.json({ 
      code: "success", 
      imports,
      pagination: objectPagination
    });
  } catch (error) {
    console.error("Stock import index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /admin/stock-imports/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-import-view");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xem phiếu nhập kho!" });
      return;
    }

    const stockImport = await StockImportService.findById(req.params.id as string);

    if (!stockImport) {
      res.json({ code: "error", message: "Phiếu nhập kho không tồn tại!" });
      return;
    }

    await stockImport.populate([
      { path: "supplier_id", select: "name code contact_person phone" },
      { path: "items.product_id", select: "title sku thumbnail" },
      { path: "createBy", select: "fullName" },
      { path: "updateBy", select: "fullName" },
      { path: "confirmedBy", select: "fullName" },
      { path: "cancelledBy", select: "fullName" }
    ]);

    res.json({ code: "success", stockImport });
  } catch (error) {
    console.error("Stock import detail error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/stock-imports/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-import-create");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền tạo phiếu nhập kho!" });
      return;
    }

    const validation = await StockImportService.validateItems(req.body.items);
    if (!validation.valid) {
      res.json({ code: "error", message: validation.message });
      return;
    }

    req.body.import_code = await StockImportService.generateImportCode();
    const totals = StockImportService.calculateTotals(req.body.items);
    req.body.total_quantity = totals.total_quantity;
    req.body.total_amount = totals.total_amount;

    if (reqAuth.account) {
      req.body.createBy = reqAuth.account.id;
      req.body.updateBy = reqAuth.account.id;
    }

    req.body.status = 'draft';

    await StockImportService.create(req.body);

    res.json({ 
      code: "success", 
      message: "Tạo phiếu nhập kho thành công!",
      import_code: req.body.import_code
    });
  } catch (error: any) {
    console.error("Stock import create error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/stock-imports/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-import-edit");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền sửa phiếu nhập kho!" });
      return;
    }

    const stockImport = await StockImportService.findById(req.params.id as string);
    if (!stockImport) {
      res.json({ code: "error", message: "Phiếu nhập kho không tồn tại!" });
      return;
    }

    if (stockImport.status !== 'draft') {
      res.json({ code: "error", message: "Chỉ có thể sửa phiếu ở trạng thái nháp!" });
      return;
    }

    if (req.body.items) {
      const validation = await StockImportService.validateItems(req.body.items);
      if (!validation.valid) {
        res.json({ code: "error", message: validation.message });
        return;
      }

      const totals = StockImportService.calculateTotals(req.body.items);
      req.body.total_quantity = totals.total_quantity;
      req.body.total_amount = totals.total_amount;
    }

    if (reqAuth.account) {
      req.body.updateBy = reqAuth.account.id;
    }

    await StockImportService.update(req.params.id as string, req.body);

    res.json({ code: "success", message: "Cập nhật phiếu nhập kho thành công!" });
  } catch (error: any) {
    console.error("Stock import edit error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/stock-imports/confirm/:id
export const confirm = async (req: Request, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-import-confirm");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xác nhận phiếu nhập kho!" });
      await session.abortTransaction();
      return;
    }

    const stockImport = await StockImportService.findById(req.params.id as string);
    if (!stockImport) {
      res.json({ code: "error", message: "Phiếu nhập kho không tồn tại!" });
      await session.abortTransaction();
      return;
    }

    if (stockImport.status !== 'draft') {
      res.json({ code: "error", message: "Chỉ có thể xác nhận phiếu ở trạng thái nháp!" });
      await session.abortTransaction();
      return;
    }

    await StockImportService.updateProductStock(stockImport.items, session);

    const updateData: any = {
      status: 'confirmed',
      confirmedBy: reqAuth.account?.id,
      confirmedAt: new Date(),
      updateBy: reqAuth.account?.id
    };

    await StockImportService.update(req.params.id as string, updateData, session);

    await session.commitTransaction();

    res.json({ code: "success", message: "Xác nhận phiếu nhập kho thành công!" });
  } catch (error) {
    await session.abortTransaction();
    console.error("Stock import confirm error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  } finally {
    session.endSession();
  }
};

// [POST] /admin/stock-imports/cancel/:id
export const cancel = async (req: Request, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-import-cancel");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền hủy phiếu nhập kho!" });
      await session.abortTransaction();
      return;
    }

    const stockImport = await StockImportService.findById(req.params.id as string);
    if (!stockImport) {
      res.json({ code: "error", message: "Phiếu nhập kho không tồn tại!" });
      await session.abortTransaction();
      return;
    }

    if (stockImport.status === 'cancelled') {
      res.json({ code: "error", message: "Phiếu đã bị hủy trước đó!" });
      await session.abortTransaction();
      return;
    }

    if (stockImport.status === 'confirmed') {
      await StockImportService.rollbackProductStock(stockImport.items, session);
    }

    const updateData: any = {
      status: 'cancelled',
      cancelledBy: reqAuth.account?.id,
      cancelledAt: new Date(),
      updateBy: reqAuth.account?.id
    };

    await StockImportService.update(req.params.id as string, updateData, session);

    await session.commitTransaction();

    const message = stockImport.status === 'confirmed' 
      ? "Hủy phiếu nhập kho và hoàn lại tồn kho thành công!"
      : "Hủy phiếu nhập kho thành công!";

    res.json({ code: "success", message });
  } catch (error) {
    await session.abortTransaction();
    console.error("Stock import cancel error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  } finally {
    session.endSession();
  }
};

// [DELETE] /admin/stock-imports/delete/:id
export const stockImportDelete = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-import-delete");
    if (reqAuth.permissions && !hasPermission) {
      res.json({ code: "error", message: "Không có quyền xóa phiếu nhập kho!" });
      return;
    }

    const stockImport = await StockImportService.findById(req.params.id as string);
    if (!stockImport) {
      res.json({ code: "error", message: "Phiếu nhập kho không tồn tại!" });
      return;
    }

    if (stockImport.status === 'confirmed') {
      res.json({ code: "error", message: "Không thể xóa phiếu nhập đã xác nhận! Vui lòng hủy phiếu trước khi xóa." });
      return;
    }

    const updateData: any = {
      deleted: true,
      deletedAt: new Date(),
      deletedBy: reqAuth.account?.id
    };

    await StockImportService.update(req.params.id as string, updateData);

    res.json({ code: "success", message: "Xóa phiếu nhập kho thành công!" });
  } catch (error) {
    console.error("Stock import delete error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
