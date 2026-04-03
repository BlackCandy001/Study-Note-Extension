# 📝 Study Note Sidebar (v1.0.7)

**Study Note Sidebar** là một tiện ích mở rộng (Extension) cao cấp trên trình duyệt Chrome, được thiết kế với phong cách **Glassmorphism** hiện đại. Công cụ giúp bạn ghi chú nhanh, tổ chức kiến thức theo nhóm và quản lý dữ liệu học tập một cách trực quan, mượt mà.

![Banner](icons/icon-128.png)

---

## ✨ Tính năng nổi bật

### 1. Trải nghiệm Kéo & Thả "Sờ chạm" (Tactile Drag & Drop)

- Sử dụng thư viện SortableJS được tinh chỉnh để mang lại cảm giác phản hồi vật lý.
- Khi di chuyển, các ghi chú sẽ tự động phóng to, nghiêng nhẹ và đổ bóng sâu để tạo chiều sâu không gian.
- Hỗ trợ di chuyển ghi chú giữa các nhóm khác nhau dễ dàng.

### 2. Quản lý Nhóm Thông minh

- Tạo không giới hạn các nhóm ghi chú (như Môn học, Dự án, Việc cần làm).
- Tính năng **Tự động Focus**: Ngay khi tạo nhóm hoặc ghi chú mới, con trỏ sẽ tự động nhảy vào ô nhập liệu để bạn viết ngay lập tức.
- Bôi đen sẵn tiêu đề nhóm mới để bạn đổi tên nhanh chóng.

### 3. Tùy chỉnh Màu sắc Cá nhân (Custom Palette)

- Hỗ trợ 3 màu sắc làm nổi bật (Highlight) do bạn tự chọn trong phần Cài đặt.
- Giao diện hỗ trợ cả **Chế độ Sáng (Light Mode)** và **Chế độ Tối (Dark Mode)** với phong cách kính mờ (Glassmorphism) sang trọng.

### 4. Thư viện Bản lưu (Snapshots Library)

- **Lưu trạng thái (Save Snapshot)**: Chụp lại toàn bộ không gian làm việc hiện tại chỉ với 1 cú nhấp.
- **Khôi phục tức thì**: Quay lại bất kỳ phiên bản ghi chú nào trong quá khứ từ Thư viện mà không cần bước xác nhận rườm rà.

### 5. Quản lý Dữ liệu Mạnh mẽ

- **Sao lưu JSON**: Xuất toàn bộ dữ liệu ra file `.json` để lưu trữ hoặc chuyển sang máy tính khác.
- **Nạp dữ liệu (Import)**: Khôi phục ghi chú từ file JSON ngay trên thanh Header.
- **Xoá nhanh (Instant Clear)**: Nút Floating Action Button (🗑️) ở góc dưới bên trái giúp dọn dẹp sạch sẽ không gian làm việc chỉ với 1 lần nhấn.

---

## ⌨️ Phím tắt & Thao tác nhanh

- **`Ctrl + Space`**: Mở nhanh thanh Side Panel từ bất kỳ trang web nào (có thể tùy chỉnh tại `chrome://extensions/shortcuts`).
- **`Ctrl + .`**: Tạo nhanh một Ghi chú mới (khi đang mở Side Panel).
- **`Ctrl + ,`**: Tạo nhanh một Nhóm mới (khi đang mở Side Panel).
- **`Mũi tên Lên/Xuống`**: Di chuyển tiêu điểm giữa các ghi chú để chỉnh sửa nhanh.
- **Nút `+` trong Nhóm**: Thêm ghi chú mới vào nhóm đó.
- **Nút `📁+` trên Header**: Thêm một nhóm mới và tự động kích hoạt nhóm đó.

---

## 🚀 Hướng dẫn cài đặt (Dành cho nhà phát triển)

1.  Tải mã nguồn về máy tính.
2.  Mở trình duyệt Chrome và truy cập `chrome://extensions`.
3.  Bật **Developer mode** (Chế độ nhà phát triển) ở góc trên bên phải.
4.  Nhấn nút **Load unpacked** và chọn thư mục chứa mã nguồn của Extension.
5.  Ghim (Pin) Extension lên thanh công cụ để sử dụng.

---

## 🛠️ Công nghệ sử dụng

- **Ngôn ngữ**: HTML5, Vanilla CSS, JavaScript (ES6+).
- **Thư viện**:
  - `SortableJS`: Xử lý kéo thả.
  - `jsPDF` & `docx.js`: Hỗ trợ xuất file tài liệu.
- **Lưu trữ**: `chrome.storage.local` để đảm bảo dữ liệu luôn được đồng bộ cục bộ an toàn.

---

## 📄 Giấy phép & Liên hệ

- **Phiên bản**: 1.0.7
- **Tác giả**: [Black Candy 🍫]
