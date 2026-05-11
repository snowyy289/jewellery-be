# DỮ LIỆU MẪU - WEBSITE BÁN TRANG SỨC

## 📋 HƯỚNG DẪN SỬ DỤNG

1. Đăng nhập Admin Panel: `http://localhost:3000/admin/login`
2. Thêm dữ liệu theo thứ tự: **Categories → Brands → Products**
3. Copy từng mục dưới đây và paste vào form tương ứng

---

## 🎯 CẤU TRÚC DANH MỤC

```
Trang Sức
├── Nhẫn (11 danh mục cha + 4 con)
│   ├── Nhẫn Nam
│   ├── Nhẫn Nữ
│   ├── Nhẫn Đôi
│   └── Nhẫn Cưới
├── Dây Chuyền (11 danh mục cha + 4 con)
│   ├── Dây Chuyền Nam
│   ├── Dây Chuyền Nữ
│   ├── Mặt Dây Chuyền
│   └── Choker
├── Vòng Tay (11 danh mục cha + 4 con)
│   ├── Vòng Tay Nam
│   ├── Vòng Tay Nữ
│   ├── Lắc Tay Bạc
│   └── Charm
├── Bông Tai (11 danh mục cha + 4 con)
│   ├── Bông Tai Nữ
│   ├── Khuyên Tai Bạc
│   ├── Khuyên Tai Đá
│   └── Hoop Earrings
├── Đồng Hồ (11 danh mục cha + 3 con)
│   ├── Đồng Hồ Nam
│   ├── Đồng Hồ Nữ
│   └── Đồng Hồ Đôi
├── Trang Sức Cưới (11 danh mục cha + 3 con)
│   ├── Nhẫn Cưới Kim Cương
│   ├── Bộ Trang Sức Cưới
│   └── Trang Sức Cô Dâu
├── Trang Sức Phong Thủy (11 danh mục cha + 3 con)
│   ├── Vòng Phong Thủy
│   ├── Đá Phong Thủy
│   └── Mặt Hộ Mệnh
├── Bộ Sưu Tập (11 danh mục cha + 4 con)
│   ├── Luxury
│   ├── Minimal
│   ├── Vintage
│   └── Trending
├── Quà Tặng (11 danh mục cha + 4 con)
│   ├── Quà Sinh Nhật
│   ├── Quà Couple
│   ├── Quà Cho Mẹ
│   └── Quà Valentine
├── Hàng Mới Về (11 danh mục cha - không có con)
└── Khuyến Mãi (11 danh mục cha - không có con)

TỔNG: 11 danh mục cha + 33 danh mục con = 44 danh mục
```

---

## 1️⃣ CATEGORIES (Danh mục sản phẩm)

### 📌 BƯỚC 1: Thêm 11 DANH MỤC CHA (Parent Categories)

**⚠️ QUAN TRỌNG:** Thêm 11 danh mục cha này TRƯỚC, sau đó mới thêm danh mục con!

#### Category 1: Nhẫn
```
Tên: Nhẫn
Slug: nhan
Danh mục cha: Không có (để trống)
Mô tả: Bộ sưu tập nhẫn vàng, bạc, kim cương đa dạng
Trạng thái: Active
Vị trí: 1
```

#### Category 2: Dây Chuyền
```
Tên: Dây Chuyền
Slug: day-chuyen
Danh mục cha: Không có (để trống)
Mô tả: Dây chuyền, mặt dây chuyền, choker thời trang
Trạng thái: Active
Vị trí: 2
```

#### Category 3: Vòng Tay
```
Tên: Vòng Tay
Slug: vong-tay
Danh mục cha: Không có (để trống)
Mô tả: Vòng tay, lắc tay, charm đẹp mắt
Trạng thái: Active
Vị trí: 3
```

#### Category 4: Bông Tai
```
Tên: Bông Tai
Slug: bong-tai
Danh mục cha: Không có (để trống)
Mô tả: Bông tai, khuyên tai, hoop earrings sang trọng
Trạng thái: Active
Vị trí: 4
```

#### Category 5: Đồng Hồ
```
Tên: Đồng Hồ
Slug: dong-ho
Danh mục cha: Không có (để trống)
Mô tả: Đồng hồ nam, nữ, đồng hồ đôi cao cấp
Trạng thái: Active
Vị trí: 5
```

