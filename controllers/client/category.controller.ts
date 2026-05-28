import { Request, Response } from "express";
import { categoryService } from "../../services/admin/category.service";

// [GET] /categories
export const index = async (req: Request, res: Response) => {
  try {
    const query = { status: "active" };
    const pagination = { limitItems: 100, skip: 0 }; // Fetch up to 100 active categories for client
    
    const records = await categoryService.findAll(query, pagination);

    res.json({
      code: "success",
      message: "Lấy danh sách danh mục thành công",
      data: records
    });
  } catch (error) {
    console.error("Client Category Index Error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
