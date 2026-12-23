# Món Quà Giáng Sinh Tương Tác 🎄🎁

Web quà tặng Giáng sinh với đầy đủ hiệu ứng từ màn hình chào của ông già Noel, chữ hạt sáng & cây thông Noel lung linh, ngôi làng tuyết rơi, xe tuần lộc thả hộp quà 3D xoay được, bánh gừng có thể tải làm sticker PNG, lá thư viết tay trên nền băng giá, và không gian tuyết 3D với ảnh kỷ niệm bay lơ lửng.

## Cách chạy trên máy

```bash
npm install
npm run dev
```

Để đóng gói (build) triển khai lên Vercel / Netlify / static hosting:

```bash
npm run build
```

## Cách thêm ảnh và tùy chỉnh nội dung

1. **Thêm ảnh kỷ niệm trong không gian tuyết 3D**:
   - Chép ảnh của bạn (`.jpg`, `.png`, `.webp`) vào thư mục `public/photos/`.
   - Thay thế các file `photo-1.png` → `photo-5.png` hoặc sửa danh sách `finalGift.images` trong `src/giftConfig.js`.

2. **Thêm ảnh khuôn mặt trên bánh gừng** *(tuỳ chọn)*:
   - Bỏ ảnh chân dung vào `public/photos/cookie-face.jpg`.
   - Cập nhật `cookie.faceImage: "/photos/cookie-face.jpg"` trong `src/giftConfig.js`.
   - Nếu để `""`, bánh gừng sẽ hiển thị khuôn mặt vẽ tay dễ thương cùng kiểu tóc, kính và khăn quàng có thể chỉnh ở `cookie`.

3. **Sửa tên, lời chúc, nội dung thư và nhạc nền**:
   - Toàn bộ cấu hình nằm trong `src/giftConfig.js`.
   - Nhạc nền có thể thay bằng file `.mp3` khác bỏ vào `public/assets/musics/`.
