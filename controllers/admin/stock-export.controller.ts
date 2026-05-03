import { Request, Response } from "express";
import StockExport from "../../models/stock-export.model";
import { stockExportService } from "../../services/stock-export.service";
import mongoose from "mongoose";

// [GET] /api/admin/stock-exports
export const index = async (req: Request, res: Response) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            export_type,
            keyword,
            sortKey = "createdAt",
            sortValue = "desc"
        } = req.query;

        const find: any = { deleted: false };

        // Filter by status
        if (status) {
            find.status = status;
        }

        // Filter by export_type
        if (export_type) {
            find.export_type = export_type;
        }

        // Search by export_code
        if (keyword) {
            find.export_code = new RegExp(keyword as string, "i");
        }

        // Pagination
        const skip = (Number(page) - 1) * Number(limit);
        const sort: any = { [sortKey as string]: sortValue === "desc" ? -1 : 1 };

        const [stockExports, total] = await Promise.all([
            StockExport.find(find)
                // .populate("order_id", "order_code") // TODO: Uncomment when Order model is created
                .populate("createBy", "fullName email")
                .sort(sort)
                .limit(Number(limit))
                .skip(skip)
                .lean(),
            StockExport.countDocuments(find)
        ]);

        res.json({
            code: "success",
            message: "Lấy danh sách phiếu xuất kho thành công!",
            stockExports,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                totalPages: Math.ceil(total / Number(limit))
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            code: "error",
            message: "Lỗi khi lấy danh sách phiếu xuất kho!"
        });
    }
};

// [GET] /api/admin/stock-exports/detail/:id
export const detail = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const stockExport = await StockExport.findOne({
            _id: id,
            deleted: false
        })
            // .populate("order_id", "order_code") // TODO: Uncomment when Order model is created
            .populate("items.product_id", "title sku thumbnail price")
            .populate("createBy", "fullName email")
            .populate("updateBy", "fullName email")
            .lean();

        if (!stockExport) {
            return res.status(404).json({
                code: "error",
                message: "Không tìm thấy phiếu xuất kho!"
            });
        }

        res.json({
            code: "success",
            message: "Lấy chi tiết phiếu xuất kho thành công!",
            stockExport
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            code: "error",
            message: "Lỗi khi lấy chi tiết phiếu xuất kho!"
        });
    }
};

// [POST] /api/admin/stock-exports/create
export const createPost = async (req: Request, res: Response) => {
    try {
        const reqAuth = req as any;
        const { export_type, order_id, export_date, items, notes } = req.body;

        // Validate items (basic validation only, no stock check for draft)
        stockExportService.validateItems(items);

        // Calculate totals
        const { total_quantity, total_amount } = stockExportService.calculateTotals(items);

        // Generate export code
        const export_code = await stockExportService.generateExportCode();

        // Create stock export
        const stockExport = new StockExport({
            export_code,
            export_type,
            order_id: order_id || null,
            export_date: export_date || new Date(),
            status: 'draft',
            items,
            total_quantity,
            total_amount,
            notes,
            createBy: reqAuth.account?.id,
            updateBy: reqAuth.account?.id
        });

        await stockExport.save();

        res.status(201).json({
            code: "success",
            message: "Tạo phiếu xuất kho thành công!",
            export_code,
            stockExport
        });
    } catch (error: any) {
        console.error(error);
        res.status(500).json({
            code: "error",
            message: error.message || "Lỗi khi tạo phiếu xuất kho!"
        });
    }
};

// [PATCH] /api/admin/stock-exports/edit/:id
export const editPatch = async (req: Request, res: Response) => {
    try {
        const reqAuth = req as any;
        const { id } = req.params;
        const { export_type, order_id, export_date, items, notes } = req.body;

        const stockExport = await StockExport.findOne({
            _id: id,
            deleted: false
        });

        if (!stockExport) {
            return res.status(404).json({
                code: "error",
                message: "Không tìm thấy phiếu xuất kho!"
            });
        }

        // Only allow edit when status is draft
        if (stockExport.status !== 'draft') {
            return res.status(400).json({
                code: "error",
                message: "Chỉ có thể chỉnh sửa phiếu xuất ở trạng thái Nháp!"
            });
        }

        // Validate items if provided
        if (items) {
            stockExportService.validateItems(items);
            
            // Recalculate totals
            const { total_quantity, total_amount } = stockExportService.calculateTotals(items);
            stockExport.items = items;
            stockExport.total_quantity = total_quantity;
            stockExport.total_amount = total_amount;
        }

        // Update other fields
        if (export_type) stockExport.export_type = export_type;
        if (order_id !== undefined) stockExport.order_id = order_id || null;
        if (export_date) stockExport.export_date = export_date;
        if (notes !== undefined) stockExport.notes = notes;
        stockExport.updateBy = reqAuth.account?.id;

        await stockExport.save();

        res.json({
            code: "success",
            message: "Cập nhật phiếu xuất kho thành công!",
            stockExport
        });
    } catch (error: any) {
        console.error(error);
        res.status(500).json({
            code: "error",
            message: error.message || "Lỗi khi cập nhật phiếu xuất kho!"
        });
    }
};

