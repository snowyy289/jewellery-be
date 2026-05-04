import { Request, Response } from "express";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { ProductService } from "../../services/client/product.service";

// [GET] /client/products
export const index = async (req: Request, res: Response) => {
  try {
    const reqAny = req as any;
    // Search
    const searchObject = searchHelper(reqAny.query);
    if (searchObject.regex) {
      reqAny.query.title = searchObject.regex;
    }

    // Pagination
    const countProducts = await ProductService.count(reqAny.query);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 12,
        skip: 0,
        totalPage: 0
      },
      reqAny.query,
      countProducts
    );

    const products = await ProductService.findAll(reqAny.query, objectPagination);

    res.json({ 
      code: "success", 
      products,
      pagination: objectPagination
    });
  } catch (error) {
    console.error("Client product index error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/products/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const product = await ProductService.findById(id);

    if (!product) {
      res.json({ code: "error", message: "Sản phẩm không tồn tại!" });
      return;
    }

    res.json({ code: "success", product });
  } catch (error) {
    console.error("Client product detail error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/products/slug/:slug
export const detailBySlug = async (req: Request, res: Response) => {
  try {
    const slug = req.params.slug as string;
    const product = await ProductService.findBySlug(slug);

    if (!product) {
      res.json({ code: "error", message: "Sản phẩm không tồn tại!" });
      return;
    }

    res.json({ code: "success", product });
  } catch (error) {
    console.error("Client product slug detail error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/products/featured
export const featured = async (req: Request, res: Response) => {
  try {
    const products = await ProductService.findFeatured(8);

    res.json({ 
      code: "success", 
      products
    });
  } catch (error) {
    console.error("Client product featured error:", error);
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
