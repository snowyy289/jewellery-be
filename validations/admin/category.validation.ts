import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const categoryCreatePost = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    title: Joi.string()
      .required()
      .messages({
        "string.empty": "Tiêu đề danh mục không được để trống",
      }),
    parent_id: Joi.string().allow("", null),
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

export const categoryEditPatch = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    title: Joi.string()
      .messages({
        "string.empty": "Tiêu đề danh mục không được để trống",
      }),
    parent_id: Joi.string().allow("", null),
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
