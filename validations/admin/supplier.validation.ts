import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const supplierCreatePost = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    name: Joi.string().min(3).max(200).required()
      .messages({
        'string.empty': 'Tên nhà cung cấp không được để trống',
        'string.min': 'Tên phải có ít nhất 3 ký tự',
        'string.max': 'Tên không được vượt quá 200 ký tự',
        'any.required': 'Tên nhà cung cấp là bắt buộc'
      }),
    code: Joi.string().min(2).max(50).required()
      .messages({
        'string.empty': 'Mã nhà cung cấp không được để trống',
        'string.min': 'Mã phải có ít nhất 2 ký tự',
        'string.max': 'Mã không được vượt quá 50 ký tự',
        'any.required': 'Mã nhà cung cấp là bắt buộc'
      }),
    contact_person: Joi.string().max(100).allow('')
      .messages({
        'string.max': 'Tên người liên hệ không được vượt quá 100 ký tự'
      }),
    phone: Joi.string().pattern(/^[0-9]{10,11}$/).allow('')
      .messages({
        'string.pattern.base': 'Số điện thoại phải có 10-11 chữ số'
      }),
    email: Joi.string().email().allow('')
      .messages({
        'string.email': 'Email không hợp lệ'
      }),
    address: Joi.string().max(500).allow('')
      .messages({
        'string.max': 'Địa chỉ không được vượt quá 500 ký tự'
      }),
    tax_code: Joi.string().pattern(/^[0-9]{10,13}$/).allow('')
      .messages({
        'string.pattern.base': 'Mã số thuế phải có 10-13 chữ số'
      }),
    status: Joi.string().valid('active', 'inactive').required()
      .messages({
        'any.only': 'Trạng thái phải là "active" hoặc "inactive"',
        'any.required': 'Trạng thái là bắt buộc'
      }),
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

export const supplierEditPatch = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    name: Joi.string().min(3).max(200)
      .messages({
        'string.min': 'Tên phải có ít nhất 3 ký tự',
        'string.max': 'Tên không được vượt quá 200 ký tự'
      }),
    code: Joi.string().min(2).max(50)
      .messages({
        'string.min': 'Mã phải có ít nhất 2 ký tự',
        'string.max': 'Mã không được vượt quá 50 ký tự'
      }),
    contact_person: Joi.string().max(100).allow('')
      .messages({
        'string.max': 'Tên người liên hệ không được vượt quá 100 ký tự'
      }),
    phone: Joi.string().pattern(/^[0-9]{10,11}$/).allow('')
      .messages({
        'string.pattern.base': 'Số điện thoại phải có 10-11 chữ số'
      }),
    email: Joi.string().email().allow('')
      .messages({
        'string.email': 'Email không hợp lệ'
      }),
    address: Joi.string().max(500).allow('')
      .messages({
        'string.max': 'Địa chỉ không được vượt quá 500 ký tự'
      }),
    tax_code: Joi.string().pattern(/^[0-9]{10,13}$/).allow('')
      .messages({
        'string.pattern.base': 'Mã số thuế phải có 10-13 chữ số'
      }),
    status: Joi.string().valid('active', 'inactive')
      .messages({
        'any.only': 'Trạng thái phải là "active" hoặc "inactive"'
      }),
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
