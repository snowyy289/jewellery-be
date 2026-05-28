import { Request, Response, NextFunction } from "express";

export const categoryCreatePost = (req: Request, res: Response, next: NextFunction) => {
  if (!req.body.title) {
    return res.status(400).json({ code: 400, message: "Tiêu đề không được để trống!" });
  }

  if (req.body.title.length < 3) {
    return res.status(400).json({ code: 400, message: "Tiêu đề phải dài tối thiểu 3 ký tự!" });
  }

  next();
};

export const categoryEditPatch = (req: Request, res: Response, next: NextFunction) => {
  if (req.body.title && req.body.title.length < 3) {
    return res.status(400).json({ code: 400, message: "Tiêu đề phải dài tối thiểu 3 ký tự!" });
  }

  next();
};