#### Category 6: Trang Sức Cưới
```
Tên: Trang Sức Cưới
Slug: trang-suc-cuoi
Danh mục cha: Không có (để trống)
Mô tả: Nhẫn cưới, bộ trang sức cưới, trang sức cô dâu
Trạng thái: Active
Vị trí: 6
```

#### Category 7: Trang Sức Phong Thủy
```
Tên: Trang Sức Phong Thủy
Slug: trang-suc-phong-thuy
Danh mục cha: Không có (để trống)
Mô tả: Vòng phong thủy, đá phong thủy, mặt hộ mệnh
Trạng thái: Active
Vị trí: 7
```

#### Category 8: Bộ Sưu Tập
```
Tên: Bộ Sưu Tập
Slug: bo-suu-tap
Danh mục cha: Không có (để trống)
Mô tả: Các bộ sưu tập Luxury, Minimal, Vintage, Trending
Trạng thái: Active
Vị trí: 8
```

#### Category 9: Quà Tặng
```
Tên: Quà Tặng
Slug: qua-tang
Danh mục cha: Không có (để trống)
Mô tả: Quà sinh nhật, quà couple, quà cho mẹ, quà Valentine
Trạng thái: Active
Vị trí: 9
```

#### Category 10: Hàng Mới Về
```
Tên: Hàng Mới Về
Slug: hang-moi-ve
Danh mục cha: Không có (để trống)
Mô tả: Sản phẩm mới nhất, xu hướng mới nhất
Trạng thái: Active
Vị trí: 10
```

#### Category 11: Khuyến Mãi
```
Tên: Khuyến Mãi
Slug: khuyen-mai
Danh mục cha: Không có (để trống)
Mô tả: Sản phẩm đang giảm giá, khuyến mãi đặc biệt
Trạng thái: Active
Vị trí: 11
```

---

### 📌 BƯỚC 2: Thêm 33 DANH MỤC CON (Child Categories)

**⚠️ LƯU Ý:** Chỉ thêm sau khi đã thêm xong 11 danh mục cha ở trên!

#### 🔸 Con của "Nhẫn" (4 danh mục)

##### Category 12: Nhẫn Nam
```
Tên: Nhẫn Nam
Slug: nhan-nam
Danh mục cha: Nhẫn (chọn từ dropdown)
Mô tả: Nhẫn nam vàng, bạc, đá quý mạnh mẽ
Trạng thái: Active
Vị trí: 1
```

##### Category 13: Nhẫn Nữ
```
Tên: Nhẫn Nữ
Slug: nhan-nu
Danh mục cha: Nhẫn
Mô tả: Nhẫn nữ kim cương, đá quý sang trọng
Trạng thái: Active
Vị trí: 2
```

##### Category 14: Nhẫn Đôi
```
Tên: Nhẫn Đôi
Slug: nhan-doi
Danh mục cha: Nhẫn
Mô tả: Nhẫn đôi couple, nhẫn cặp đẹp
Trạng thái: Active
Vị trí: 3
```

##### Category 15: Nhẫn Cưới
```
Tên: Nhẫn Cưới
Slug: nhan-cuoi
Danh mục cha: Nhẫn
Mô tả: Nhẫn cưới vàng, bạc, kim cương
Trạng thái: Active
Vị trí: 4
```

---

#### 🔸 Con của "Dây Chuyền" (4 danh mục)

##### Category 16: Dây Chuyền Nam
```
Tên: Dây Chuyền Nam
Slug: day-chuyen-nam
Danh mục cha: Dây Chuyền
Mô tả: Dây chuyền nam vàng, bạc cá tính
Trạng thái: Active
Vị trí: 1
```

##### Category 17: Dây Chuyền Nữ
```
Tên: Dây Chuyền Nữ
Slug: day-chuyen-nu
Danh mục cha: Dây Chuyền
Mô tả: Dây chuyền nữ thanh lịch, nữ tính
Trạng thái: Active
Vị trí: 2
```

##### Category 18: Mặt Dây Chuyền
```
Tên: Mặt Dây Chuyền
Slug: mat-day-chuyen
Danh mục cha: Dây Chuyền
Mô tả: Mặt dây chuyền vàng, bạc, đá quý
Trạng thái: Active
Vị trí: 3
```

