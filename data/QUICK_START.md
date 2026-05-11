# 🚀 HƯỚNG DẪN NHANH - THÊM DỮ LIỆU MẪU

## 📝 TÓM TẮT

File `JEWELLERY_SAMPLE_DATA.md` chứa:
- ✅ **44 Categories** (11 cha + 33 con)
- ✅ **8 Brands** (PNJ, DOJI, SJC, Bảo Tín Minh Châu, Pandora, Swarovski, Cartier, Tiffany & Co)
- ✅ **30 Products** mẫu

---

## 🎯 CẤU TRÚC DANH MỤC MỚI

```
Trang Sức
├── Nhẫn
│   ├── Nhẫn Nam
│   ├── Nhẫn Nữ
│   ├── Nhẫn Đôi
│   └── Nhẫn Cưới
├── Dây Chuyền
│   ├── Dây Chuyền Nam
│   ├── Dây Chuyền Nữ
│   ├── Mặt Dây Chuyền
│   └── Choker
├── Vòng Tay
│   ├── Vòng Tay Nam
│   ├── Vòng Tay Nữ
│   ├── Lắc Tay Bạc
│   └── Charm
├── Bông Tai
│   ├── Bông Tai Nữ
│   ├── Khuyên Tai Bạc
│   ├── Khuyên Tai Đá
│   └── Hoop Earrings
├── Đồng Hồ
│   ├── Đồng Hồ Nam
│   ├── Đồng Hồ Nữ
│   └── Đồng Hồ Đôi
├── Trang Sức Cưới
│   ├── Nhẫn Cưới Kim Cương
│   ├── Bộ Trang Sức Cưới
│   └── Trang Sức Cô Dâu
├── Trang Sức Phong Thủy
│   ├── Vòng Phong Thủy
│   ├── Đá Phong Thủy
│   └── Mặt Hộ Mệnh
├── Bộ Sưu Tập
│   ├── Luxury
│   ├── Minimal
│   ├── Vintage
│   └── Trending
├── Quà Tặng
│   ├── Quà Sinh Nhật
│   ├── Quà Couple
│   ├── Quà Cho Mẹ
│   └── Quà Valentine
├── Hàng Mới Về
└── Khuyến Mãi
```

---

## ⚡ BƯỚC THỰC HIỆN

### Bước 1: Login Admin
```
URL: http://localhost:3000/admin/login
```

### Bước 2: Thêm 11 Danh Mục CHA
Vào **Admin → Categories → Add New**

Thêm theo thứ tự:
1. Nhẫn
2. Dây Chuyền
3. Vòng Tay
4. Bông Tai
5. Đồng Hồ
6. Trang Sức Cưới
7. Trang Sức Phong Thủy
8. Bộ Sưu Tập
9. Quà Tặng
10. Hàng Mới Về
11. Khuyến Mãi

**⚠️ QUAN TRỌNG:** Phải thêm xong 11 danh mục cha trước!

### Bước 3: Thêm 33 Danh Mục CON
Sau khi có 11 danh mục cha, thêm các danh mục con:

**Con của Nhẫn (4):**
- Nhẫn Nam
- Nhẫn Nữ
- Nhẫn Đôi
- Nhẫn Cưới

**Con của Dây Chuyền (4):**
- Dây Chuyền Nam
- Dây Chuyền Nữ
- Mặt Dây Chuyền
- Choker

**Con của Vòng Tay (4):**
- Vòng Tay Nam
- Vòng Tay Nữ
- Lắc Tay Bạc
- Charm

**Con của Bông Tai (4):**
- Bông Tai Nữ
- Khuyên Tai Bạc
- Khuyên Tai Đá
- Hoop Earrings

**Con của Đồng Hồ (3):**
- Đồng Hồ Nam
- Đồng Hồ Nữ
- Đồng Hồ Đôi

**Con của Trang Sức Cưới (3):**
- Nhẫn Cưới Kim Cương
- Bộ Trang Sức Cưới
- Trang Sức Cô Dâu

**Con của Trang Sức Phong Thủy (3):**
- Vòng Phong Thủy
- Đá Phong Thủy
- Mặt Hộ Mệnh

**Con của Bộ Sưu Tập (4):**
- Luxury
- Minimal
- Vintage
- Trending

**Con của Quà Tặng (4):**
- Quà Sinh Nhật
- Quà Couple
- Quà Cho Mẹ
- Quà Valentine

### Bước 4: Thêm 8 Brands
Vào **Admin → Brands → Add New**

1. PNJ
2. DOJI
3. SJC
4. Bảo Tín Minh Châu
5. Pandora
6. Swarovski
7. Cartier
8. Tiffany & Co

### Bước 5: Thêm 30 Products
Vào **Admin → Products → Add New**

Copy thông tin từ file `JEWELLERY_SAMPLE_DATA.md`

---

## 📋 CHECKLIST

- [ ] Đã thêm 11 danh mục cha
- [ ] Đã thêm 33 danh mục con
- [ ] Đã thêm 8 brands
- [ ] Đã thêm 30 products
- [ ] Đã test hiển thị trên Client
- [ ] Đã test chức năng Add to Cart
- [ ] Đã test chức năng Checkout

---

## 💡 LƯU Ý

1. **Thứ tự quan trọng:** Phải thêm danh mục cha trước, sau đó mới thêm danh mục con
2. **Chọn parent category:** Khi thêm danh mục con, nhớ chọn đúng danh mục cha từ dropdown
3. **Slug tự động:** Slug sẽ tự động generate từ tên, nhưng bạn có thể chỉnh sửa
4. **Hình ảnh:** Có thể thêm sau hoặc dùng placeholder
5. **Giá sản phẩm:** Đã có sẵn trong file mẫu

---

## 🎉 SAU KHI HOÀN THÀNH

Test website tại:
- **Admin:** http://localhost:3000/admin
- **Client:** http://localhost:3000

Kiểm tra:
- ✅ Menu categories hiển thị đúng cấu trúc cha-con
- ✅ Sản phẩm hiển thị đúng danh mục
- ✅ Filter theo brand hoạt động
- ✅ Add to cart hoạt động
- ✅ Checkout hoạt động

---

**Chúc bạn thành công! 🚀**

Nếu cần hỗ trợ, hãy cho tôi biết!
