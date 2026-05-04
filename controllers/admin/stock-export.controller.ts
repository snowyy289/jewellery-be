import { Request, Response } from "express";
import { stockExportService } from "../../services/admin/stock-export.service";
import mongoose from "mongoose";

// [GET] /admin/stock-exports
export const index = async (req: Request, res: Response) => {
    try {
        const {
            page = 1,
            limit = 10,
        } = req.query;

        const count = await stockExportService.count(req.query);
        const objectPagination = {
            currentPage: Number(page),
            limitItems: Number(limit),
            skip: (Number(page) - 1) * Number(limit),
            totalPage: Math.ceil(count / Number(limit))
        };

        const stockExports = await stockExportService.findAll(req.query, objectPagination);

        res.json({
            code: "success",
            message: "Lấy danh sách phiếu xuất kho thành công!",
            stockExports,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: count,
                totalPages: objectPagination.totalPage
            }
        });
    } catch (error) {
        console.error("Stock export index error:", error);
        res.json({ code: "error", message: "Lỗi Server!" });
    }
};

// [GET] /admin/stock-exports/detail/:id
export const detail = async (req: Request, res: Response) => {
    try {
        const stockExport = await stockExportService.findById(req.params.id as string);

        if (!stockExport) {
            res.json({ code: "error", message: "Phiếu xuất kho không tồn tại!" });
            return;
        }

        res.json({
            code: "success",
            message: "Lấy chi tiết phiếu xuất kho thành công!",
            stockExport
        });
    } catch (error) {
        console.error("Stock export detail error:", error);
        res.json({ code: "error", message: "Lỗi Server!" });
    }
};

// [POST] /admin/stock-exports/create
export const createPost = async (req: Request, res: Response) => {
    try {
        const reqAuth = req as any;
        const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-export-create");
        
        if (reqAuth.permissions && !hasPermission) {
            res.json({ code: "error", message: "Không có quyền tạo phiếu xuất kho!" });
            return;
        }

        // Validate items using service (throws error if invalid)
        try {
            stockExportService.validateItems(req.body.items);
        } catch (validationError: any) {
            res.json({ code: "error", message: validationError.message });
            return;
        }

        req.body.export_code = await stockExportService.generateExportCode();
        const totals = stockExportService.calculateTotals(req.body.items);
        req.body.total_quantity = totals.total_quantity;
        req.body.total_amount = totals.total_amount;

        if (reqAuth.account) {
            req.body.createBy = reqAuth.account.id;
            req.body.updateBy = reqAuth.account.id;
        }

        req.body.status = 'draft';

        await stockExportService.create(req.body);

        res.json({
            code: "success",
            message: "Tạo phiếu xuất kho thành công!",
            export_code: req.body.export_code
        });
    } catch (error: any) {
        console.error("Stock export create error:", error);
        res.json({ code: "error", message: "Lỗi Server!" });
    }
};

// [PATCH] /admin/stock-exports/edit/:id
export const editPatch = async (req: Request, res: Response) => {
    try {
        const reqAuth = req as any;
        const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-export-edit");
        
        if (reqAuth.permissions && !hasPermission) {
            res.json({ code: "error", message: "Không có quyền sửa phiếu xuất kho!" });
            return;
        }

        const stockExport = await stockExportService.findByIdRaw(req.params.id as string);
        if (!stockExport) {
            res.json({ code: "error", message: "Phiếu xuất kho không tồn tại!" });
            return;
        }

        if (stockExport.status !== 'draft') {
            res.json({ code: "error", message: "Chỉ có thể sửa phiếu ở trạng thái nháp!" });
            return;
        }

        if (req.body.items) {
            try {
                stockExportService.validateItems(req.body.items);
            } catch (validationError: any) {
                res.json({ code: "error", message: validationError.message });
                return;
            }

            const totals = stockExportService.calculateTotals(req.body.items);
            req.body.total_quantity = totals.total_quantity;
            req.body.total_amount = totals.total_amount;
        }

        if (reqAuth.account) {
            req.body.updateBy = reqAuth.account.id;
        }

        await stockExportService.update(req.params.id as string, req.body);

        res.json({ code: "success", message: "Cập nhật phiếu xuất kho thành công!" });
    } catch (error: any) {
        console.error("Stock export edit error:", error);
        res.json({ code: "error", message: "Lỗi Server!" });
    }
};