##### Category 19: Choker
```
Tên: Choker
Slug: choker
Danh mục cha: Dây Chuyền
Mô tả: Choker bạc, vàng thời trang
Trạng thái: Active
Vị trí: 4
```

---

#### 🔸 Con của "Vòng Tay" (4 danh mục)

##### Category 20: Vòng Tay Nam
```
Tên: Vòng Tay Nam
Slug: vong-tay-nam
Danh mục cha: Vòng Tay
Mô tả: Vòng tay nam vàng, bạc mạnh mẽ
Trạng thái: Active
Vị trí: 1
```

##### Category 21: Vòng Tay Nữ
```
Tên: Vòng Tay Nữ
Slug: vong-tay-nu
Danh mục cha: Vòng Tay
Mô tả: Vòng tay nữ thanh lịch, xinh xắn
Trạng thái: Active
Vị trí: 2
```

##### Category 22: Lắc Tay Bạc
```
Tên: Lắc Tay Bạc
Slug: lac-tay-bac
Danh mục cha: Vòng Tay
Mô tả: Lắc tay bạc 925 cao cấp
Trạng thái: Active
Vị trí: 3
```

##### Category 23: Charm
```
Tên: Charm
Slug: charm
Danh mục cha: Vòng Tay
Mô tả: Charm bạc, vàng đa dạng mẫu mã
Trạng thái: Active
Vị trí: 4
```

---

#### 🔸 Con của "Bông Tai" (4 danh mục)

##### Category 24: Bông Tai Nữ
```
Tên: Bông Tai Nữ
Slug: bong-tai-nu
Danh mục cha: Bông Tai
Mô tả: Bông tai nữ vàng, bạc, kim cương
Trạng thái: Active
Vị trí: 1
```

##### Category 25: Khuyên Tai Bạc
```
Tên: Khuyên Tai Bạc
Slug: khuyen-tai-bac
Danh mục cha: Bông Tai
Mô tả: Khuyên tai bạc 925 thời trang
Trạng thái: Active
Vị trí: 2
```

##### Category 26: Khuyên Tai Đá
```
Tên: Khuyên Tai Đá
Slug: khuyen-tai-da
Danh mục cha: Bông Tai
Mô tả: Khuyên tai đính đá quý, kim cương
Trạng thái: Active
Vị trí: 3
```

##### Category 27: Hoop Earrings
```
Tên: Hoop Earrings
Slug: hoop-earrings
Danh mục cha: Bông Tai
Mô tả: Bông tai tròn, khuyên tai vòng
Trạng thái: Active
Vị trí: 4
```

---

#### 🔸 Con của "Đồng Hồ" (3 danh mục)

##### Category 28: Đồng Hồ Nam
```
Tên: Đồng Hồ Nam
Slug: dong-ho-nam
Danh mục cha: Đồng Hồ
Mô tả: Đồng hồ nam cao cấp, sang trọng
Trạng thái: Active
Vị trí: 1
```

##### Category 29: Đồng Hồ Nữ
```
Tên: Đồng Hồ Nữ
Slug: dong-ho-nu
Danh mục cha: Đồng Hồ
Mô tả: Đồng hồ nữ thanh lịch, thời trang
Trạng thái: Active
Vị trí: 2
```

##### Category 30: Đồng Hồ Đôi
```
Tên: Đồng Hồ Đôi
Slug: dong-ho-doi
Danh mục cha: Đồng Hồ
Mô tả: Đồng hồ đôi couple đẹp
Trạng thái: Active
Vị trí: 3
```

---

#### 🔸 Con của "Trang Sức Cưới" (3 danh mục)

##### Category 31: Nhẫn Cưới Kim Cương
```
Tên: Nhẫn Cưới Kim Cương
Slug: nhan-cuoi-kim-cuong
Danh mục cha: Trang Sức Cưới
Mô tả: Nhẫn cưới kim cương cao cấp
Trạng thái: Active
Vị trí: 1
```

##### Category 32: Bộ Trang Sức Cưới
```
Tên: Bộ Trang Sức Cưới
Slug: bo-trang-suc-cuoi
Danh mục cha: Trang Sức Cưới
Mô tả: Bộ trang sức cưới đồng bộ
Trạng thái: Active
Vị trí: 2
```

