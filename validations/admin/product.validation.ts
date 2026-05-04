import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const productCreatePost = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    title: Joi.string().min(3).max(200).required()
      .messages({
        'string.empty': 'Tiêu đề sản phẩm không được để trống',
        'string.min': 'Tiêu đề phải có ít nhất 3 ký tự',
        'string.max': 'Tiêu đề không được vượt quá 200 ký tự',
        'any.required': 'Tiêu đề sản phẩm là bắt buộc'
      }),
    description: Joi.string().max(5000).allow('')
      .messages({
        'string.max': 'Mô tả không được vượt quá 5000 ký tự'
      }),
    price: Joi.number().positive().required()
      .messages({
        'number.base': 'Giá phải là số',
        'number.positive': 'Giá phải lớn hơn 0',
        'any.required': 'Giá sản phẩm là bắt buộc'
      }),
    discountPercentage: Joi.number().min(0).max(100).default(0)
      .messages({
        'number.base': 'Phần trăm giảm giá phải là số',
        'number.min': 'Phần trăm giảm giá không được âm',
        'number.max': 'Phần trăm giảm giá không được vượt quá 100'
      }),
    stock: Joi.number().integer().min(0).default(0)
      .messages({
        'number.base': 'Số lượng tồn kho phải là số',
        'number.integer': 'Số lượng tồn kho phải là số nguyên',
        'number.min': 'Số lượng tồn kho không được âm'
      }),
    sku: Joi.string().min(3).max(50).required()
      .messages({
        'string.empty': 'Mã SKU không được để trống',
        'string.min': 'Mã SKU phải có ít nhất 3 ký tự',
        'string.max': 'Mã SKU không được vượt quá 50 ký tự',
        'any.required': 'Mã SKU là bắt buộc'
      }),
    category_id: Joi.string().required()
      .messages({
        'string.empty': 'Danh mục không được để trống',
        'any.required': 'Danh mục là bắt buộc'
      }),
    brand_id: Joi.string().required()
      .messages({
        'string.empty': 'Thương hiệu không được để trống',
        'any.required': 'Thương hiệu là bắt buộc'
      }),
    thumbnail: Joi.string().allow(''),
    images: Joi.array().items(Joi.string()),
    featured: Joi.boolean().default(false),
    status: Joi.string().valid('active', 'inactive').required()
      .messages({
        'any.only': 'Trạng thái phải là "active" hoặc "inactive"',
        'any.required': 'Trạng thái là bắt buộc'
      }),
    position: Joi.number().integer().positive()
      .messages({
        'number.base': 'Vị trí phải là số',
        'number.integer': 'Vị trí phải là số nguyên',
        'number.positive': 'Vị trí phải lớn hơn 0'
      }),
    tags: Joi.array().items(Joi.string())
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.json({ code: 'error', message: error.details[0].message });
    return;
  }
  next();
};

export const productEditPatch = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    title: Joi.string().min(3).max(200)
      .messages({
        'string.min': 'Tiêu đề phải có ít nhất 3 ký tự',
        'string.max': 'Tiêu đề không được vượt quá 200 ký tự'
      }),
    description: Joi.string().max(5000).allow('')
      .messages({
        'string.max': 'Mô tả không được vượt quá 5000 ký tự'
      }),
    price: Joi.number().positive()
      .messages({
        'number.base': 'Giá phải là số',
        'number.positive': 'Giá phải lớn hơn 0'
      }),
    discountPercentage: Joi.number().min(0).max(100)
      .messages({
        'number.base': 'Phần trăm giảm giá phải là số',
        'number.min': 'Phần trăm giảm giá không được âm',
        'number.max': 'Phần trăm giảm giá không được vượt quá 100'
      }),
    stock: Joi.number().integer().min(0)
      .messages({
        'number.base': 'Số lượng tồn kho phải là số',
        'number.integer': 'Số lượng tồn kho phải là số nguyên',
        'number.min': 'Số lượng tồn kho không được âm'
      }),
    sku: Joi.string().min(3).max(50)
      .messages({
        'string.min': 'Mã SKU phải có ít nhất 3 ký tự',
        'string.max': 'Mã SKU không được vượt quá 50 ký tự'
      }),
    category_id: Joi.string(),
    brand_id: Joi.string(),
    thumbnail: Joi.string().allow(''),
    images: Joi.array().items(Joi.string()),
    featured: Joi.boolean(),
    status: Joi.string().valid('active', 'inactive')
      .messages({
        'any.only': 'Trạng thái phải là "active" hoặc "inactive"'
      }),
    position: Joi.number().integer().positive()
      .messages({
        'number.base': 'Vị trí phải là số',
        'number.integer': 'Vị trí phải là số nguyên',
        'number.positive': 'Vị trí phải lớn hơn 0'
      }),
    tags: Joi.array().items(Joi.string())
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.json({ code: 'error', message: error.details[0].message });
    return;
  }
  next();
};
