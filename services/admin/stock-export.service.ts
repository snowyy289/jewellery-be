import StockExport from "../../models/stock-export.model";
import Product from "../../models/product.model";

export const stockExportService = {
    /**
     * Find all stock exports with filters, sorting, and pagination
     */
    findAll: async (query: any, pagination: any) => {
        const find = stockExportService.buildFilterQuery(query);
        const sort = stockExportService.buildSortQuery(query.sortKey, query.sortValue);
        
        return await StockExport.find(find)
            .populate("createBy", "fullName email")
            .sort(sort)
            .limit(pagination.limitItems)
            .skip(pagination.skip)
            .lean();
    },

    /**
     * Count stock exports with filters
     */
    count: async (query: any) => {
        const find = stockExportService.buildFilterQuery(query);
        return await StockExport.countDocuments(find);
    },

    /**
     * Find stock export by ID
     */
    findById: async (id: string, session?: any) => {
        const query = StockExport.findOne({ _id: id, deleted: false });
        if (session) query.session(session);
        
        return await query
            .populate("items.product_id", "title sku thumbnail price")
            .populate("createBy", "fullName email")
            .populate("updateBy", "fullName email")
            .lean();
    },

    /**
     * Find stock export by ID (no lean, for updates)
     */
    findByIdRaw: async (id: string, session?: any) => {
        const query = StockExport.findOne({ _id: id, deleted: false });
        if (session) query.session(session);
        return await query;
    },

    /**
     * Create stock export
     */
    create: async (data: any) => {
        const stockExport = new StockExport(data);
        return await stockExport.save();
    },

    /**
     * Update stock export
     */
    update: async (id: string, data: any, session?: any) => {
        const options: any = {};
        if (session) options.session = session;
        return await StockExport.updateOne({ _id: id, deleted: false }, data, options);
    },

    /**
     * Build filter query for Admin
     */
    buildFilterQuery: (query: any) => {
        const find: any = { deleted: false };

        if (query.status) {
            find.status = query.status;
        }

        if (query.export_type) {
            find.export_type = query.export_type;
        }

        if (query.keyword) {
            find.export_code = new RegExp(query.keyword as string, "i");
        }

        return find;
    },

    /**
     * Build sort query for Admin
     */
    buildSortQuery: (sortKey: string = "createdAt", sortValue: string = "desc"): any => {
        return { [sortKey]: sortValue === "desc" ? -1 : 1 };
    },

    /**
     * Generate export code: PX-YYYYMMDD-XXX
     */
    generateExportCode: async (): Promise<string> => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const datePrefix = `PX-${year}${month}${day}`;

        const lastExport = await StockExport.findOne({
            export_code: new RegExp(`^${datePrefix}`),
            deleted: false
        }).sort({ export_code: -1 });

        if (lastExport) {
            const lastNumber = parseInt(lastExport.export_code.split('-')[2]);
            const newNumber = String(lastNumber + 1).padStart(3, '0');
            return `${datePrefix}-${newNumber}`;
        }

        return `${datePrefix}-001`;
    },

    /**
     * Calculate totals
     */
    calculateTotals: (items: any[]) => {
        const total_quantity = items.reduce((sum, item) => sum + item.quantity, 0);
        const total_amount = items.reduce((sum, item) => sum + item.total, 0);
        return { total_quantity, total_amount };
    },

    /**
     * Update product stock (subtract)
     */
    updateProductStock: async (items: any[], session: any) => {
        for (const item of items) {
            const product = await Product.findById(item.product_id).session(session);
            if (!product) {
                throw new Error(`Sản phẩm không tồn tại: ${item.product_id}`);
            }

            if (product.stock < item.quantity) {
                throw new Error(`Không đủ tồn kho cho sản phẩm "${product.title}". Tồn kho hiện tại: ${product.stock}, yêu cầu: ${item.quantity}`);
            }
        }

        for (const item of items) {
            const product = await Product.findById(item.product_id).session(session);
            if (product) {
                product.stock -= item.quantity;
                await product.save({ session });
            }
        }
    },

    /**
     * Rollback product stock (add back)
     */
    rollbackProductStock: async (items: any[], session: any) => {
        for (const item of items) {
            const product = await Product.findById(item.product_id).session(session);
            if (product) {
                product.stock += item.quantity;
                await product.save({ session });
            }
        }
    },

    /**
     * Validate items
     */
    validateItems: (items: any[]) => {
        if (!items || items.length === 0) {
            throw new Error("Phải có ít nhất 1 sản phẩm trong phiếu xuất!");
        }

        const productIds = items.map(item => item.product_id.toString());
        const uniqueProductIds = new Set(productIds);
        
        if (productIds.length !== uniqueProductIds.size) {
            throw new Error("Không được chọn trùng sản phẩm trong phiếu xuất!");
        }

        for (const item of items) {
            if (!item.product_id) throw new Error("Thiếu thông tin sản phẩm!");
            if (!item.quantity || item.quantity <= 0) throw new Error("Số lượng phải lớn hơn 0!");
            if (item.export_price === undefined || item.export_price < 0) throw new Error("Giá xuất không hợp lệ!");
        }
    },

    /**
     * Validate items with stock check (async version)
     */
    validateItemsWithStock: async (items: any[]) => {
        // First do basic validation
        stockExportService.validateItems(items);

        // Then check stock availability
        for (const item of items) {
            const product = await Product.findOne({ _id: item.product_id, deleted: false });
            if (!product) {
                throw new Error(`Sản phẩm không tồn tại!`);
            }
            if (product.stock < item.quantity) {
                throw new Error(`Không đủ tồn kho cho sản phẩm "${product.title}". Tồn kho hiện tại: ${product.stock}, yêu cầu: ${item.quantity}`);
            }
        }
    }
};
