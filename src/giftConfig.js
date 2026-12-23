/**
 * ============================================================================
 * CẤU HÌNH MÓN QUÀ GIÁNG SINH
 * Bạn có thể chỉnh sửa tên, lời chúc, nội dung thư, nhạc và danh sách ảnh tại đây.
 * ============================================================================
 */
export const GIFT_CONFIG = {
  // Tên người nhận (hiển thị trên lời chào đầu trang và trên bánh gừng)
  recipientName: "PHƯƠNG THẢO",

  // 3 dòng chữ hạt sáng (particle text) xuất hiện trong phần intro cây thông
  introLines: ["MERRY", "CHRISTMAS", "GIA HÂN"],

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
    // Khi thêm ảnh sau, bỏ ảnh vào public/photos/ và đổi thành: "/photos/cookie-face.jpg"
    faceImage: "",
  },

  // Nội dung lá thư trong phong bì
  letter: {
    greeting: "Merry Christmas, bé iu của anh!",
    content: [
      'Giáng sinh đến rồi! Ông già Noel hỏi anh muốn gì, anh nói: "Anh muốn được ở bên em cả đời!" Ông ấy cười và nói: "Điều đó thì anh phải tự làm, tôi chỉ cho quà thôi!" 😂',
      "Năm nay anh đã chuẩn bị một món quà đặc biệt cho em. Không phải là nhẫn kim cương hay túi xách hàng hiệu đâu (vì anh chưa đủ tiền 😅), nhưng chắc chắn sẽ làm em cười và cảm động đấy!",
      "Chúc em một mùa Giáng sinh thật vui vẻ, ăn nhiều bánh kẹo cùng nhau, và đừng quên chụp ảnh selfie với cây thông Noel nhé!",
    ].join("\n\n"),
    signature: "Anh bé của em ♡",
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
      "Mãi iu Gia Hân❤️",
      "Giáng sinh có anh 💕",
    ],
    images: [
      "/photos/photo-1.png",
      "/photos/photo-2.png",
      "/photos/photo-3.png",
      "/photos/photo-4.png",
      "/photos/photo-5.png",
    ],
  },
};
