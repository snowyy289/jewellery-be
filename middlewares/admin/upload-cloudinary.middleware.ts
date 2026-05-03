import { Request, Response, NextFunction } from "express";

export const upload = (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log("Upload middleware - Files received:", {
      file: !!req.file,
      files: req.files ? Object.keys(req.files) : [],
      body: Object.keys(req.body)
    });

    // Handle single file upload
    if (req.file) {
      req.body[req.file.fieldname] = req.file.path;
    }

    // Handle multiple files upload (for products with thumbnail + images)
    if (req.files) {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      for (const fieldname in files) {
        const fileArray = files[fieldname];
        
        if (fileArray.length === 1) {
          // Single file in this field (e.g., thumbnail)
          req.body[fieldname] = fileArray[0].path;
        } else {
          // Multiple files in this field (e.g., images)
          req.body[fieldname] = fileArray.map(file => file.path);
        }
      }
    }

    // Clean up: If any field in req.body is still an object (like an empty File object from the frontend),
    // we remove it so Joi validation (which expects a string) doesn't fail.
    for (const key in req.body) {
      if (req.body[key] && typeof req.body[key] === 'object' && !Array.isArray(req.body[key])) {
        delete req.body[key];
      }
      // Clean up empty strings for ObjectId fields
      if (req.body[key] === "" && (key.endsWith('_id') || key === 'category')) {
        delete req.body[key];
      }
    }

    // Convert checkbox 'on' to boolean true for featured field
    if (req.body.featured === 'on') {
      req.body.featured = true;
    }

    // Parse tags from JSON string to array
    if (req.body.tags && typeof req.body.tags === 'string') {
      try {
        req.body.tags = JSON.parse(req.body.tags);
      } catch (error) {
        // If parsing fails, keep as is or set to empty array
        req.body.tags = [];
      }
    }

    console.log("Upload middleware - Body after processing:", {
      title: req.body.title,
      thumbnail: req.body.thumbnail,
      images: req.body.images
    });

    next();
  } catch (error) {
    console.error("Upload middleware error:", error);
    res.json({ code: "error", message: "Lỗi xử lý upload!" });
  }
};