// [POST] /admin/stock-exports/confirm/:id
export const confirm = async (req: Request, res: Response) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const reqAuth = req as any;
        const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-export-confirm");
        
        if (reqAuth.permissions && !hasPermission) {
            res.json({ code: "error", message: "Không có quyền xác nhận phiếu xuất kho!" });
            await session.abortTransaction();
            return;
        }

        const stockExport = await stockExportService.findByIdRaw(req.params.id as string);
        if (!stockExport) {
            res.json({ code: "error", message: "Phiếu xuất kho không tồn tại!" });
            await session.abortTransaction();
            return;
        }

        if (stockExport.status !== 'draft') {
            res.json({ code: "error", message: "Chỉ có thể xác nhận phiếu ở trạng thái nháp!" });
            await session.abortTransaction();
            return;
        }

        // Validate stock availability before confirming
        try {
            await stockExportService.validateItemsWithStock(stockExport.items);
        } catch (validationError: any) {
            res.json({ code: "error", message: validationError.message });
            await session.abortTransaction();
            return;
        }

        await stockExportService.updateProductStock(stockExport.items, session);

        const updateData: any = {
            status: 'confirmed',
            confirmedBy: reqAuth.account?.id,
            confirmedAt: new Date(),
            updateBy: reqAuth.account?.id
        };

        await stockExportService.update(req.params.id as string, updateData, session);

        await session.commitTransaction();

        res.json({ code: "success", message: "Xác nhận phiếu xuất kho thành công!" });
    } catch (error) {
        await session.abortTransaction();
        console.error("Stock export confirm error:", error);
        res.json({ code: "error", message: "Lỗi Server!" });
    } finally {
        session.endSession();
    }
};

// [POST] /admin/stock-exports/cancel/:id
export const cancel = async (req: Request, res: Response) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const reqAuth = req as any;
        const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-export-cancel");
        
        if (reqAuth.permissions && !hasPermission) {
            res.json({ code: "error", message: "Không có quyền hủy phiếu xuất kho!" });
            await session.abortTransaction();
            return;
        }

        const stockExport = await stockExportService.findByIdRaw(req.params.id as string);
        if (!stockExport) {
            res.json({ code: "error", message: "Phiếu xuất kho không tồn tại!" });
            await session.abortTransaction();
            return;
        }

        if (stockExport.status === 'cancelled') {
            res.json({ code: "error", message: "Phiếu đã bị hủy trước đó!" });
            await session.abortTransaction();
            return;
        }

        if (stockExport.status === 'confirmed') {
            await stockExportService.rollbackProductStock(stockExport.items, session);
        }

        const updateData: any = {
            status: 'cancelled',
            cancelledBy: reqAuth.account?.id,
            cancelledAt: new Date(),
            updateBy: reqAuth.account?.id
        };

        await stockExportService.update(req.params.id as string, updateData, session);

        await session.commitTransaction();

        const message = stockExport.status === 'confirmed'
            ? "Hủy phiếu xuất kho và hoàn lại tồn kho thành công!"
            : "Hủy phiếu xuất kho thành công!";

        res.json({ code: "success", message });
    } catch (error) {
        await session.abortTransaction();
        console.error("Stock export cancel error:", error);
        res.json({ code: "error", message: "Lỗi Server!" });
    } finally {
        session.endSession();
    }
};

// [DELETE] /admin/stock-exports/delete/:id
export const stockExportDelete = async (req: Request, res: Response) => {
    try {
        const reqAuth = req as any;
        const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-export-delete");
        
        if (reqAuth.permissions && !hasPermission) {
            res.json({ code: "error", message: "Không có quyền xóa phiếu xuất kho!" });
            return;
        }

        const stockExport = await stockExportService.findByIdRaw(req.params.id as string);
        if (!stockExport) {
            res.json({ code: "error", message: "Phiếu xuất kho không tồn tại!" });
            return;
        }

        if (stockExport.status === 'confirmed') {
            res.json({ code: "error", message: "Không thể xóa phiếu xuất đã xác nhận! Vui lòng hủy phiếu trước khi xóa." });
            return;
        }

        const updateData: any = {
            deleted: true,
            deletedAt: new Date()
        };

        if (reqAuth.account) {
            updateData.deletedBy = reqAuth.account.id;
        }

        await stockExportService.update(req.params.id as string, updateData);

        res.json({
            code: "success",
            message: "Xóa phiếu xuất kho thành công!"
        });
    } catch (error) {
        console.error("Stock export delete error:", error);
        res.json({ code: "error", message: "Lỗi Server!" });
    }
};
