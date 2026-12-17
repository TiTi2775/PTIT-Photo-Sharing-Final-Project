# PTIT Photo Sharing – Đồ án cuối kỳ

Đây là bộ mã nguồn hoàn chỉnh cho đồ án cuối kỳ Photo Sharing của PTIT, gồm giao diện React và backend Express/MongoDB. Dự án được xây dựng dựa trên hai gói mã nguồn Lab 1 và Lab 2 được cung cấp, đồng thời tích hợp các yêu cầu của Final Project, các nội dung tương thích Lab 3 và phần điểm cộng nâng cao Lab 1 – Advanced Features/Photo Stepper.

## 1. Cấu trúc dự án

- `photo-sharing-v1/` – Frontend sử dụng React 18, React Router và Material UI.
- `photo-sharing-server/` – Backend sử dụng Express REST API, Mongoose, JWT để xác thực và chức năng tải ảnh lên.

Frontend và backend là hai ứng dụng riêng biệt, cần chạy trong hai tiến trình Terminal khác nhau.

## 2. Chạy dự án trên máy tính cá nhân (khuyến nghị)

Yêu cầu chuẩn bị môi trường thi không có Internet được ưu tiên: sử dụng Windows, MongoDB cài cục bộ và các thư viện npm đã cài đặt sẵn. Không cần StackBlitz để chạy ứng dụng trong môi trường thi cục bộ.

### 2.1. Chuẩn bị MongoDB

1. Cài đặt MongoDB Community Server trên máy tính và khởi động dịch vụ MongoDB của Windows.
2. Sao chép `photo-sharing-server/.env.example` thành `photo-sharing-server/.env`.
3. Chuỗi kết nối mặc định được cung cấp là `mongodb://127.0.0.1:27017/photo_sharing`. Với cấu hình này, ứng dụng sử dụng cơ sở dữ liệu cục bộ và không cần Internet.
4. Đặt `JWT_SECRET` thành một chuỗi ngẫu nhiên đủ dài.
5. Chỉ sử dụng MongoDB Atlas khi kiểm thử trực tuyến; khi đó thay `DB_URL` bằng chuỗi kết nối Atlas của bạn.
6. Không đưa file `.env` hoặc thông tin đăng nhập cơ sở dữ liệu lên GitHub.

### 2.2. Khởi động Backend

Mở Terminal tại thư mục `photo-sharing-server` và chạy:

```bash
npm install
npm run seed
npm start
```

**Chuẩn bị trước kỳ thi không có Internet:**

- Khi còn Internet, cài đặt dependencies và giữ lại thư mục `node_modules`.
- Gói mã nguồn backend hiện không kèm lockfile. Vì vậy, hãy chạy `npm install` khi có Internet một lần để tạo `package-lock.json`, sau đó giữ lại cả file này và thư mục `node_modules`.
- Trong kỳ thi không có Internet, chạy lệnh `node index.js` hoặc `npm start` hiện có; không cài lại packages.
- `npm ci --offline` chỉ hoạt động nếu toàn bộ package tarball đúng phiên bản đã có sẵn trong npm cache cục bộ.

Mặc định API chạy tại `http://localhost:8081`. Truy cập `http://localhost:8081/health`; kết quả mong đợi là:

```json
{"status":"ok"}
```

**Lưu ý quan trọng về lệnh seed:** `npm run seed` xóa các collection `users`, `photos` và `schemainfos` hiện có trước khi nạp lại bộ dữ liệu demo được cung cấp. Chỉ chạy lệnh này trên cơ sở dữ liệu mới hoặc cơ sở dữ liệu demo của lớp, không chạy trên database đang chứa dữ liệu bạn muốn giữ lại.

### 2.3. Khởi động Frontend

Mở một Terminal khác tại thư mục `photo-sharing-v1`:

```bash
cd photo-sharing-v1
```

Sao chép `.env.example` thành `.env` (hoặc cấu hình biến môi trường tương ứng trong môi trường chạy):

```env
REACT_APP_API_URL=http://localhost:8081
```

Sau đó chạy:

```bash
npm install
npm start
```

**Chuẩn bị trước kỳ thi không có Internet:**