##### Category 33: Trang Sức Cô Dâu
```
Tên: Trang Sức Cô Dâu
Slug: trang-suc-co-dau
Danh mục cha: Trang Sức Cưới
Mô tả: Trang sức cô dâu sang trọng
Trạng thái: Active
Vị trí: 3
```

---

#### 🔸 Con của "Trang Sức Phong Thủy" (3 danh mục)

##### Category 34: Vòng Phong Thủy
```
Tên: Vòng Phong Thủy
Slug: vong-phong-thuy
Danh mục cha: Trang Sức Phong Thủy
Mô tả: Vòng tay phong thủy may mắn
Trạng thái: Active
Vị trí: 1
```

##### Category 35: Đá Phong Thủy
```
Tên: Đá Phong Thủy
Slug: da-phong-thuy
Danh mục cha: Trang Sức Phong Thủy
Mô tả: Đá phong thủy theo mệnh
Trạng thái: Active
Vị trí: 2
```

##### Category 36: Mặt Hộ Mệnh
```
Tên: Mặt Hộ Mệnh
Slug: mat-ho-menh
Danh mục cha: Trang Sức Phong Thủy
Mô tả: Mặt hộ mệnh phong thủy
Trạng thái: Active
Vị trí: 3
```

---

#### 🔸 Con của "Bộ Sưu Tập" (4 danh mục)

##### Category 37: Luxury
```
Tên: Luxury
Slug: luxury
Danh mục cha: Bộ Sưu Tập
Mô tả: Bộ sưu tập trang sức cao cấp
Trạng thái: Active
Vị trí: 1
```

##### Category 38: Minimal
```
Tên: Minimal
Slug: minimal
Danh mục cha: Bộ Sưu Tập
Mô tả: Bộ sưu tập tối giản, tinh tế
Trạng thái: Active
Vị trí: 2
```

##### Category 39: Vintage
```
Tên: Vintage
Slug: vintage
Danh mục cha: Bộ Sưu Tập
Mô tả: Bộ sưu tập phong cách cổ điển
Trạng thái: Active
Vị trí: 3
```

##### Category 40: Trending
```
Tên: Trending
Slug: trending
Danh mục cha: Bộ Sưu Tập
Mô tả: Bộ sưu tập xu hướng hot nhất
Trạng thái: Active
Vị trí: 4
```

---

#### 🔸 Con của "Quà Tặng" (4 danh mục)

##### Category 41: Quà Sinh Nhật
```
Tên: Quà Sinh Nhật
Slug: qua-sinh-nhat
Danh mục cha: Quà Tặng
Mô tả: Trang sức làm quà sinh nhật ý nghĩa
Trạng thái: Active
Vị trí: 1
```

##### Category 42: Quà Couple
```
Tên: Quà Couple
Slug: qua-couple
Danh mục cha: Quà Tặng
Mô tả: Trang sức đôi cho couple
Trạng thái: Active
Vị trí: 2
```

##### Category 43: Quà Cho Mẹ
```
Tên: Quà Cho Mẹ
Slug: qua-cho-me
Danh mục cha: Quà Tặng
Mô tả: Trang sức tặng mẹ yêu thương
Trạng thái: Active
Vị trí: 3
```

##### Category 44: Quà Valentine
```
Tên: Quà Valentine
Slug: qua-valentine
Danh mục cha: Quà Tặng
Mô tả: Trang sức tặng người yêu Valentine
Trạng thái: Active
Vị trí: 4
```

---

## 2️⃣ BRANDS (Thương hiệu)

### 📌 Thêm 8 thương hiệu

### Brand 1: PNJ (Phú Nhuận Jewelry)
```
Tên: PNJ
Slug: pnj
Mô tả: Thương hiệu trang sức hàng đầu Việt Nam với hơn 35 năm kinh nghiệm
Trạng thái: Active
Vị trí: 1
```

### Brand 2: DOJI
```
Tên: DOJI
Slug: doji
Mô tả: Tập đoàn vàng bạc đá quý DOJI - Uy tín và chất lượng
Trạng thái: Active
Vị trí: 2
```

