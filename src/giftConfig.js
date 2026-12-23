/**
 * ============================================================================
 * CẤU HÌNH MÓN QUÀ GIÁNG SINH - DÀNH TẶNG TRÀ MY
 * Bạn có thể chỉnh sửa tên, lời chúc, nội dung thư, nhạc và danh sách ảnh tại đây.
 * ============================================================================
 */
export const GIFT_CONFIG = {
  // Tên người nhận (hiển thị trên lời chào đầu trang và trên bánh gừng)
  recipientName: "TRÀ MY",

  // 3 dòng chữ hạt sáng (particle text) xuất hiện trong phần intro cây thông
  introLines: ["MERRY", "CHRISTMAS", "TRÀ MY"],

  // Tùy chỉnh nhân vật bánh gừng
  cookie: {
    // Kiểu tóc: "short" | "curly" | "bob"
    hair: "bob",
    // Đeo kính: true | false
    glasses: true,
    // Màu khăn quàng: "berry" | "pine" | "ice"
    scarf: "ice",
    // Chế độ ảnh trên bánh gừng: "face" | "head"
    photoMode: "face",
    // Đường dẫn ảnh khuôn mặt trên bánh gừng (để "" để dùng mặt bánh gừng vẽ tay dễ thương)
    faceImage: "/photos/cookie-face.jpg",
  },

  // Nội dung lá thư trong phong bì
  letter: {
    greeting: "Merry Christmas, Trà My của anh!",
    content: [
      'Giáng sinh đến rồi! Ông già Noel hỏi anh muốn gì, anh nói: "Anh muốn được ở bên Trà My thật lâu!" Ông ấy cười và nói: "Điều đó thì anh phải tự làm, tôi chỉ cho quà thôi!" 😂',
      "Năm nay anh đã chuẩn bị một món quà nhỏ đặc biệt cho em. Không phải là món quà xa xỉ ngoài kia, nhưng từng hiệu ứng và lời chúc trong này đều là tâm ý anh dành riêng cho em!",
      "Chúc Trà My một mùa Giáng sinh thật ấm áp, luôn xinh đẹp, rạng rỡ và cười thật nhiều bên anh nhé!",
    ].join("\n\n"),
    signature: "Dành tặng Trà My ♡",
  },

  // Nhạc nền (có thể thay bằng file mp3 khác trong public/assets/musics/)
  musicFile: "/assets/musics/hoanhipgiangsinh.mp3",

  // Âm thanh ông già Noel cười khi xe tuần lộc bay qua
  santaLaughFile: "/assets/musics/santa-laugh.mp3",

  // Video intro cây thông (tự động fallback sang hiệu ứng cây thông 2D nếu không tải được)
  introVideoFile: "/assets/videos/intro-tree.mp4",

  // Món quà cuối cùng: Không gian tuyết 3D với lời chúc & ảnh kỷ niệm bay lơ lửng
  // Khi bạn thêm ảnh thật sau, chỉ cần copy ảnh vào thư mục public/photos/
  // rồi cập nhật danh sách đường dẫn bên dưới.
  finalGift: {
    content: [
      "Merry Christmas",
      "Giáng sinh vui vẻ",
      "Thương Trà My thật nhiều ❤️",
      "Giáng sinh ấm áp bên nhau 💕",
    ],
    images: [
      "/photos/photo-1.jpg",
      "/photos/photo-2.jpg",
      "/photos/photo-3.jpg",
      "/photos/photo-4.jpg",
      "/photos/photo-5.jpg",
      "/photos/photo-6.jpg",
      "/photos/photo-7.jpg",
      "/photos/photo-8.jpg",
      "/photos/photo-9.jpg",
      "/photos/photo-10.jpg",
      "/photos/photo-11.jpg",
    ],
  },
};
