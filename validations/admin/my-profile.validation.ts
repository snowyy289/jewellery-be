import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const updateProfile = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    fullName: Joi.string()
      .min(5)
      .max(50)
      .messages({
        "string.min": "Họ tên phải có ít nhất 5 ký tự",
        "string.max": "Họ tên không được quá 50 ký tự"
      }),
    email: Joi.string()
      .email()
      .messages({
        "string.email": "Email không đúng định dạng"
      }),
    phone: Joi.string()
      .allow("")
      .pattern(/^[0-9]{10,11}$/)
      .messages({
        "string.pattern.base": "Số điện thoại không hợp lệ (10-11 số)"
      }),
    avatar: Joi.any()
  }).unknown(true);

  const { error } = schema.validate(req.body);
  if (error) {
    res.json({
      code: "error",
      message: error.details[0].message
    });
    return;
  }
  next();
};

export const changePassword = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    oldPassword: Joi.string()
      .required()
      .messages({
        "any.required": "Vui lòng nhập mật khẩu cũ"
      }),
    newPassword: Joi.string()
      .min(6)
      .required()
      .messages({
        "string.min": "Mật khẩu mới phải có ít nhất 6 ký tự",
        "any.required": "Vui lòng nhập mật khẩu mới"
      })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.json({
      code: "error",
      message: error.details[0].message
    });
    return;
  }
  next();
};
