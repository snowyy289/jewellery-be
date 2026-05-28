import { Request, Response, NextFunction } from "express";

export const createPost = (req: Request, res: Response, next: NextFunction) => {
  if (!req.body.code) {
    return res.json({ code: "error", message: "Vui lòng nhập mã giảm giá!" });
  }

  // Code should be alphanumeric
  const codeRegex = /^[a-zA-Z0-9]+$/;
  if (!codeRegex.test(req.body.code)) {
      return res.json({ code: "error", message: "Mã giảm giá chỉ được chứa chữ cái và số, không chứa khoảng trắng hay ký tự đặc biệt!" });
  }

  if (!req.body.discount_type || !["percent", "fixed"].includes(req.body.discount_type)) {
    return res.json({ code: "error", message: "Loại giảm giá không hợp lệ!" });
  }

  if (!req.body.discount_value || req.body.discount_value < 0) {
    return res.json({ code: "error", message: "Giá trị giảm giá không hợp lệ!" });
  }

  if (req.body.discount_type === 'percent' && req.body.discount_value > 100) {
    return res.json({ code: "error", message: "Giá trị giảm giá phần trăm không được vượt quá 100%!" });
  }

  if (!req.body.start_date) {
      return res.json({ code: "error", message: "Vui lòng chọn ngày bắt đầu!" });
  }

  if (!req.body.end_date) {
      return res.json({ code: "error", message: "Vui lòng chọn ngày kết thúc!" });
  }

  const startDate = new Date(req.body.start_date);
  const endDate = new Date(req.body.end_date);

  if (startDate >= endDate) {
      return res.json({ code: "error", message: "Ngày kết thúc phải lớn hơn ngày bắt đầu!" });
  }

  next();
};

export const editPatch = (req: Request, res: Response, next: NextFunction) => {
    if (!req.body.code) {
      return res.json({ code: "error", message: "Vui lòng nhập mã giảm giá!" });
    }
  
    // Code should be alphanumeric
    const codeRegex = /^[a-zA-Z0-9]+$/;
    if (!codeRegex.test(req.body.code)) {
        return res.json({ code: "error", message: "Mã giảm giá chỉ được chứa chữ cái và số, không chứa khoảng trắng hay ký tự đặc biệt!" });
    }
  
    if (!req.body.discount_type || !["percent", "fixed"].includes(req.body.discount_type)) {
      return res.json({ code: "error", message: "Loại giảm giá không hợp lệ!" });
    }
  
    if (!req.body.discount_value || req.body.discount_value < 0) {
      return res.json({ code: "error", message: "Giá trị giảm giá không hợp lệ!" });
    }
  
    if (req.body.discount_type === 'percent' && req.body.discount_value > 100) {
      return res.json({ code: "error", message: "Giá trị giảm giá phần trăm không được vượt quá 100%!" });
    }
  
    if (!req.body.start_date) {
        return res.json({ code: "error", message: "Vui lòng chọn ngày bắt đầu!" });
    }
  
    if (!req.body.end_date) {
        return res.json({ code: "error", message: "Vui lòng chọn ngày kết thúc!" });
    }
  
    const startDate = new Date(req.body.start_date);
    const endDate = new Date(req.body.end_date);
  
    if (startDate >= endDate) {
        return res.json({ code: "error", message: "Ngày kết thúc phải lớn hơn ngày bắt đầu!" });
    }
  
    next();
};
