import { Request, Response, NextFunction } from "express";

export const collectionCreatePost = (req: Request, res: Response, next: NextFunction) => {
  if (!req.body.title) {
    return res.status(400).json({ code: 400, message: "Tiêu đề không được để trống!" });
  }
  

  next();
};

export const collectionEditPatch = (req: Request, res: Response, next: NextFunction) => {
  if (req.body.title === "") {
    return res.status(400).json({ code: 400, message: "Tiêu đề không được để trống!" });
  }


  next();
};
