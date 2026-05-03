import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const userCreatePost = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    fullName: Joi.string()
      .required()
      .messages({ "string.empty": "Họ và tên không được để trống" }),
    email: Joi.string()
      .email()
      .required()
      .messages({
        "string.empty": "Email không được để trống",
        "string.email": "Email không đúng định dạng",
      }),
    phone: Joi.string().allow(""),
    password: Joi.string()
      .min(6)
      .required()
      .messages({
        "string.empty": "Mật khẩu không được để trống",
        "string.min": "Mật khẩu phải có ít nhất 6 ký tự",
      }),
    avatar: Joi.string().allow(""),
    status: Joi.string().valid("active", "inactive"),
    role_id: Joi.string().allow(""),
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.json({ code: "error", message: error.details[0].message });
    return;
  }
  next();
};

export const userEditPatch = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    fullName: Joi.string().messages({
      "string.empty": "Họ và tên không được để trống",
    }),
    email: Joi.string().email().messages({
      "string.email": "Email không đúng định dạng",
    }),
    phone: Joi.string().allow(""),
    password: Joi.string().min(6).allow("").messages({
      "string.min": "Mật khẩu phải có ít nhất 6 ký tự",
    }),
    avatar: Joi.string().allow(""),
    status: Joi.string().valid("active", "inactive"),
    role_id: Joi.string().allow(""),
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.json({ code: "error", message: error.details[0].message });
    return;
  }
  next();
};
