import { Request, Response } from "express";
import Review from "../../models/review.model";
import Order from "../../models/order.model";
import Product from "../../models/product.model";

// [GET] /client/reviews/product/:productId
export const getReviewsForProduct = async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ code: 404, message: "Product not found" });
    }

    const reviews = await Review.find({ 
      product_id: productId,
      deleted: false 
    })
    .populate("user_id", "fullName avatar")
    .sort({ createdAt: -1 });

    res.status(200).json({ 
      code: 200, 
      message: "Get reviews successfully", 
      data: reviews 
    });
  } catch (error) {
    console.error("Get reviews error:", error);
    res.status(500).json({ code: 500, message: "Server error" });
  }
};

// [POST] /client/reviews/create
export const createReview = async (req: Request, res: Response) => {
  try {
    const reqAuth = req as any;
    if (!reqAuth.account) {
      return res.status(401).json({ code: 401, message: "Unauthorized" });
    }

    const { product_id, order_id, rating, comment } = req.body;

    if (!product_id || !order_id || !rating || !comment) {
      return res.status(400).json({ code: 400, message: "Missing required fields" });
    }

    // Check if user actually bought this product in this order
    const order = await Order.findOne({
      _id: order_id,
      user_id: reqAuth.account._id,
      status: "delivered"
    });

    if (!order) {
      return res.status(400).json({ code: 400, message: "Invalid order or order not delivered yet" });
    }

    // Check if product is in the order
    const productInOrder = order.items.find((item: any) => item.product_id.toString() === product_id);
    if (!productInOrder) {
      return res.status(400).json({ code: 400, message: "Product not found in this order" });
    }

    // Check if user already reviewed this product for this order
    const existingReview = await Review.findOne({
      product_id,
      order_id,
      user_id: reqAuth.account._id
    });

    if (existingReview) {
      return res.status(400).json({ code: 400, message: "You have already reviewed this product for this order" });
    }

    const newReview = new Review({
      product_id,
      user_id: reqAuth.account._id,
      order_id,
      rating,
      comment
    });

    await newReview.save();

    res.status(201).json({ code: 201, message: "Review created successfully", data: newReview });
  } catch (error) {
    console.error("Create review error:", error);
    res.status(500).json({ code: 500, message: "Server error" });
  }
};
