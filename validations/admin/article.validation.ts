import { Request, Response, NextFunction } from "express";

export const articleCreatePost = (req: Request, res: Response, next: NextFunction) => {
  if (!req.body.title) {
    res.json({ code: "error", message: "Vui lòng nhập tiêu đề!" });
    return;
  }

  if (!req.body.content) {
    res.json({ code: "error", message: "Vui lòng nhập nội dung!" });
    return;
  }

  next();
};

export const articleEditPatch = (req: Request, res: Response, next: NextFunction) => {
  if (req.body.title !== undefined && !req.body.title) {
    res.json({ code: "error", message: "Vui lòng nhập tiêu đề!" });
    return;
  }

  if (req.body.content !== undefined && !req.body.content) {
    res.json({ code: "error", message: "Vui lòng nhập nội dung!" });
    return;
  }

  next();
};
