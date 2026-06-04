import { GoogleGenerativeAI, FunctionDeclaration, Schema, SchemaType, Content } from "@google/generative-ai";
import Product from "../../models/product.model";

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
// Model initialization moved inside getAiResponse to allow dynamic time injection

// Tool Definitions
const searchProductsDeclaration: FunctionDeclaration = {
  name: "search_products",
  description: "Tìm kiếm các sản phẩm trong cửa hàng dựa trên từ khóa, hoặc lấy các sản phẩm mới nhất.",
  parameters: {
    type: SchemaType.OBJECT,
    properties: {
      keyword: {
        type: SchemaType.STRING,
        description: "Từ khóa tìm kiếm (ví dụ: kem chống nắng, son môi, bông tẩy trang...). Để trống nếu muốn lấy sản phẩm mới nhất.",
      },
      limit: {
        type: SchemaType.NUMBER,
        description: "Số lượng sản phẩm muốn trả về, mặc định là 5",
      }
    },
  },
};

const functions: any = {
  search_products: async ({ keyword, limit = 5 }: { keyword?: string, limit?: number }) => {
    let query: any = { status: 'active', deleted: false };
    if (keyword) {
      query.title = { $regex: keyword, $options: "i" };
    }
    
    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("title slug price discountPercentage thumbnail");
    
    // Format products for Gemini context
    return products.map(p => ({
      title: p.title,
      price: p.price,
      final_price: p.price - (p.price * (p.discountPercentage || 0) / 100),
      discount: p.discountPercentage,
      link: `${process.env.FRONTEND_URL}/products/${p.slug}`,
      thumbnail: p.thumbnail
    }));
  }
};

export const getAiResponse = async (history: { sender_type: string, text: string }[], currentMessage: string): Promise<string> => {
  if (!process.env.GEMINI_API_KEY) {
    return "Xin lỗi, tính năng trả lời tự động AI hiện đang bảo trì do thiếu API Key.";
  }

  const today = new Date();
  const timeString = today.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: `Bạn là trợ lý AI chăm sóc khách hàng của cửa hàng trang sức "Jewelry Eco".
- Thời gian hiện tại của hệ thống là: ${timeString}.
- Bạn tư vấn nhiệt tình, thân thiện. Khách hàng có thể hỏi bạn bất cứ điều gì (kể cả chuyện ngoài lề, kiến thức chung, thời tiết, ngày tháng, tâm sự...). Hãy thoải mái trả lời như một người bạn!
- Tuy nhiên, nếu khách hàng hỏi về trang sức, nhẫn, dây chuyền, giá cả, sản phẩm mới, hãy ưu tiên sử dụng công cụ để tìm kiếm và trả lời chính xác.
- BẮT BUỘC: Khi tư vấn hoặc nhắc đến bất kỳ sản phẩm nào, bạn PHẢI gửi hình ảnh của sản phẩm đó bằng định dạng Markdown: ![Tên sản phẩm](thumbnail).
- BẮT BUỘC: Sau hình ảnh, bạn PHẢI kèm theo thông tin chi tiết (tên, giá sau khi giảm) VÀ CUNG CẤP KÈM ĐƯỜNG LINK của sản phẩm đó để khách hàng có thể bấm vào xem hoặc mua hàng. (VD: [Xem sản phẩm tại đây](link)).
- Tuyệt đối không bịa ra sản phẩm không có thật trong cửa hàng. Chỉ tư vấn dựa trên thông tin tìm được.`,
  });

  // Compress consecutive messages of the same role to prevent Gemini API errors
  let compressedHistory: Content[] = [];
  for (const msg of history) {
    const role = msg.sender_type === 'client' ? 'user' : 'model';
    if (compressedHistory.length > 0 && compressedHistory[compressedHistory.length - 1].role === role) {
      compressedHistory[compressedHistory.length - 1].parts[0].text += "\n" + msg.text;
    } else {
      compressedHistory.push({ role, parts: [{ text: msg.text }] });
    }
  }

  if (compressedHistory.length === 0) return "Xin lỗi, không có lịch sử trò chuyện.";

  // The last message is the current message (from client)
  const lastMessage = compressedHistory.pop();
  if (!lastMessage || lastMessage.role !== 'user') {
    return "Xin lỗi, có lỗi trong luồng tin nhắn.";
  }

  const chatSession = model.startChat({
    history: compressedHistory,
    tools: [{ functionDeclarations: [searchProductsDeclaration] }],
  });

  try {
    console.log("Sending message to Gemini...");
    let result = await chatSession.sendMessage(lastMessage.parts[0].text || "");
    console.log("Received initial response from Gemini.");
    let response = result.response;
    
    // Check if Gemini wants to call a function
    let functionCall = response.functionCalls()?.[0];
    
    if (functionCall) {
      console.log("Function call detected:", functionCall.name);
      const functionName = functionCall.name;
      const functionArgs = functionCall.args;
      
      if (functions[functionName]) {
        console.log("Executing function:", functionName, "with args:", functionArgs);
        const apiResponse = await functions[functionName](functionArgs);
        console.log("Function executed. Sending result back to Gemini...");
        
        // Send the function result back to the model
        result = await chatSession.sendMessage([{
          functionResponse: {
            name: functionName,
            response: { content: apiResponse }
          }
        }]);
        console.log("Received final response from Gemini.");
        response = result.response;
      }
    }

    console.log("Returning response text.");
    return response.text();
  } catch (error) {
    console.error("AI Service Error:", error);
    return "Xin lỗi, tôi đang gặp trục trặc kỹ thuật. Nhân viên tư vấn sẽ hỗ trợ bạn ngay lập tức.";
  }
};
