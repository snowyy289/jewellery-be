import Joi from "joi";

export const cartValidation = {
  addToCart: Joi.object({
    product_id: Joi.string().required().messages({
      'string.empty': 'Product ID is required',
      'any.required': 'Product ID is required'
    }),
    quantity: Joi.number().integer().min(1).required().messages({
      'number.base': 'Quantity must be a number',
      'number.min': 'Quantity must be at least 1',
      'any.required': 'Quantity is required'
    })
  }),

  updateCart: Joi.object({
    quantity: Joi.number().integer().min(0).required().messages({
      'number.base': 'Quantity must be a number',
      'number.min': 'Quantity must be at least 0',
      'any.required': 'Quantity is required'
    })
  }),

  mergeCart: Joi.object({
    guest_session_id: Joi.string().required().messages({
      'string.empty': 'Guest session ID is required',
      'any.required': 'Guest session ID is required'
    })
  })
};
