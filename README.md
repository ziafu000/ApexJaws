# APEX JAWS.IO 3D — Multiplayer Shark Arena

Game 3D Shark Simulator trực tuyến nhiều người chơi (Multiplayer Arena), siêu nhẹ (Zero external npm dependencies), xây dựng bằng **Three.js** và **Node.js Native WebSocket**.

## Tính năng nổi bật
- **Chơi Online Multiplayer thời gian thực**: Đồng bộ vị trí, hướng bơi, cấp độ đột biến, PvP cắn nhau và Bảng Xếp Hạng trực tuyến qua WebSocket (`TCP_NODELAY`, 20Hz snapshot).
- **7 Giống Loài Cá Mập 3D & Tuyệt Kỹ Riêng (`[R]`)**:
  - *Cá Mập Trắng (Carcharodon Carcharias)* — Cú Đớp Tử Thần
  - *Cá Nhám Búa (Sphyrna Mokarran)* — Xung Điện Sinh Học
  - *Cá Mập Yêu Tinh (Mitsukurina Owstoni)* — Hàm Phóng Xuyên Thấu
  - *Megalodon Cổ Đại (Otodus Megalodon)* — Tiếng Gầm Cổ Đại
  - *Cá Mập Cơ Giới (Mecha-Jaws Mk.VII)* — Động Cơ Phản Lực
  - *Hỏa Ngục Magma (Pyro-Carcharodon)* — Vụ Nổ Nhiệt Dịch
  - *Bóng Ma Đáy Vực (Hadal Chimera)* — Bộ Pháp Bóng Ma
- **Hệ Thống 5 Cấp Đột Biến Hình Thái**: Cá mập biến đổi kích thước, mọc gai sống lưng, răng nanh kép và dải phát quang sinh học khi ăn mồi thăng cấp.
- **Đồ họa Đại Dương 3D & Tối Ưu Hiệu Năng**: Sóng mặt nước GPU Vertex Shader, GLSL Caustics đáy biển, `InstancedMesh` cho rạn san hô/đá ngầm, và `Object Pooling` cho hiệu ứng máu, bọt biển tăng tốc, vòng xung kích.
- **Hỗ trợ đa nền tảng**: Chơi mượt trên cả PC (Phím + Chuột) và Điện Thoại (Virtual Touch Joystick + nút Tuyệt Kỹ).

## Chạy ngay (Zero Dependencies)

```bash
node server.js
```

Mở trình duyệt tại: `http://localhost:3005`
