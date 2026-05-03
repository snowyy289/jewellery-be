import { Request, Response, NextFunction } from "express";
import * as Joi from "joi";

export const registerPost = (req: Request, res: Response, next: NextFunction) => {
    const schema = Joi.object({
        fullName: Joi.string()
            .required()
            .min(5)
            .max(50)
            .messages({
                "string.empty": "Vui lòng nhập họ tên",
                "string.min": "Họ tên phải có ít nhất 5 kĩ tự",
                "string.max": "Họ tên không thể vượt quá 50 ký tự"
            }),
        email: Joi.string()
            .required()
            .email()
            .messages({
                "string.empty": "Vui lòng nhập email",
                "string.email": "email không đúng định dạng"
            }),
        password: Joi.string()
            .required()
            .min(8)
            .custom((value: any, helpers: any) => {
                if (!/[A-Z]/.test(value)) {
                    return helpers.error('password.uppercase');
                }
                if (!/[a-z]/.test(value)) {
                    return helpers.error('password.lowercase');
                }
                if (!/\d/.test(value)) {
                    return helpers.error('password.number');
                }
                if (!/[@$!%*?&]/.test(value)) {
                    return helpers.error('password.special');
                }
                return value;
            })
            .messages({
                "string.empty": "Vui lòng nhập mật khẩu",
                "string.min": "Mật khẩu phải chứa ít nhất 8 ký tự!",
                "password.uppercase": "Mật khẩu phải chứa ít nhất một chữ cái in hoa!",
                "password.lowercase": "Mật khẩu phải chứa ít nhất một chữ cái thường!",
                "password.number": "Mật khẩu phải chứa ít nhất một chữ số!",
                "password.special": "Mật khẩu phải chứa ít nhất một ký tự đặc biệt!"
            }),
    });

    const { error } = schema.validate(req.body);
    if (error) {
        const errorMessage = error.details[0].message;
        res.json({
            code: "error",
            message: errorMessage
        });
        return;
    }
    next();
}

export const loginPost = (req: Request, res: Response, next: NextFunction) => {
    const schema = Joi.object({
        email: Joi.string()
            .required()
            .email()
            .messages({
                "string.empty": "Vui lòng nhập email",
                "string.email": "email không đúng định dạng"
            }),
        password: Joi.string()
            .required()
            .min(8)
            .custom((value: any, helpers: any) => {
                if (!/[A-Z]/.test(value)) {
                    return helpers.error('password.uppercase');
                }
                if (!/[a-z]/.test(value)) {
                    return helpers.error('password.lowercase');
                }
                if (!/\d/.test(value)) {
                    return helpers.error('password.number');
                }
                if (!/[@$!%*?&]/.test(value)) {
                    return helpers.error('password.special');
                }
                return value;
            })
            .messages({
                "string.empty": "Vui lòng nhập mật khẩu",
                "string.min": "Mật khẩu phải chứa ít nhất 8 ký tự!",
                "password.uppercase": "Mật khẩu phải chứa ít nhất một chữ cái in hoa!",
                "password.lowercase": "Mật khẩu phải chứa ít nhất một chữ cái thường!",
                "password.number": "Mật khẩu phải chứa ít nhất một chữ số!",
                "password.special": "Mật khẩu phải chứa ít nhất một ký tự đặc biệt!"
            }),
        rememberPassword: Joi.boolean()
    });

    const { error } = schema.validate(req.body);
    if (error) {
        const errorMessage = error.details[0].message;
        res.json({
            code: "error",
            message: errorMessage
        });
        return;
    }
    next();
}
export const resetPasswordPost = (req: Request, res: Response, next: NextFunction) => {
    const schema = Joi.object({
        password: Joi.string()
            .required()
            .min(8)
            .custom((value: any, helpers: any) => {
                if (!/[A-Z]/.test(value)) {
                    return helpers.error('password.uppercase');
                }
                if (!/[a-z]/.test(value)) {
                    return helpers.error('password.lowercase');
                }
                if (!/\d/.test(value)) {
                    return helpers.error('password.number');
                }
                if (!/[@$!%*?&]/.test(value)) {
                    return helpers.error('password.special');
                }
                return value;
            })
            .messages({
                "string.empty": "Vui lòng nhập mật khẩu mới",
                "string.min": "Mật khẩu phải chứa ít nhất 8 ký tự!",
                "password.uppercase": "Mật khẩu phải chứa ít nhất một chữ cái in hoa!",
                "password.lowercase": "Mật khẩu phải chứa ít nhất một chữ cái thường!",
                "password.number": "Mật khẩu phải chứa ít nhất một chữ số!",
                "password.special": "Mật khẩu phải chứa ít nhất một ký tự đặc biệt!"
            }),
        confirmPassword: Joi.string()
            .required()
            .valid(Joi.ref('password'))
            .messages({
                "string.empty": "Vui lòng xác nhận mật khẩu",
                "any.only": "Mật khẩu xác nhận không khớp"
            })
    });

    const { error } = schema.validate(req.body);
    if (error) {
        const errorMessage = error.details[0].message;
        res.json({
            code: "error",
            message: errorMessage
        });
        return;
    }
    next();
}