- Khi còn Internet, cài đặt dependencies và giữ lại `node_modules` cùng `package-lock.json`.
- Không chạy `npm install` trong kỳ thi nếu không có Internet.
- Frontend đã có sẵn lockfile; tuy nhiên, `npm ci --offline` vẫn yêu cầu các package tarball cần thiết phải có trong npm cache cục bộ.

Mở trình duyệt tại `http://localhost:3000`.

## 3. Tài khoản đăng nhập demo

Sau khi chạy `npm run seed`, tất cả tài khoản demo đều sử dụng chung mật khẩu `password123`:

| Họ tên | Tên đăng nhập | Mật khẩu |
|---|---|---|
| Ian Malcolm | `ianmalcolm` | `password123` |
| Ellen Ripley | `ellenripley` | `password123` |
| Peregrin Took | `peregrintook` | `password123` |
| Rey Kenobi | `reykenobi` | `password123` |
| April Ludgate | `aprilludgate` | `password123` |
| John Ousterhout | `johnousterhout` | `password123` |

Bạn cũng có thể tạo tài khoản mới trong tab Register. Mật khẩu được mã hóa bằng bcrypt trước khi lưu, không lưu dưới dạng văn bản thuần.

## 4. Nhập dự án vào StackBlitz và nộp liên kết

Frontend và Backend có các file `package.json` riêng biệt. Vì vậy, nếu cần đưa dự án lên StackBlitz, hãy tạo hai dự án StackBlitz riêng và nhập nội dung của từng thư mục vào dự án tương ứng.

Tài liệu StackBlitz về cách nhập thư mục từ máy tính:
https://developer.stackblitz.com/guides/user-guide/importing-projects

- **Dự án Frontend:** nhập thư mục `photo-sharing-v1/`. Cấu hình `REACT_APP_API_URL` thành URL công khai của backend đang chạy.
- **Dự án Backend:** nhập thư mục `photo-sharing-server/` nếu giảng viên cần kiểm tra mã nguồn backend.

**Giới hạn quan trọng của StackBlitz/MongoDB:** WebContainers của StackBlitz hiện không hỗ trợ kết nối cơ sở dữ liệu trực tiếp qua TCP. Do đó, backend chạy bên trong StackBlitz không thể kết nối trực tiếp tới MongoDB Atlas bằng Mongoose. FAQ chính thức của StackBlitz liệt kê MongoDB/Mongoose trong nhóm không hỗ trợ kết nối TCP trực tiếp:
https://developer.stackblitz.com/guides/user-guide/general-faqs

Để demo toàn bộ ứng dụng trực tuyến, cần chạy/triển khai backend trên một máy chủ Node.js hỗ trợ kết nối TCP đi ra MongoDB Atlas, sau đó đặt `REACT_APP_API_URL` ở frontend StackBlitz thành URL của backend đó. Bạn vẫn có thể nộp mã nguồn backend trong một dự án StackBlitz riêng để giảng viên xem code, nhưng backend trong WebContainer sẽ không kết nối được tới Atlas theo cách trực tiếp nêu trên.

Yêu cầu bài tập được cung cấp có đề cập đến việc nộp liên kết StackBlitz nhưng chưa cung cấp tài khoản hoặc địa chỉ repository đích. Gói mã nguồn này đã được chuẩn bị để nhập vào StackBlitz; bạn cần tạo các URL chia sẻ từ tài khoản StackBlitz của mình sau khi nhập dự án.

## 5. Các yêu cầu Final Project đã triển khai

### Bài 1 – Đăng nhập đơn giản (15 điểm)

- Khi chưa đăng nhập, trang hiển thị `Please Login` và giao diện `LoginRegister`.
- Các deep link đều được chuyển về giao diện đăng nhập nếu người dùng chưa xác thực.
- Danh sách người dùng chỉ được yêu cầu và hiển thị sau khi đăng nhập.
- Đăng nhập thành công sẽ hiển thị `Hi <firstname>` và nút `Logout`.
- Các endpoint đăng nhập/đăng xuất sử dụng JWT; request API cần xác thực phải gửi header `Authorization: Bearer <token>`.
- Backend trả HTTP 400 khi thông tin đăng nhập không hợp lệ; các API được bảo vệ trả HTTP 401 khi người dùng chưa xác thực.

