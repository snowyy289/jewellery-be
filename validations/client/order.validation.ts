import Joi from "joi";

export const orderValidation = {
  createOrder: Joi.object({
    shipping_address: Joi.object({
      full_name: Joi.string().required().messages({
        'string.empty': 'Full name is required',
        'any.required': 'Full name is required'
      }),
      phone: Joi.string().required().pattern(/^[0-9]{10,11}$/).messages({
        'string.empty': 'Phone number is required',
        'string.pattern.base': 'Phone number must be 10-11 digits',
        'any.required': 'Phone number is required'
      }),
      email: Joi.string().email().optional().allow('').messages({
        'string.email': 'Invalid email format'
      }),
      address_line: Joi.string().required().messages({
        'string.empty': 'Address is required',
        'any.required': 'Address is required'
      }),
      ward: Joi.string().optional().allow(''),
      district: Joi.string().optional().allow(''),
      province: Joi.string().required().messages({
        'string.empty': 'Province is required',
        'any.required': 'Province is required'
      }),
      postal_code: Joi.string().optional().allow('')
    }).required(),
    payment_method: Joi.string().valid('cod', 'vnpay', 'momo', 'zalopay').required().messages({
      'any.only': 'Invalid payment method',
      'any.required': 'Payment method is required'
    }),
    customer_note: Joi.string().optional().max(500).messages({
      'string.max': 'Note must not exceed 500 characters'
    })
  }),

  cancelOrder: Joi.object({
    reason: Joi.string().optional().allow('').max(500).messages({
      'string.max': 'Reason must not exceed 500 characters'
    })
  }),

  returnOrder: Joi.object({
    reason: Joi.string().required().max(500).messages({
      'string.empty': 'Return reason is required',
      'any.required': 'Return reason is required',
      'string.max': 'Reason must not exceed 500 characters'
    })
  })
};
