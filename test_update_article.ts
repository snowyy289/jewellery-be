import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Article from './models/article.model';

dotenv.config();

async function test() {
    await mongoose.connect(process.env.DATABASE as string);
    const article = await Article.findOne({});
    if (!article) return console.log("No article");

    const id = article._id.toString();
    console.log("Testing with ID:", id);

    const formData = new FormData();
    formData.append("title", "Test Title HTTP");
    formData.append("category_id", "");
    formData.append("status", "draft");
    formData.append("content", "<p>hi</p>");
    formData.append("position", "0");
    formData.append("featured", "true");

    try {
        const response = await fetch(`http://localhost:4000/api/admin/articles/test-edit/${id}`, {
            method: 'PATCH',
            body: formData as any
        });
        const data = await response.json();
        console.log("HTTP Response:", data);
        
        // Also check error log
        try {
            const fs = require('fs');
            const log = fs.readFileSync('error.log', 'utf8');
            console.log("Error Log:\n", log);
        } catch(e) {}
    } catch (e) {
        console.error("HTTP Error", e);
    }
    await mongoose.disconnect();
}
test();
