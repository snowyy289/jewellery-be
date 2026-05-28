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
          // If the field expects an array (like 'images'), keep it as an array
          if (fieldname === 'images') {
            req.body[fieldname] = [fileArray[0].path];
          } else {
            req.body[fieldname] = fileArray[0].path;
          }
        } else {
          // Multiple files in this field (e.g., images)
          req.body[fieldname] = fileArray.map(file => file.path);
        }
      }
    }

    for (const key in req.body) {
      if (req.body[key] && typeof req.body[key] === 'object' && !Array.isArray(req.body[key])) {
        delete req.body[key];
      }
      
      // Handle empty strings which cause CastErrors in Mongoose
      if (req.body[key] === "") {
        if (
          key.endsWith('_id') || 
          key === 'category' ||
          key.endsWith('_date') ||
          key.endsWith('_at') ||
          ['position', 'order', 'price', 'stock', 'discountPercentage'].includes(key)
        ) {
          req.body[key] = null;
        }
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

    // Parse existingImages and merge with new images
    if (req.body.existingImages && typeof req.body.existingImages === 'string') {
      try {
        const existingImages = JSON.parse(req.body.existingImages);
        req.body.images = [...existingImages, ...(req.body.images || [])];
        delete req.body.existingImages;
      } catch (error) {
        delete req.body.existingImages;
      }
    } else if (req.body.existingImages === undefined && !req.body.images) {
        // If no existing images and no new images are sent, it might mean the user deleted all images.
        // We should explicitly set images to empty array so mongoose updates it, 
        // but only if it was actually included in the form (like a hidden field indicating clear).
        // Since frontend only skips appending it, we can't reliably know if it's an edit without images or a partial update.
        // For our case, if existingImages wasn't sent, we can assume it's empty if they didn't send images either.
        // Actually, the safest is to let the controller handle it, but we can set images = [] if we want to clear them.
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
