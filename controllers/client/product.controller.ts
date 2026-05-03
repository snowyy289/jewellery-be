import { Request, Response } from "express";
import Product from "../../models/product.model";
import { searchHelper } from "../../helpers/search.helper";
import { paginationHelper } from "../../helpers/pagination.helper";
import { ProductService } from "../../services/product.service";

// [GET] /client/products
export const index = async (req: Request, res: Response) => {
  try {
    // Build filter query (only active products)
    let find = ProductService.buildFilterQuery(req.query);
    find.status = 'active';
    find.deleted = false;

    // Search
    const searchObject = searchHelper(req.query);
    if (searchObject.regex) {
      find.title = searchObject.regex;
    }

    // Pagination
    const countProducts = await Product.countDocuments(find);
    let objectPagination = paginationHelper(
      {
        currentPage: 1,
        limitItems: 12,
        skip: 0,
        totalPage: 0
      },
      req.query,
      countProducts
    );

    // Build sort query
    const sortQuery = ProductService.buildSortQuery(
      req.query.sortKey as string,
      req.query.sortValue as string
    );

    const products = await Product.find(find)
      .populate("category_id", "title slug")
      .sort(sortQuery)
      .limit(objectPagination.limitItems)
      .skip(objectPagination.skip);

    // Format products with calculated fields
    const formattedProducts = products.map(product => 
      ProductService.formatProductResponse(product)
    );

    res.json({ 
      code: "success", 
      products: formattedProducts,
      pagination: objectPagination
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/products/:id
export const detail = async (req: Request, res: Response) => {
  try {
    const product = await Product.findOne({ 
      _id: req.params.id, 
      deleted: false 
    }).populate("category_id", "title slug");

    if (!product) {
      res.json({ code: "error", message: "Sản phẩm không tồn tại!" });
      return;
    }

    if (product.status !== 'active') {
      res.json({ code: "error", message: "Sản phẩm không khả dụng!" });
      return;
    }

    const formattedProduct = ProductService.formatProductResponse(product);

    res.json({ code: "success", product: formattedProduct });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/products/slug/:slug
export const detailBySlug = async (req: Request, res: Response) => {
  try {
    const product = await Product.findOne({ 
      slug: req.params.slug, 
      deleted: false 
    }).populate("category_id", "title slug");

    if (!product) {
      res.json({ code: "error", message: "Sản phẩm không tồn tại!" });
      return;
    }

    if (product.status !== 'active') {
      res.json({ code: "error", message: "Sản phẩm không khả dụng!" });
      return;
    }

    const formattedProduct = ProductService.formatProductResponse(product);

    res.json({ code: "success", product: formattedProduct });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};

// [GET] /client/products/featured
export const featured = async (req: Request, res: Response) => {
  try {
    const products = await Product.find({ 
      featured: true,
      status: 'active',
      deleted: false 
    })
      .populate("category_id", "title slug")
      .sort({ position: 'asc' })
      .limit(8);

    // Format products with calculated fields
    const formattedProducts = products.map(product => 
      ProductService.formatProductResponse(product)
    );

    res.json({ 
      code: "success", 
      products: formattedProducts
    });
  } catch (error) {
    res.json({ code: "error", message: "Lỗi Server!" });
  }
};
