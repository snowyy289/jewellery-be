import StockExport from "../models/stock-export.model";
import Product from "../models/product.model";

// Generate export code: PX-YYYYMMDD-XXX
const generateExportCode = async (): Promise<string> => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const datePrefix = `PX-${year}${month}${day}`;

    // Find last export code of today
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
};

// Calculate totals
const calculateTotals = (items: any[]) => {
    const total_quantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const total_amount = items.reduce((sum, item) => sum + item.total, 0);
    return { total_quantity, total_amount };
};

// Update product stock (subtract)
const updateProductStock = async (items: any[], session: any) => {
    // First, validate all products have enough stock
    for (const item of items) {
        const product = await Product.findById(item.product_id).session(session);
        if (!product) {
            throw new Error(`Sản phẩm không tồn tại: ${item.product_id}`);
        }

        // Check stock availability
        if (product.stock < item.quantity) {
            throw new Error(`Không đủ tồn kho cho sản phẩm "${product.title}". Tồn kho hiện tại: ${product.stock}, yêu cầu: ${item.quantity}`);
        }
    }

    // If all validations pass, update stock
    for (const item of items) {
        const product = await Product.findById(item.product_id).session(session);
        if (product) {
            product.stock -= item.quantity;
            
            // Ensure stock doesn't go negative (double check)
            if (product.stock < 0) {
                throw new Error(`Lỗi: Tồn kho sản phẩm "${product.title}" bị âm sau khi xuất!`);
            }
            
            await product.save({ session });
        }
    }
};

// Rollback product stock (add back)
const rollbackProductStock = async (items: any[], session: any) => {
    for (const item of items) {
        const product = await Product.findById(item.product_id).session(session);
        if (!product) {
            throw new Error(`Sản phẩm không tồn tại: ${item.product_id}`);
        }

        // Add back stock
        product.stock += item.quantity;
        await product.save({ session });
    }
};

// Validate items (no duplicate products and basic checks)
const validateItems = (items: any[]) => {
    if (!items || items.length === 0) {
        throw new Error("Phải có ít nhất 1 sản phẩm trong phiếu xuất!");
    }

    // Check for duplicate products
    const productIds = items.map(item => item.product_id.toString());
    const uniqueProductIds = new Set(productIds);
    
    if (productIds.length !== uniqueProductIds.size) {
        throw new Error("Không được chọn trùng sản phẩm trong phiếu xuất!");
    }

    // Validate each item
    for (const item of items) {
        if (!item.product_id) {
            throw new Error("Thiếu thông tin sản phẩm!");
        }
        if (!item.quantity || item.quantity <= 0) {
            throw new Error("Số lượng phải lớn hơn 0!");
        }
        if (item.export_price === undefined || item.export_price < 0) {
            throw new Error("Giá xuất không hợp lệ!");
        }
        if (item.total === undefined || item.total < 0) {
            throw new Error("Tổng tiền không hợp lệ!");
        }
    }
};

// Validate items with stock check (async version)
const validateItemsWithStock = async (items: any[]) => {
    // First do basic validation
    validateItems(items);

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
};

export const stockExportService = {
    generateExportCode,
    calculateTotals,
    updateProductStock,
    rollbackProductStock,
    validateItems,
    validateItemsWithStock
};
