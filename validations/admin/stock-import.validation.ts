import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const stockImportCreatePost = (req: Request, res: Response, next: NextFunction) => {
  const itemSchema = Joi.object({
    product_id: Joi.string().required()
      .messages({
        'string.empty': 'Sản phẩm không được để trống',
        'any.required': 'Sản phẩm là bắt buộc'
      }),
    quantity: Joi.number().integer().min(1).required()
      .messages({
        'number.base': 'Số lượng phải là số',
        'number.integer': 'Số lượng phải là số nguyên',
        'number.min': 'Số lượng phải lớn hơn 0',
        'any.required': 'Số lượng là bắt buộc'
      }),
    import_price: Joi.number().min(0).required()
      .messages({
        'number.base': 'Giá nhập phải là số',
        'number.min': 'Giá nhập không được âm',
        'any.required': 'Giá nhập là bắt buộc'
      }),
    total: Joi.number().min(0).required()
      .messages({
        'number.base': 'Tổng tiền phải là số',
        'number.min': 'Tổng tiền không được âm',
        'any.required': 'Tổng tiền là bắt buộc'
      })
  });

  const schema = Joi.object({
    supplier_id: Joi.string().required()
      .messages({
        'string.empty': 'Nhà cung cấp không được để trống',
        'any.required': 'Nhà cung cấp là bắt buộc'
      }),
    import_date: Joi.date().required()
      .messages({
        'date.base': 'Ngày nhập không hợp lệ',
        'any.required': 'Ngày nhập là bắt buộc'
      }),
    items: Joi.array().items(itemSchema).min(1).required()
      .messages({
        'array.min': 'Phải có ít nhất 1 sản phẩm',
        'any.required': 'Danh sách sản phẩm là bắt buộc'
      }),
    total_quantity: Joi.number().min(0).required(),
    total_amount: Joi.number().min(0).required(),
    notes: Joi.string().max(1000).allow('')
      .messages({
        'string.max': 'Ghi chú không được vượt quá 1000 ký tự'
      })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.json({ code: 'error', message: error.details[0].message });
    return;
  }
  next();
};

export const stockImportEditPatch = (req: Request, res: Response, next: NextFunction) => {
  const itemSchema = Joi.object({
    product_id: Joi.string().required(),
    quantity: Joi.number().integer().min(1).required(),
    import_price: Joi.number().min(0).required(),
    total: Joi.number().min(0).required()
  });

  const schema = Joi.object({
    supplier_id: Joi.string(),
    import_date: Joi.date(),
    items: Joi.array().items(itemSchema).min(1),
    total_quantity: Joi.number().min(0),
    total_amount: Joi.number().min(0),
    notes: Joi.string().max(1000).allow('')
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.json({ code: 'error', message: error.details[0].message });
    return;
  }
  next();
};