### Bài 2 – Bình luận mới (15 điểm)

- Mỗi ảnh hiển thị bình luận, người viết và ngày/giờ.
- Người dùng đã đăng nhập có thể thêm bình luận không được để trống.
- Bình luận mới lưu ID người dùng đã xác thực và thời điểm tạo, sau đó xuất hiện ngay trên giao diện.

### Bài 3 – Tải ảnh lên (15 điểm)

- Thanh công cụ của người dùng đã đăng nhập hiển thị nút `Add Photo`.
- Ảnh được tải lên dưới dạng multipart form data tới `/photos/new`.
- Backend tạo tên file duy nhất, lưu ảnh trong `images/` và tạo bản ghi Photo trong MongoDB với ngày/giờ cùng ID chủ sở hữu.
- Tải ảnh thành công sẽ chuyển đến bộ sưu tập ảnh của người dùng hiện tại và làm mới danh sách.

### Bài 4 – Đăng ký và mật khẩu (15 điểm)

- Form đăng ký thu thập các trường User, có xác nhận mật khẩu và ẩn nội dung mật khẩu.
- Frontend kiểm tra hai mật khẩu có trùng nhau; backend kiểm tra trường bắt buộc và tên đăng nhập không bị trùng.
- Đăng ký thành công sẽ xóa các trường nhập và hiển thị thông báo thành công.
- Mật khẩu được băm bằng bcrypt trước khi lưu.

## 6. Khả năng tương thích Lab 3 và các phần điểm cộng

- Giữ các yêu cầu về dữ liệu trả về của API GET Lab 3: trường thông tin người dùng trên sidebar, thông tin hồ sơ công khai, ảnh kèm tác giả/ngày giờ/nội dung bình luận và phản hồi HTTP 400 đối với ID không hợp lệ.
- API chi tiết người dùng công khai không tiết lộ `login_name` hoặc `password`.
- Bổ sung bong bóng màu xanh lá hiển thị số ảnh và bong bóng màu đỏ hiển thị số bình luận trong danh sách thành viên.
- Bổ sung giao diện xem bình luận theo người dùng, có ảnh thumbnail và liên kết trực tiếp đến trang chi tiết một ảnh (`/photos/:userId/:photoId`); trang này hiển thị ảnh được chọn cùng toàn bộ bình luận của ảnh.
- Bộ đếm trong danh sách người dùng được cập nhật sau khi tải ảnh hoặc thêm bình luận.

## 7. Lab 1 Extra Credit – Advanced Features và Photo Stepper

Phiên bản này bổ sung phần điểm cộng Advanced Features của Lab 1, đồng thời giữ nguyên các chức năng Final Project và Lab 2/Lab 3 đã có.

### 7.1. Các chức năng được bổ sung

1. Thanh TopBar có checkbox `Enable Advanced Features`; checkbox mặc định không được chọn khi khởi động ứng dụng bình thường.
2. Khi tính năng tắt, đường dẫn `/photos/:userId` hiển thị toàn bộ bộ sưu tập ảnh của người dùng như trước.
3. Khi bật tính năng và mở bộ sưu tập ảnh của một người dùng, ứng dụng chọn ảnh đầu tiên và chỉ hiển thị một ảnh tại một thời điểm.
4. Nút Previous và Next cho phép chuyển qua lại giữa các ảnh. Previous bị vô hiệu hóa ở ảnh đầu tiên; Next bị vô hiệu hóa ở ảnh cuối cùng.
5. Mỗi ảnh có URL riêng, ổn định: `/photos/:userId/:photoId`. Có thể sao chép URL trên thanh địa chỉ trình duyệt để đánh dấu trang hoặc chia sẻ.
6. Khi mở trực tiếp URL của một ảnh đã đánh dấu, ứng dụng tự bật chế độ Stepper tại ảnh đó. Vì vậy, tải lại trang hoặc mở liên kết được chia sẻ vẫn hiển thị đúng ảnh.
7. Các thao tác Previous/Next tạo các mục điều hướng bằng React Router, nhờ đó nút Back/Forward của trình duyệt có thể di chuyển giữa những ảnh đã xem.

Không cần thay đổi Backend API, schema MongoDB hoặc thêm npm dependency cho phần điểm cộng này.

