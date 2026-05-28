

async function test() {
    try {
        console.log("Logging in...");
        const loginRes = await fetch('http://localhost:4000/api/admin/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'snow2809@gmail.com',
                password: 'Tuyet123@'
            })
        });
        
        const loginData: any = await loginRes.json();
        const token = loginData.token;
        if (!token) {
            console.log("Login failed", loginData);
            return;
        }
        console.log("Logged in! Token:", token.substring(0, 20) + "...");

        const articlesRes = await fetch('http://localhost:4000/api/admin/articles', {
            headers: { Authorization: `Bearer ${token}` }
        });
        const articlesData: any = await articlesRes.json();
        const firstArticle = articlesData.articles[0];
        if (!firstArticle) return console.log("No articles");
        const articleId = firstArticle._id;

        const formData = new FormData();
        formData.append("title", "5 Bí Quyết Giữ Cho Trang Sức Kim Cương Luôn Sáng Bóng Như Mới - Edited 3");
        formData.append("category_id", "");
        formData.append("status", "draft");
        formData.append("content", "<p>hi</p>");
        formData.append("position", "0");
        
        console.log("Sending PATCH request for ID", articleId);
        const res = await fetch(`http://localhost:4000/api/admin/articles/edit/${articleId}`, {
            method: 'PATCH',
            body: formData as any,
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        
        const resData = await res.json();
        console.log("Response:", resData);
        
        try {
            const fs = require('fs');
            if (fs.existsSync('error.log')) {
                console.log("Error log:", fs.readFileSync('error.log', 'utf8'));
            }
        } catch(e) {}
    } catch (error: any) {
        console.error("HTTP Error:", error.message);
        try {
            const fs = require('fs');
            if (fs.existsSync('error.log')) {
                console.log("Error log:", fs.readFileSync('error.log', 'utf8'));
            }
        } catch(e) {}
    }
}
test();
