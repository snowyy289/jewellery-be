import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const roleCreatePost = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    name: Joi.string()
      .required()
      .messages({
        "string.empty": "Tên nhóm quyền không được để trống",
      }),
    description: Joi.string().allow(""),
    permissions: Joi.array().items(Joi.string())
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

export const roleEditPatch = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    name: Joi.string()
      .messages({
        "string.empty": "Tên nhóm quyền không được để trống",
      }),
    description: Joi.string().allow(""),
    permissions: Joi.array().items(Joi.string())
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
