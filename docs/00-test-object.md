# Test object: Toolshop

*Cập nhật ngày 01/12/2026.*

## 1. Mục đích

Tài liệu này tóm tắt những gì cần biết về ứng dụng được kiểm thử (test object) trước khi viết test plan, test case và script.

- **Người đọc:** thành viên dự án viết hoặc review test.
- **Các tài liệu sau đều dựa trên tài liệu này:** test plan, phân tích, thiết kế, triển khai (xem mục 9).
- Thông tin **chưa xác nhận** được ghi rõ là "chưa xác nhận".

---

## 2. Toolshop là gì

- **Practice Software Testing**, thường gọi là **Toolshop**, do Testsmith làm ra. Đây là một cửa hàng bán dụng cụ giả lập, dựng ra để luyện kiểm thử. [README]
- **Công nghệ:** frontend Angular, backend REST API viết bằng Laravel, có tài liệu Swagger. [README]
- Có thêm app mobile chạy với phiên bản Sprint 4. [README] Phạm vi kiểm thử của dự án ghi trong test plan.

---

## 3. Môi trường

Repo chọn môi trường bằng biến `TOOLSHOP_ENV` (xem `playwright.config.ts`).

| `TOOLSHOP_ENV` | Phiên bản Toolshop | Giao diện | API |
|---|---|---|---|
| `stage` (mặc định) | Sprint 5 **with bugs** | https://with-bugs.practicesoftwaretesting.com | https://api-with-bugs.practicesoftwaretesting.com |
| `prod` | Sprint 5 | https://practicesoftwaretesting.com | https://api.practicesoftwaretesting.com |

- Swagger của mỗi môi trường nằm ở `/api/documentation` trên host API. [README]
- Lệnh chạy: `npm test` chạy trên `stage`, `npm run test:prod` chạy trên `prod`.
- GitHub Actions (`.github/workflows/playwright.yml`) chạy trên `stage`.
- **Lưu ý về `stage`:** bản with-bugs có bug cài sẵn. Khi một test fail trên `stage`, chạy lại test đó trên `prod`:
  - Pass trên `prod`: nhiều khả năng do bug của ứng dụng. Ghi bug report.
  - Fail cả hai nơi: nhiều khả năng do script hoặc dữ liệu test.
- Các phiên bản cũ (Sprint 1–4, host `v1` đến `v4`) không dùng trong dự án này.

### Chạy Toolshop trên máy (không bắt buộc)

Toolshop chạy được bằng Docker Compose, chi tiết trong [README]. Sau khi chạy, giao diện ở `http://localhost:4200`, API ở `http://localhost:8091`. Lệnh `php artisan migrate:fresh --seed` xóa và tạo lại dữ liệu mẫu. Repo hiện chưa có cấu hình cho môi trường này.

---

## 4. Tài khoản và vai trò

Tài khoản mặc định theo [README]:

| Vai trò | Email | Ghi chú |
|---|---|---|
| admin | `admin@practicesoftwaretesting.com` | Quản trị |
| user | `customer@practicesoftwaretesting.com` | |
| user | `customer2@practicesoftwaretesting.com` | |
| user | `customer3@practicesoftwaretesting.com` | Mật khẩu khác ba tài khoản trên |

- Mật khẩu được công khai trong [README]. Dù vậy, repo **không ghi mật khẩu** trong code hay tài liệu:
  - Chạy trên máy: copy `.env.example` thành `.env` rồi điền `USER_EMAIL`, `USER_PASSWORD`. File `.env` không được commit.
  - Chạy trên CI: lấy từ GitHub Secrets cùng tên.
- Hiện repo mới có biến cho một tài khoản user. Khi cần tài khoản admin thì thêm biến mới vào `.env.example`.
- Database dùng chung cho mọi người, nên **không nhập thông tin cá nhân thật** khi đăng ký hay thanh toán. [APIC]

---

## 5. Tính năng chính

[README] không liệt kê tính năng. Bảng dưới đây là **danh sách dự kiến**, lập từ các nhóm endpoint API. Cột "Xác nhận" sẽ được điền sau khi dùng thử giao diện.

