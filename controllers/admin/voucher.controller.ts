import { Request, Response } from "express";
import { VoucherService } from "../../services/admin/voucher.service";

// [GET] /admin/vouchers
export const index = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const query = {
      keyword: req.query.keyword as string,
      status: req.query.status as string,
      discount_type: req.query.discount_type as string,
      sortKey: req.query.sortKey as string,
      sortValue: req.query.sortValue as string,
    };

    const pagination = { limitItems: limit, skip };

    const records = await VoucherService.findAll(query, pagination);
    const total = await VoucherService.count(query);

    res.json({
      code: "success",
      message: "Lấy danh sách mã giảm giá thành công",
      data: records,
      pagination: {
        currentPage: page,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
        limitItems: limit
      }
    });
  } catch (error) {
    console.error("Voucher Index Error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [POST] /admin/vouchers/create
export const createPost = async (req: Request, res: Response) => {
  try {
    const existVoucher = await VoucherService.findByCode(req.body.code);
    if (existVoucher) {
      return res.json({ code: "error", message: "Mã giảm giá đã tồn tại trong hệ thống!" });
    }

    const reqAuth = req as any;
    const data = { ...req.body };
    if (!data.applicable_category) {
      data.applicable_category = null;
    }
    const record = await VoucherService.create(data, reqAuth.account._id);
    
    res.json({
      code: "success",
      message: "Tạo mã giảm giá mới thành công!",
      data: record
    });
  } catch (error) {
    console.error("Voucher Create Error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /admin/vouchers/detail/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const record = await VoucherService.findById(id);

    if (!record) {
      return res.json({ code: "error", message: "Không tìm thấy mã giảm giá!" });
    }

    res.json({
      code: "success",
      message: "Lấy thông tin mã giảm giá thành công",
      data: record
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [PATCH] /admin/vouchers/edit/:id
export const editPatch = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    
    const existVoucher = await VoucherService.findByCode(req.body.code, id);
    if (existVoucher) {
      return res.json({ code: "error", message: "Mã giảm giá đã tồn tại trong hệ thống!" });
    }

    const reqAuth = req as any;
    const data = { ...req.body };
    if (!data.applicable_category) {
      data.applicable_category = null;
    }
    await VoucherService.update(id, data, reqAuth.account._id);
    
    res.json({
      code: "success",
      message: "Cập nhật mã giảm giá thành công!"
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [DELETE] /admin/vouchers/delete/:id
export const voucherDelete = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const reqAuth = req as any;
    
    await VoucherService.delete(id, reqAuth.account._id);
    
    res.json({
      code: "success",
      message: "Xóa mã giảm giá thành công!"
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
