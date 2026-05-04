import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const brandCreatePost = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    title: Joi.string()
      .required()
      .messages({
        "string.empty": "Tên thương hiệu không được để trống",
        "any.required": "Tên thương hiệu là bắt buộc",
      }),
    description: Joi.string().allow(""),
    thumbnail: Joi.string().allow(""),
    slug: Joi.string().allow(""),
    status: Joi.string().valid("active", "inactive"),
    position: Joi.number()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.json({ code: "error", message: error.details[0].message });
    return;
  }
  next();
};

export const brandEditPatch = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    title: Joi.string()
      .messages({
        "string.empty": "Tên thương hiệu không được để trống",
      }),
    description: Joi.string().allow(""),
    thumbnail: Joi.string().allow(""),
    slug: Joi.string().allow(""),
    status: Joi.string().valid("active", "inactive"),
    position: Joi.number()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    res.json({ code: "error", message: error.details[0].message });
    return;
  }
  next();
};