| Người dùng | Tính năng | API liên quan (dự kiến) | Xác nhận |
|---|---|---|---|
| Khách | Danh sách sản phẩm, phân trang | `/products` | Chưa |
| Khách | Tìm kiếm sản phẩm | `/products` | Chưa |
| Khách | Lọc theo danh mục, thương hiệu | `/categories`, `/brands` | Chưa |
| Khách | Sắp xếp theo giá, theo tên | `/products` | Chưa |
| Khách | Chi tiết sản phẩm | `/products`, `/images` | Chưa |
| Khách | Giỏ hàng: thêm, đổi số lượng, xóa | `/carts` | Chưa |
| Khách | Form liên hệ | `/messages` | Chưa |
| User | Đăng nhập | `/users` | **Có**, xem ghi chú bên dưới |
| User | Đăng ký, quên mật khẩu, trang tài khoản | `/users` | Chưa |
| User | Thanh toán: các bước, phương thức thanh toán | `/payment` | Chưa |
| User | Xem hóa đơn | `/invoices` | Chưa |
| Admin | Quản lý sản phẩm, danh mục, thương hiệu | `/products`, `/categories`, `/brands` | Chưa |
| Admin | Báo cáo | `/reports` | Chưa |

**Ghi chú về đăng nhập:** test `tests/auth.setup.ts` pass trên `stage` ngày 01/12/2026. Trang đăng nhập ở `/auth/login`. Sau khi đăng nhập thành công, menu tài khoản (`data-test="nav-menu"`) hiện ra.

---

## 6. API

- **Swagger:** `https://api.practicesoftwaretesting.com/api/documentation` (bản `prod`). [APIC]
- **Các nhóm endpoint:** `/brands`, `/carts`, `/categories`, `/messages`, `/images`, `/invoices`, `/payment`, `/products`, `/reports`, `/users`. [APIC]
- **Xác thực:** [APIC]
  1. Gọi `POST /users/login` với body JSON gồm `email` và `password`.
  2. Response trả về `access_token`.
  3. Các request sau gửi kèm header `Authorization: Bearer <access_token>`.
- **Quyền:** GET, POST, PUT chạy được mà không cần đăng nhập. DELETE có vẻ cần token admin. [APIC] Đây là quan sát của [APIC], dự án chưa tự kiểm tra.

---

## 7. Lưu ý khi viết test

### 7.1. Dữ liệu test

- Database **dùng chung** cho mọi người, ai cũng sửa được dữ liệu qua API. [APIC]
- Không nguồn nào ghi lịch xóa và tạo lại dữ liệu.
- Vì vậy:
  - Test **không dựa vào dữ liệu có sẵn**. Mỗi test tự tạo dữ liệu riêng, tên kèm giá trị duy nhất như timestamp hoặc uuid.
  - **Không assert theo số lượng cố định**, ví dụ "có đúng 9 sản phẩm", vì người khác có thể thêm hoặc xóa dữ liệu.
  - **Dọn dữ liệu** sau khi test xong. Lệnh DELETE cần token admin.

### 7.2. Locator

- Toolshop gắn thuộc tính `data-test` lên các phần tử, ví dụ `email`, `password`, `login-submit`, `nav-menu` (đang dùng trong `tests/auth.setup.ts`).
- `playwright.config.ts` đặt `testIdAttribute: 'data-test'`, nên `page.getByTestId('email')` tìm phần tử có `data-test="email"`.

---

## 8. Giới hạn sử dụng

Theo mục License của [README]:

- Toolshop được công khai **"for reference purposes only"**, tức chỉ để tham khảo.
- Không dùng cho mục đích thương mại, không host công khai, không phân phối lại và không dùng cho dịch vụ bên thứ ba khi chưa có văn bản cho phép.

Áp dụng cho dự án:

- Repo **chỉ chứa code test**, không copy source code Toolshop.
- Không dựng một bản Toolshop public cho người khác truy cập.
- Chạy test trên các bản hosted ở mục 3 là đúng mục đích của trang.

---

## 9. Tài liệu liên quan

| File | Nội dung | Trạng thái |
|---|---|---|
| `00-test-object.md` | Tài liệu này | Bản nháp |
| `01-test-plan.md` | Lập kế hoạch: mục tiêu, phạm vi, cách tiếp cận, tiêu chí chọn case tự động hóa | Chưa có |
| `02-test-analysis.md` | Phân tích: tính năng → điều kiện kiểm thử (test condition) | Chưa có |
| `03-test-design.md` | Thiết kế: test case, đánh dấu case sẽ tự động hóa | Chưa có |
| `04-test-implementation.md` | Triển khai: test case nằm ở file spec nào, dữ liệu test, cách chạy | Chưa có |

---

## Nguồn

- **[README]** [testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing), đã đọc ngày 30/11/2026.
- **[APIC]** [Toolshop trên API Challenges](https://apichallenges.com/practice-sites/apps/toolshop), đã đọc ngày 30/11/2026.
- Các file trong repo: `playwright.config.ts`, `.env.example`, `package.json`, `.github/workflows/playwright.yml`, `tests/auth.setup.ts`.
