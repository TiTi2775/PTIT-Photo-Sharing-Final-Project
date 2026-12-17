# PTIT Photo Sharing – Backend

Backend của đồ án cuối kỳ Photo Sharing. Dự án sử dụng Node.js, Express, MongoDB/Mongoose, xác thực JWT, mã hóa mật khẩu bằng bcrypt và Multer để tải ảnh lên.

## 1. Cấu hình MongoDB

1. Để chuẩn bị cho kỳ thi khi không có Internet, hãy cài đặt MongoDB Community Server trên máy và khởi động dịch vụ MongoDB của Windows.
2. Sao chép file `.env.example` thành `.env`. Cấu hình mẫu sử dụng `mongodb://127.0.0.1:27017/photo_sharing`, không yêu cầu kết nối Internet.
3. Thay đổi `JWT_SECRET` thành một chuỗi ngẫu nhiên có độ dài đủ lớn. Khi kiểm thử trực tuyến bằng MongoDB Atlas, hãy thay `DB_URL` bằng chuỗi kết nối Atlas của bạn.
4. Nếu CORS chặn các request, hãy đặt `FRONTEND_ORIGIN` thành địa chỉ của frontend. Có thể phân tách nhiều origin bằng dấu phẩy.

## 2. Cài đặt và chạy

```bash
npm install
npm run seed   # Không bắt buộc: nạp dữ liệu demo Lab gồm người dùng/ảnh/bình luận; lệnh này sẽ xóa dữ liệu ứng dụng hiện có trước khi nạp.
npm start
```

Mặc định, server chạy tại `http://localhost:8081`. Gửi request `GET /health` để kiểm tra tiến trình API có đang hoạt động hay không.

## 3. Tài khoản demo

Sau khi chạy `npm run seed`, có thể sử dụng một trong các tên đăng nhập sau. Tất cả tài khoản demo đều dùng chung mật khẩu `password123`:

- `ianmalcolm`
- `ellenripley`
- `peregrintook`
- `reykenobi`
- `aprilludgate`
- `johnousterhout`

Người dùng mới cũng có thể đăng ký trực tiếp từ ứng dụng.

## 4. Tóm tắt API

**Các API công khai:**

- `POST /user` – đăng ký người dùng (`login_name`, `password`, `first_name`, `last_name`, `location`, `description`, `occupation`).
- `POST /admin/login` – đăng nhập (`login_name`, `password`), trả về `{ token, user }`.

**Các API yêu cầu xác thực** (gửi kèm header `Authorization: Bearer <token>`):

- `POST /admin/logout`
- `GET /admin/me`
- `GET /user/list` – các trường Lab 3 gồm `_id`, `first_name`, `last_name`, cùng `photo_count` và `comment_count` dùng cho chức năng đếm ảnh/bình luận ở phần điểm cộng Lab 3.
- `GET /user/:id` – chỉ trả về `_id`, `first_name`, `last_name`, `location`, `description`, `occupation` (không trả về tên đăng nhập hoặc mật khẩu).
- `GET /photosOfUser/:id`
- `GET /commentsOfUser/:id` – chức năng điểm cộng Lab 3; trả về bình luận của người dùng cùng metadata của ảnh liên quan để hiển thị ảnh thu nhỏ và liên kết trực tiếp đến ảnh.
- `POST /commentsOfPhoto/:photo_id` với dữ liệu `{ "comment": "..." }`.
- `POST /photos/new` với dữ liệu `multipart/form-data`, tên trường chứa file là `photo`.

Ảnh được cung cấp thông qua đường dẫn `/images/<file_name>`.

## 5. Lưu ý quan trọng khi triển khai

Frontend và backend là hai dự án riêng biệt. Hãy triển khai/khởi động backend và MongoDB trước, sau đó đặt `REACT_APP_API_URL` trong frontend thành URL công khai của API này (không có dấu `/` ở cuối). Không commit file `.env` hoặc công khai thông tin xác thực của cơ sở dữ liệu.
