# PTIT Photo Sharing – Giao diện Frontend (React)

Ứng dụng một trang (Single-Page Application) được xây dựng bằng React 18 cho đồ án cuối kỳ Photo Sharing của PTIT và các chức năng Lab 3.

## Chạy dự án trên máy cục bộ

1. Khởi động backend trước tại địa chỉ `http://localhost:8081`.
2. Sao chép file `.env.example` thành `.env` (URL API mặc định là `http://localhost:8081`).
3. Cài đặt các thư viện khi máy tính có kết nối Internet:

   ```bash
   npm install
   ```

4. Khởi động ứng dụng React:

   ```bash
   npm start
   ```

5. Mở trình duyệt tại địa chỉ `http://localhost:3000`.

## Chuẩn bị cho kỳ thi khi không có Internet

Sau khi cài đặt các thư viện khi có Internet, hãy giữ lại toàn bộ thư mục `node_modules` và file `package-lock.json`. Không chạy `npm install` trong thời gian thi nếu không có Internet. Bạn có thể chạy trực tiếp lệnh `npm start` khi các thư viện cần thiết vẫn còn đầy đủ trên máy.

## Các chức năng chính

- Đăng nhập, đăng xuất và đăng ký tài khoản.
- Danh sách người dùng được bảo vệ bằng xác thực, trang hồ sơ người dùng, bộ sưu tập ảnh và bình luận ảnh.
- Tải ảnh lên hệ thống.
- Phần điểm cộng Lab 3: bộ đếm số lượng ảnh/bình luận, trang hiển thị các bình luận của từng người dùng và liên kết trực tiếp đến từng ảnh (deep link).