### 7.2. Các file đã thay đổi

- `photo-sharing-v1/src/App.js`: trạng thái Advanced Features, xử lý bật/tắt, chế độ deep link và truyền props cho route.
- `photo-sharing-v1/src/components/TopBar/index.jsx`: giao diện checkbox.
- `photo-sharing-v1/src/components/TopBar/styles.css`: định dạng checkbox tương thích màn hình.
- `photo-sharing-v1/src/components/UserPhotos/index.jsx`: giao diện xem từng ảnh và điều hướng Stepper.
- `photo-sharing-v1/src/components/UserPhotos/styles.css`: định dạng Stepper.

## 8. Danh sách API

### API công khai

- `POST /admin/login`
- `POST /user` – đăng ký tài khoản.

### API yêu cầu xác thực

Các request cần gửi header `Authorization: Bearer <token>`:

- `POST /admin/logout`
- `GET /admin/me`
- `GET /user/list` – các trường Lab 3 cùng bộ đếm ảnh/bình luận phục vụ phần điểm cộng.
- `GET /user/:id` – chỉ trả về các trường hồ sơ được phép công khai theo Lab 3.
- `GET /photosOfUser/:id`
- `GET /commentsOfUser/:id` – phần điểm cộng Lab 3.
- `POST /commentsOfPhoto/:photo_id`
- `POST /photos/new`

File ảnh được cung cấp qua đường dẫn `/images/<file_name>`.

## 9. Ghi chú về cách diễn giải yêu cầu

Final Project nêu rằng tất cả request, ngoại trừ đăng nhập/đăng xuất, cần yêu cầu xác thực. Tuy nhiên, người chưa đăng nhập vẫn phải có khả năng đăng ký tài khoản. Vì vậy, `POST /user` được để công khai có chủ đích; các API đọc dữ liệu, bình luận và tải ảnh được bảo vệ bằng xác thực. Cách triển khai này nhằm dung hòa hai yêu cầu.

Endpoint đăng xuất trả HTTP 400 khi không có token hợp lệ, phù hợp với hành vi đăng xuất được mô tả trong yêu cầu bài tập. Do JWT là cơ chế stateless, thao tác đăng xuất ở phía trình duyệt sẽ xóa token sau khi gọi endpoint.

## 10. Hướng dẫn kiểm thử phần điểm cộng Lab 1

1. Đăng nhập, mở hồ sơ một thành viên và chọn View photos.
2. Xác nhận checkbox Advanced Features đang bỏ chọn và toàn bộ bộ sưu tập ảnh được hiển thị.
3. Chọn `Enable Advanced Features`. Ảnh đầu tiên sẽ được hiển thị trong chế độ Stepper.
4. Nhấn Next và Previous; kiểm tra URL ảnh thay đổi theo.
5. Kiểm tra Previous bị vô hiệu hóa ở ảnh đầu tiên và Next bị vô hiệu hóa ở ảnh cuối cùng.
6. Sao chép URL của một ảnh trên thanh địa chỉ, mở trong tab mới và xác nhận ảnh đó được mở cùng các nút Stepper.
7. Tải lại URL của ảnh riêng lẻ và xác nhận ảnh vẫn được hiển thị.
8. Dùng Back và Forward của trình duyệt sau khi chuyển qua lại giữa các ảnh.
9. Bỏ chọn Advanced Features và xác nhận ứng dụng quay lại chế độ hiển thị toàn bộ bộ sưu tập ảnh.

## 11. Chuẩn bị cho kỳ thi không có Internet

- Không có npm package mới được thêm cho phần điểm cộng Lab 1.
- Giữ lại thư mục `node_modules` hiện có của cả Frontend và Backend, các file lockfile, file `.env` trên máy cá nhân, dịch vụ MongoDB cục bộ và các file ảnh.
- Không đưa `.env` chứa thông tin bí mật lên GitHub.
- Không chạy `npm run seed` mỗi lần khởi động. Lệnh này đặt lại các collection dữ liệu demo; chỉ chạy khi bạn chủ động muốn tạo lại dữ liệu demo.
- Trước kỳ thi, hãy kiểm tra chạy được cả backend, frontend và MongoDB khi ngắt Internet.