### Brand 3: SJC
```
Tên: SJC
Slug: sjc
Mô tả: Công ty vàng bạc đá quý Sài Gòn - Thương hiệu vàng uy tín
Trạng thái: Active
Vị trí: 3
```

### Brand 4: Bảo Tín Minh Châu
```
Tên: Bảo Tín Minh Châu
Slug: bao-tin-minh-chau
Mô tả: Thương hiệu trang sức cao cấp với thiết kế độc đáo
Trạng thái: Active
Vị trí: 4
```

### Brand 5: Pandora
```
Tên: Pandora
Slug: pandora
Mô tả: Thương hiệu trang sức bạc nổi tiếng thế giới
Trạng thái: Active
Vị trí: 5
```

### Brand 6: Swarovski
```
Tên: Swarovski
Slug: swarovski
Mô tả: Thương hiệu pha lê cao cấp từ Áo
Trạng thái: Active
Vị trí: 6
```

### Brand 7: Cartier
```
Tên: Cartier
Slug: cartier
Mô tả: Thương hiệu trang sức xa xỉ từ Pháp
Trạng thái: Active
Vị trí: 7
```

### Brand 8: Tiffany & Co
```
Tên: Tiffany & Co
Slug: tiffany-co
Mô tả: Thương hiệu trang sức nổi tiếng từ Mỹ
Trạng thái: Active
Vị trí: 8
```

---

## 3️⃣ PRODUCTS (Sản phẩm)

### 📌 Tổng quan: 30 sản phẩm mẫu

Phân bố sản phẩm:
- **Nhẫn:** 8 sản phẩm (Nam: 3, Nữ: 3, Đôi: 1, Cưới: 1)
- **Dây chuyền:** 6 sản phẩm (Nam: 2, Nữ: 2, Mặt dây: 2)
- **Vòng tay:** 5 sản phẩm (Nam: 2, Nữ: 2, Charm: 1)
- **Bông tai:** 4 sản phẩm
- **Đồng hồ:** 3 sản phẩm (Nam: 1, Nữ: 1, Đôi: 1)
- **Trang sức cưới:** 2 sản phẩm
- **Trang sức phong thủy:** 2 sản phẩm

### 📿 NHẪN (8 sản phẩm)

#### SP1: Nhẫn Nam Vàng 18K Rồng Phượng
```
Tên: Nhẫn Nam Vàng 18K Rồng Phượng
SKU: NH-NAM-001
Danh mục: Nhẫn Nam
Thương hiệu: PNJ
Giá: 12,500,000
Giảm giá: 10%
Tồn kho: 20
Trạng thái: Active
Nổi bật: Yes

Mô tả:
Nhẫn nam vàng 18K khắc họa tiết rồng phượng tinh xảo, mang ý nghĩa quyền lực và may mắn.

Thông số:
- Chất liệu: Vàng 18K
- Trọng lượng: 8g
- Size: 18-22
- Bảo hành: 12 tháng
```

#### SP2: Nhẫn Nữ Kim Cương 0.5ct
```
Tên: Nhẫn Nữ Kim Cương 0.5 Carat
SKU: NH-NU-001
Danh mục: Nhẫn Nữ
Thương hiệu: Bảo Tín Minh Châu
Giá: 28,000,000
Giảm giá: 5%
Tồn kho: 15
Trạng thái: Active
Nổi bật: Yes

Mô tả:
Nhẫn nữ vàng trắng 18K đính kim cương thiên nhiên 0.5 carat, sang trọng lộng lẫy.

Thông số:
- Chất liệu: Vàng trắng 18K
- Kim cương: 0.5 carat
- Trọng lượng: 4.5g
- Size: 10-16
- Giấy chứng nhận: GIA
```

---

## 📊 THỐNG KÊ

- **Categories:** 44 danh mục (11 cha + 33 con)
- **Brands:** 8 thương hiệu
- **Products:** 30 sản phẩm mẫu

## 🎯 THỨ TỰ THÊM DỮ LIỆU

1. Login Admin → http://localhost:3000/admin/login
2. Thêm 11 danh mục CHA trước
3. Thêm 33 danh mục CON sau
4. Thêm 8 Brands
5. Thêm 30 Products
6. Test trên Client → http://localhost:3000

**Chúc bạn thành công! 🎉**
