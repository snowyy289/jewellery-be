import { Request, Response, NextFunction } from "express";

export const bannerCreatePost = (req: Request, res: Response, next: NextFunction) => {
  if (!req.body.title) {
    res.json({ code: "error", message: "Vui lòng nhập tiêu đề!" });
    return;
  }

  if (!req.body.image) {
    res.json({ code: "error", message: "Vui lòng chọn ảnh banner!" });
    return;
  }

  next();
};

export const bannerEditPatch = (req: Request, res: Response, next: NextFunction) => {
  if (req.body.title !== undefined && !req.body.title) {
    res.json({ code: "error", message: "Vui lòng nhập tiêu đề!" });
    return;
  }

  next();
};
