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

        res.status(200).json({
            code: 200,
            message: "Lấy danh sách phiếu xuất kho thành công!",
            data: stockExports,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: count,
                totalPages: objectPagination.totalPage
            }
        });
    } catch (error) {
        console.error("Stock export index error:", error);
        res.status(500).json({ code: 500, message: "Lỗi Server!" });
    }
};

// [GET] /admin/stock-exports/detail/:id
export const detail = async (req: Request, res: Response) => {
    try {
        const stockExport = await stockExportService.findById(req.params.id as string);

        if (!stockExport) {
            return res.status(404).json({ code: 404, message: "Phiếu xuất kho không tồn tại!" });
        }

        res.status(200).json({
            code: 200,
            message: "Lấy chi tiết phiếu xuất kho thành công!",
            data: stockExport
        });
    } catch (error) {
        console.error("Stock export detail error:", error);
        res.status(500).json({ code: 500, message: "Lỗi Server!" });
    }
};

// [POST] /admin/stock-exports/create
export const createPost = async (req: Request, res: Response) => {
    try {
        const reqAuth = req as any;
        const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-export-create");
        
        if (reqAuth.permissions && !hasPermission) {
            return res.status(403).json({ code: 403, message: "Không có quyền tạo phiếu xuất kho!" });
        }

        // Validate items using service (throws error if invalid)
        try {
            stockExportService.validateItems(req.body.items);
        } catch (validationError: any) {
            return res.status(400).json({ code: 400, message: validationError.message });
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

        res.status(201).json({
            code: 201,
            message: "Tạo phiếu xuất kho thành công!",
            export_code: req.body.export_code
        });
    } catch (error: any) {
        console.error("Stock export create error:", error);
        res.status(500).json({ code: 500, message: "Lỗi Server!" });
    }
};

// [PATCH] /admin/stock-exports/edit/:id
export const editPatch = async (req: Request, res: Response) => {
    try {
        const reqAuth = req as any;
        const hasPermission = reqAuth.permissions?.includes("*") || reqAuth.permissions?.includes("stock-export-edit");
        
        if (reqAuth.permissions && !hasPermission) {
            return res.status(403).json({ code: 403, message: "Không có quyền sửa phiếu xuất kho!" });
        }

        const stockExport = await stockExportService.findByIdRaw(req.params.id as string);
        if (!stockExport) {
            return res.status(404).json({ code: 404, message: "Phiếu xuất kho không tồn tại!" });
        }

        if (stockExport.status !== 'draft') {
            return res.status(400).json({ code: 400, message: "Chỉ có thể sửa phiếu ở trạng thái nháp!" });
        }

        if (req.body.items) {
            try {
                stockExportService.validateItems(req.body.items);
            } catch (validationError: any) {
                return res.status(400).json({ code: 400, message: validationError.message });
            }

            const totals = stockExportService.calculateTotals(req.body.items);
            req.body.total_quantity = totals.total_quantity;
            req.body.total_amount = totals.total_amount;
        }

        if (reqAuth.account) {
            req.body.updateBy = reqAuth.account.id;
        }

        await stockExportService.update(req.params.id as string, req.body);

        res.status(200).json({ code: 200, message: "Cập nhật phiếu xuất kho thành công!" });
    } catch (error: any) {
        console.error("Stock export edit error:", error);
        res.status(500).json({ code: 500, message: "Lỗi Server!" });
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
            await session.abortTransaction();
            return res.status(403).json({ code: 403, message: "Không có quyền xác nhận phiếu xuất kho!" });
        }

        const stockExport = await stockExportService.findByIdRaw(req.params.id as string);
        if (!stockExport) {
            await session.abortTransaction();
            return res.status(404).json({ code: 404, message: "Phiếu xuất kho không tồn tại!" });
        }

        if (stockExport.status !== 'draft') {
            await session.abortTransaction();
            return res.status(400).json({ code: 400, message: "Chỉ có thể xác nhận phiếu ở trạng thái nháp!" });
        }

        // Validate stock availability before confirming
        try {
            await stockExportService.validateItemsWithStock(stockExport.items);
        } catch (validationError: any) {
            await session.abortTransaction();
            return res.status(400).json({ code: 400, message: validationError.message });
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

        res.status(200).json({ code: 200, message: "Xác nhận phiếu xuất kho thành công!" });
    } catch (error) {
        await session.abortTransaction();
        console.error("Stock export confirm error:", error);
        res.status(500).json({ code: 500, message: "Lỗi Server!" });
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
            await session.abortTransaction();
            return res.status(403).json({ code: 403, message: "Không có quyền hủy phiếu xuất kho!" });
        }

        const stockExport = await stockExportService.findByIdRaw(req.params.id as string);
        if (!stockExport) {
            await session.abortTransaction();
            return res.status(404).json({ code: 404, message: "Phiếu xuất kho không tồn tại!" });
        }

        if (stockExport.status === 'cancelled') {
            await session.abortTransaction();
            return res.status(400).json({ code: 400, message: "Phiếu đã bị hủy trước đó!" });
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

        res.status(200).json({ code: 200, message });
    } catch (error) {
        await session.abortTransaction();
        console.error("Stock export cancel error:", error);
        res.status(500).json({ code: 500, message: "Lỗi Server!" });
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
            return res.status(403).json({ code: 403, message: "Không có quyền xóa phiếu xuất kho!" });
        }

        const stockExport = await stockExportService.findByIdRaw(req.params.id as string);
        if (!stockExport) {
            return res.status(404).json({ code: 404, message: "Phiếu xuất kho không tồn tại!" });
        }

        if (stockExport.status === 'confirmed') {
            return res.status(400).json({ code: 400, message: "Không thể xóa phiếu xuất đã xác nhận! Vui lòng hủy phiếu trước khi xóa." });
        }

        const updateData: any = {
            deleted: true,
            deletedAt: new Date()
        };

        if (reqAuth.account) {
            updateData.deletedBy = reqAuth.account.id;
        }

        await stockExportService.update(req.params.id as string, updateData);

        res.status(200).json({
            code: 200,
            message: "Xóa phiếu xuất kho thành công!"
        });
    } catch (error) {
        console.error("Stock export delete error:", error);
        res.status(500).json({ code: 500, message: "Lỗi Server!" });
    }
};
