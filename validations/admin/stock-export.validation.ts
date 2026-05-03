import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const stockExportCreatePost = (req: Request, res: Response, next: NextFunction) => {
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
    export_price: Joi.number().min(0).required()
      .messages({
        'number.base': 'Giá xuất phải là số',
        'number.min': 'Giá xuất không được âm',
        'any.required': 'Giá xuất là bắt buộc'
      }),
    total: Joi.number().min(0).required()
      .messages({
        'number.base': 'Tổng tiền phải là số',
        'number.min': 'Tổng tiền không được âm',
        'any.required': 'Tổng tiền là bắt buộc'
      })
  });

  const schema = Joi.object({
    export_type: Joi.string().valid('order', 'return', 'damaged', 'other').required()
      .messages({
        'string.empty': 'Loại xuất kho không được để trống',
        'any.required': 'Loại xuất kho là bắt buộc',
        'any.only': 'Loại xuất kho không hợp lệ'
      }),
    order_id: Joi.string().allow('', null)
      .messages({
        'string.base': 'ID đơn hàng không hợp lệ'
      }),
    export_date: Joi.date().required()
      .messages({
        'date.base': 'Ngày xuất không hợp lệ',
        'any.required': 'Ngày xuất là bắt buộc'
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

export const stockExportEditPatch = (req: Request, res: Response, next: NextFunction) => {
  const itemSchema = Joi.object({
    product_id: Joi.string().required(),
    quantity: Joi.number().integer().min(1).required(),
    export_price: Joi.number().min(0).required(),
    total: Joi.number().min(0).required()
  });

  const schema = Joi.object({
    export_type: Joi.string().valid('order', 'return', 'damaged', 'other'),
    order_id: Joi.string().allow('', null),
    export_date: Joi.date(),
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
