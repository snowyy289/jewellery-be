import mongoose from 'mongoose';

export const connect = async ()=> {
    try {
        await mongoose.connect(process.env.DATABASE as string);
        console.log("Kết nối DB thành công!");
    } catch (error) {
        console.log("Kết nối DB thất bại!");
        console.log(error);
    }
};