// [POST] /api/admin/stock-exports/confirm/:id
export const confirm = async (req: Request, res: Response) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const reqAuth = req as any;
        const { id } = req.params;

        const stockExport = await StockExport.findOne({
            _id: id,
            deleted: false
        }).session(session);

        if (!stockExport) {
            await session.abortTransaction();
            return res.status(404).json({
                code: "error",
                message: "Không tìm thấy phiếu xuất kho!"
            });
        }

        // Only allow confirm when status is draft
        if (stockExport.status !== 'draft') {
            await session.abortTransaction();
            return res.status(400).json({
                code: "error",
                message: "Chỉ có thể xác nhận phiếu xuất ở trạng thái Nháp!"
            });
        }

        // Validate items and check stock availability before confirming
        try {
            await stockExportService.validateItemsWithStock(stockExport.items);
        } catch (validationError: any) {
            await session.abortTransaction();
            return res.status(400).json({
                code: "error",
                message: validationError.message
            });
        }

        // Update product stock (subtract) - this will throw error if stock becomes negative
        await stockExportService.updateProductStock(stockExport.items, session);

        // Update status and audit fields
        stockExport.status = 'confirmed';
        stockExport.confirmedBy = reqAuth.account?.id;
        stockExport.confirmedAt = new Date();
        stockExport.updateBy = reqAuth.account?.id;
        await stockExport.save({ session });

        await session.commitTransaction();

        res.json({
            code: "success",
            message: "Xác nhận phiếu xuất kho thành công!"
        });
    } catch (error: any) {
        await session.abortTransaction();
        console.error(error);
        res.status(500).json({
            code: "error",
            message: error.message || "Lỗi khi xác nhận phiếu xuất kho!"
        });
    } finally {
        session.endSession();
    }
};

// [POST] /api/admin/stock-exports/cancel/:id
export const cancel = async (req: Request, res: Response) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const reqAuth = req as any;
        const { id } = req.params;

        const stockExport = await StockExport.findOne({
            _id: id,
            deleted: false
        }).session(session);

        if (!stockExport) {
            await session.abortTransaction();
            return res.status(404).json({
                code: "error",
                message: "Không tìm thấy phiếu xuất kho!"
            });
        }

        // Check if already cancelled
        if (stockExport.status === 'cancelled') {
            await session.abortTransaction();
            return res.status(400).json({
                code: "error",
                message: "Phiếu đã bị hủy trước đó!"
            });
        }

        // Only rollback stock if confirmed (draft hasn't updated stock yet)
        const wasConfirmed = stockExport.status === 'confirmed';
        if (wasConfirmed) {
            await stockExportService.rollbackProductStock(stockExport.items, session);
        }
        // If draft, just change status (no rollback needed)

        // Update status and audit fields
        stockExport.status = 'cancelled';
        stockExport.cancelledBy = reqAuth.account?.id;
        stockExport.cancelledAt = new Date();
        stockExport.updateBy = reqAuth.account?.id;
        await stockExport.save({ session });

        await session.commitTransaction();

        const message = wasConfirmed 
            ? "Hủy phiếu xuất kho và hoàn lại tồn kho thành công!"
            : "Hủy phiếu xuất kho thành công!";

        res.json({
            code: "success",
            message
        });
    } catch (error: any) {
        await session.abortTransaction();
        console.error(error);
        res.status(500).json({
            code: "error",
            message: error.message || "Lỗi khi hủy phiếu xuất kho!"
        });
    } finally {
        session.endSession();
    }
};

// [DELETE] /api/admin/stock-exports/delete/:id
export const stockExportDelete = async (req: Request, res: Response) => {
    try {
        const reqAuth = req as any;
        const { id } = req.params;

        const stockExport = await StockExport.findOne({
            _id: id,
            deleted: false
        });

        if (!stockExport) {
            return res.status(404).json({
                code: "error",
                message: "Không tìm thấy phiếu xuất kho!"
            });
        }

        // Only allow delete when status is draft or cancelled
        if (stockExport.status === 'confirmed') {
            return res.status(400).json({
                code: "error",
                message: "Không thể xóa phiếu xuất đã xác nhận! Vui lòng hủy phiếu trước khi xóa."
            });
        }

        // Soft delete
        stockExport.deleted = true;
        stockExport.deletedBy = reqAuth.account?.id;
        stockExport.deletedAt = new Date();
        await stockExport.save();

        res.json({
            code: "success",
            message: "Xóa phiếu xuất kho thành công!"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            code: "error",
            message: "Lỗi khi xóa phiếu xuất kho!"
        });
    }
};
