# Thiết kế kiểm thử: Toolshop

*Cập nhật ngày 02/12/2026. Bản nháp.*

## 1. Mục đích

Tài liệu này trả lời câu hỏi **"kiểm thử như thế nào"**:

- Chuyển các điều kiện kiểm thử trong [02-test-analysis.md](02-test-analysis.md) thành test case.
- Ghi rõ kỹ thuật thiết kế đã dùng và các hạng mục độ phủ (coverage item).
- Xác định dữ liệu test và yêu cầu về môi trường.

**Phạm vi của bản này**, theo tiêu chí độ phủ ở mục 8 của file 02:

| Ưu tiên | Số điều kiện | Cách thiết kế trong bản này |
|---|---|---|
| P1 | 17 | Chi tiết, kèm kỹ thuật và hạng mục độ phủ (mục 5) |
| P2 | 36 | Mỗi điều kiện ít nhất 1 test case, viết dạng gọn (mục 6) |
| P3 | 30 | Chưa thiết kế |

---

## 2. Quy ước

- **Mã test case:** `TC-<mã tính năng>-<số>`. Cột "Điều kiện" ghi mã điều kiện (`C-...`) mà test case phủ.
- **Một test case gồm:** tiền điều kiện, dữ liệu vào, hành động, kết quả mong đợi. Các bước chi tiết (test procedure) nằm trong script. Tên test trong script bắt đầu bằng mã test case, ví dụ `test('TC-LOGIN-01: ...')`.
- **Mức:** test chạy qua giao diện (UI) hay qua API, theo mục 5.4 của test plan.
- **Tự động:** "Có" hoặc "Không" kèm lý do, theo tiêu chí ở mục 5.3 của test plan.
- **`@smoke`:** bộ test nhỏ chạy nhanh (mục 7). Mọi test tự động đều thuộc bộ regression.
- **"Cần xác nhận":** kết quả mong đợi chưa quan sát được trên `prod`, ví dụ vì phải tạo đơn hàng thật. Chốt lại ở lần chạy đầu tiên.
- **"Dự kiến fail":** kết quả mong đợi được viết theo đúng yêu cầu, nhưng `prod` đang có bug. Khi tự động hóa, đánh dấu test bằng `test.fail()` và ghi link bug report.

---

## 3. Dữ liệu test và môi trường

### 3.1. Dữ liệu test

| Dữ liệu | Cách tạo | Dọn dẹp | Lý do |
|---|---|---|---|
| Tài khoản user mới | `POST /users/register` trong fixture. Email dạng `qa.<timestamp>.<số ngẫu nhiên>@example.com`. Mật khẩu sinh ngẫu nhiên, đủ quy tắc ở mục 5.2. Ngày sinh cho tuổi từ 18 đến 74 | Không xóa được, vì xóa user cần token admin (T-01). Dùng chung một tài khoản cho cả lượt chạy. Chỉ tạo tài khoản riêng cho test đổi mật khẩu, sửa profile, khóa tài khoản | T-02, T-05 |
| Tài khoản user mặc định | Có sẵn, đọc từ `.env` | Không cần | Chỉ dùng cho đăng nhập đúng (TC-LOGIN-01, TC-LOGIN-02). Không dùng cho test sai mật khẩu, đổi mật khẩu, sửa profile (T-02, T-05) |
| Sản phẩm | Chọn lúc chạy qua `GET /products`: còn hàng (`in_stock = true`), không phải hàng cho thuê. Không viết cứng tên, id hay giá trong script | Không cần | T-03 |
| Giỏ hàng | Mỗi test dùng một browser context mới, nên có giỏ mới | `DELETE /carts/{id}`. Theo OpenAPI, lệnh này không cần token | |
| Đơn hàng (hóa đơn) | Tạo qua giao diện, hoặc qua API (`POST /invoices`) khi test chỉ cần có sẵn hóa đơn | Không có API xóa hóa đơn, nên hóa đơn ở lại trên database dùng chung. Chỉ dùng dữ liệu giả | |
| Địa chỉ thanh toán | Dữ liệu giả cố định. Ví dụ: quốc gia Netherlands, postcode `1012AB`, số nhà `1`. Trang sẽ tự tra cứu và điền đường, thành phố, bang | Không cần | Tra cứu postcode phụ thuộc dịch vụ ngoài (T-06). Nếu tra cứu lỗi thì điền tay 3 trường còn lại, hoặc giả lập `/postcode-lookup` bằng `page.route()` |
| Dữ liệu thanh toán | Theo bảng quyết định ở mục 5.4.2 | Không cần | |

Những test **để lại dữ liệu** trên database dùng chung mỗi lần chạy: test đăng ký (tài khoản mới) và test đặt hàng (hóa đơn mới). Dữ liệu đều là dữ liệu giả.

### 3.2. Môi trường

- Tiêu chí pass tính trên `prod` (mục 6 của test plan). `stage` chạy sau.
- Đường dẫn khác nhau giữa hai môi trường (T-04): `prod` dùng `/auth/login`, `stage` dùng `/#/auth/login`. Script tạo đường dẫn theo `TOOLSHOP_ENV`, không viết cứng.
- Test API luôn gửi header `Accept: application/json`. Thiếu header này, lỗi validation trả 302 (chuyển hướng) thay vì 422 (xem T-08, mục 4.2).
- Test cần tài khoản admin tạm chỉ chạy trên `stage`, cho tới khi xử lý xong T-01.
- Trình duyệt: Chromium desktop.

---

## 4. Thông tin mới tìm thấy khi thiết kế

Kiểm chứng trên `prod` ngày 02/12/2026. Các test case ở mục 5 và 6 dựa vào những kết quả này.

### 4.1. Trả lời câu hỏi mở ở mục 7 của file 02

| Câu hỏi | Kết quả |
|---|---|
| Q-01 | API yêu cầu mật khẩu tối thiểu 8 ký tự, có chữ hoa và chữ thường, có số, có ký tự đặc biệt. Mỗi quy tắc có một thông báo lỗi riêng. Giao diện vẫn ghi 6 ký tự (B-01) |
| Q-02 | Tìm kiếm chỉ khớp theo tên: "versatile" có trong mô tả của một sản phẩm nhưng trả 0 kết quả. Không phân biệt chữ hoa, chữ thường: "hammer" và "HAMMER" đều trả 6 kết quả |
| Q-03 | Trên giao diện, chọn danh mục cha thì mọi danh mục con được chọn theo. Gọi API với riêng mã danh mục cha thì trả 0 sản phẩm |
| Q-04 | Cộng dồn: thêm cùng một sản phẩm 2 lần, giỏ có 1 dòng với số lượng 2 |
| Q-05 | Không thêm được: nút "Add to cart" và ô số lượng bị vô hiệu hóa |
| Q-06 | Email trùng: API trả 422 kèm "A customer with this email address already exists." (quan sát khi gửi cùng dữ liệu sai ở trường khác). Chưa thấy mã 409 |
| Q-08 | Chưa kiểm tra |
| Q-09 | Hiện "Unauthorized, can not add product to your favorite list.", API trả 401 |

### 4.2. Vấn đề mới, đề xuất thêm vào mục 6 của file 02

| Mã đề xuất | Vấn đề |
|---|---|
| B-07 | API đăng ký không kiểm tra định dạng email: gửi `not-an-email` không nhận lỗi nào cho trường email. OpenAPI ghi `format: email` |
| B-08 | `POST /payment/check` trả 200 "Payment was successful" khi phương thức thanh toán không tồn tại (ví dụ `bitcoin`), hoặc khi body rỗng |
| B-09 | Giao diện: chọn Credit Card và để trống các trường, nút "Check payment" vẫn bấm được. Bấm thì API trả 422 và trang chỉ hiện "Unknown error". Các phương thức khác vô hiệu hóa nút khi còn trống |
| B-10 | `GET /products/search` không có tham số `q` vẫn trả 200 với danh sách rỗng, dù OpenAPI ghi `q` là bắt buộc |
| T-08 | Không gửi header `Accept: application/json` thì lỗi validation trả 302 (chuyển hướng về trang chủ của API) thay vì 422 |
| T-09 | Khi lọc theo danh mục, giao diện gửi kèm khoảng giá mặc định `between=price,1,100`. Sản phẩm giá trên 100 (5/50 sản phẩm ngày 02/12) không xuất hiện trong kết quả lọc |

B-09 là bug trên `prod`, nên viết bug report giống B-01.

---

## 5. Test case P1

### 5.1. Đăng nhập (LOGIN)

**Kỹ thuật:** phân vùng tương đương.

| Trường | Phân vùng hợp lệ | Phân vùng không hợp lệ |
|---|---|---|
| Email | Email đã đăng ký | Đúng định dạng nhưng chưa đăng ký; để trống |
| Mật khẩu | Đúng mật khẩu | Sai mật khẩu; để trống |

Email sai định dạng được thiết kế ở P2 (TC-LOGIN-07).

| Mã | Điều kiện | Test case | Kết quả mong đợi | Mức | Tự động |
|---|---|---|---|---|---|
| TC-LOGIN-01 `@smoke` | C-LOGIN-01 | Đăng nhập trên giao diện bằng tài khoản user mặc định | Chuyển tới `/account`. Menu tài khoản (`nav-menu`) hiện tên người dùng | UI | Có |
| TC-LOGIN-02 | C-LOGIN-01 | `POST /users/login` với email và mật khẩu đúng | 200. Body có `access_token`, `token_type`, `expires_in` | API | Có |
| TC-LOGIN-03 | C-LOGIN-02 | Email đã đăng ký (tài khoản tự tạo) + mật khẩu sai | Hiện "Invalid email or password". Vẫn ở trang đăng nhập, không có menu tài khoản | UI | Có |
| TC-LOGIN-04 | C-LOGIN-02 | Email đúng định dạng nhưng chưa đăng ký + mật khẩu bất kỳ | Hiện "Invalid email or password" | UI | Có |
| TC-LOGIN-05 | C-LOGIN-02 | `POST /users/login` với 2 bộ dữ liệu: sai mật khẩu (tài khoản tự tạo), email chưa đăng ký | 401, body `{"error": "Unauthorized"}`, không có `access_token` | API | Có |
| TC-LOGIN-06 | C-LOGIN-03 | Bấm Login với 3 bộ dữ liệu: cả hai trống; chỉ email trống; chỉ mật khẩu trống | Trường nào trống thì hiện thông báo của trường đó: "Email is required", "Password is required". Không gửi `POST /users/login` | UI | Có |

### 5.2. Đăng ký (REG)

**Kỹ thuật:** phân vùng tương đương và phân tích giá trị biên cho mật khẩu; phân vùng tương đương cho các trường bắt buộc.

**Hạng mục độ phủ cho mật khẩu** (thông báo lỗi lấy từ API):

| # | Mật khẩu | Phân vùng | Kết quả mong đợi |
|---|---|---|---|
| M1 | 7 ký tự, đủ 4 loại ký tự (ví dụ `Abcde1!`) | Biên dưới − 1 | 422: "The password field must be at least 8 characters." |
| M2 | 8 ký tự, đủ 4 loại ký tự | Biên dưới, hợp lệ | Đăng ký thành công |
| M3 | Không có chữ hoa (ví dụ `abcdef1!`) | Thiếu chữ hoa | 422: "The password field must contain at least one uppercase and one lowercase letter." |
| M4 | Không có chữ thường (ví dụ `ABCDEF1!`) | Thiếu chữ thường | 422: cùng thông báo với M3 |
| M5 | Không có số (ví dụ `Abcdefg!`) | Thiếu số | 422: "The password field must contain at least one number." |
| M6 | Không có ký tự đặc biệt (ví dụ `Abcdefg1`) | Thiếu ký tự đặc biệt | 422: "The password field must contain at least one symbol." |

Mật khẩu hợp lệ (M2) nên sinh ngẫu nhiên mỗi lần chạy, không dùng chuỗi cố định.

| Mã | Điều kiện | Test case | Kết quả mong đợi | Mức | Tự động |
|---|---|---|---|---|---|
| TC-REG-01 | C-REG-01 | Điền đủ 12 trường hợp lệ trên giao diện (email duy nhất), bấm Register | Đăng ký thành công. Trang hiện sau khi đăng ký: cần xác nhận. Đăng nhập được bằng tài khoản mới | UI | Có |
| TC-REG-02 `@smoke` | C-REG-01 | `POST /users/register` với 4 trường bắt buộc hợp lệ, sau đó `POST /users/login` | Đăng ký trả 201 (cần xác nhận), đăng nhập trả 200. Cách gọi này cũng dùng trong fixture tạo tài khoản | API | Có |
| TC-REG-03 | C-REG-02 | Bấm Register khi để trống mọi trường | 12 thông báo, mỗi trường một thông báo: "First name is required", "Last name is required", "Please enter a valid date in YYYY-MM-DD format. Date of Birth is required", "Country is required", "Postcode is required", "House number is required", "Street is required", "City is required", "State is required", "Phone is required.", "Email is required", "Password is required" | UI | Có |
| TC-REG-04 | C-REG-02 | `POST /users/register` với body rỗng `{}` | 422. Có lỗi cho `first_name`, `last_name`, `email`, `password`, dạng "The first name field is required." | API | Có |
| TC-REG-05 | C-REG-03 | `POST /users/register` với email đã tồn tại (email tạo ở TC-REG-02) | 422 (hoặc 409, cần xác nhận). Lỗi email: "A customer with this email address already exists." | API | Có |
| TC-REG-06 | C-REG-03 | Đăng ký trên giao diện bằng email đã tồn tại | Hiện thông báo email đã tồn tại (nội dung cần xác nhận). Không tạo tài khoản | UI | Có |
| TC-REG-07 | C-REG-04 | `POST /users/register` với 6 mật khẩu M1–M6, các trường khác hợp lệ | M1, M3–M6: 422 với đúng thông báo trong bảng. M2: đăng ký thành công | API | Có |
| TC-REG-08 | C-REG-04 | Nhập mật khẩu 7 ký tự trên giao diện | Thông báo lỗi ghi tối thiểu **8** ký tự, khớp với hướng dẫn trên trang và API. **Dự kiến fail** vì B-01 (thông báo đang ghi 6) | UI | Có, dùng `test.fail()` |

### 5.3. Giỏ hàng (CART)

**Kỹ thuật:** chuyển trạng thái, kết hợp kiểm tra phép tính (thành tiền = đơn giá × số lượng; tổng tiền = tổng thành tiền các dòng).

| Trạng thái hiện tại | Sự kiện | Trạng thái mới | Kết quả quan sát trên `prod` |
|---|---|---|---|
| Giỏ rỗng | Thêm sản phẩm | Có hàng | Thông báo "Product added to shopping cart.", số trên biểu tượng giỏ tăng |
| Có hàng | Đổi số lượng | Có hàng | Thông báo "Product quantity updated.", thành tiền và tổng tiền cập nhật |
| Có hàng, từ 2 dòng | Xóa một dòng | Có hàng | Thông báo "Product deleted." |
| Có hàng, 1 dòng | Xóa dòng cuối | Giỏ rỗng | Hiện "The cart is empty. Nothing to display." |

Số trên biểu tượng giỏ là **tổng số lượng** sản phẩm, không phải số dòng.

| Mã | Điều kiện | Test case | Kết quả mong đợi | Mức | Tự động |
|---|---|---|---|---|---|
| TC-CART-01 `@smoke` | C-CART-01 | Giỏ rỗng. Mở trang chi tiết một sản phẩm còn hàng, bấm "Add to cart" | Hiện "Product added to shopping cart.". Số trên biểu tượng giỏ là 1. Giỏ có 1 dòng: đúng tên, đơn giá bằng giá ở trang chi tiết, số lượng 1 | UI | Có |
| TC-CART-02 | C-CART-01 | `POST /carts`, sau đó `POST /carts/{id}` với `product_id` và `quantity: 1`, rồi `GET /carts/{id}` | Lần lượt trả 201, 200. Giỏ có sản phẩm đó với số lượng 1 | API | Có |
| TC-CART-03 | C-CART-02 | Thêm sản phẩm A (số lượng 2) và sản phẩm B (số lượng 1) | Thành tiền A = 2 × đơn giá A. Thành tiền B = đơn giá B. Tổng tiền = A + B. Số trên biểu tượng giỏ là 3 | UI | Có |
| TC-CART-04 | C-CART-03 | Thêm cùng một sản phẩm 2 lần, mỗi lần số lượng 1 | Giỏ có 1 dòng, số lượng 2, thành tiền = 2 × đơn giá. Số trên biểu tượng giỏ là 2 | UI | Có |
| TC-CART-05 | C-CART-04 | Giỏ có 1 dòng số lượng 1. Đổi số lượng thành 3 | Hiện "Product quantity updated.". Thành tiền = 3 × đơn giá. Tổng tiền và số trên biểu tượng giỏ cập nhật | UI | Có |
| TC-CART-06 | C-CART-04 | `PUT /carts/{id}/product/quantity` với số lượng 3 | 200. `GET /carts/{id}` trả số lượng 3 | API | Có |
| TC-CART-07 | C-CART-05 | Giỏ có 2 dòng. Xóa một dòng | Hiện "Product deleted.". Còn 1 dòng. Tổng tiền = thành tiền của dòng còn lại. Số trên biểu tượng giỏ giảm | UI | Có |
| TC-CART-08 | C-CART-05 | Giỏ có 1 dòng. Xóa dòng đó | Hiện "The cart is empty. Nothing to display.". Biểu tượng giỏ không còn số | UI | Có |

### 5.4. Thanh toán (CHK)

**Kỹ thuật:** chuyển trạng thái cho các bước thanh toán, bảng quyết định cho phương thức thanh toán, phân vùng tương đương cho các trường bắt buộc.

#### 5.4.1. Chuyển trạng thái

| Từ | Sự kiện | Đến | Ghi chú |
|---|---|---|---|
| S1. Giỏ hàng | Bấm "Proceed to checkout" | S2. Sign in | |
| S2. Sign in | Đăng nhập | S3. Địa chỉ | |
| S2. Sign in | "Continue as Guest": nhập email, tên, họ, sau đó bấm "Proceed to checkout" | S3. Địa chỉ | Trang hiện "Continuing as guest: <tên> (<email>)" |
| S3. Địa chỉ | Điền đủ 6 trường, bấm "Proceed to checkout" | S4. Thanh toán | Nút bị vô hiệu khi còn trường trống |
| S4. Thanh toán | Chọn phương thức, nhập dữ liệu hợp lệ, bấm "Check payment" | S5. Đã kiểm tra thanh toán | Hiện "Payment was successful", nút đổi thành "Confirm" |
| S5. Đã kiểm tra thanh toán | Bấm "Confirm" | S6. Đặt hàng xong | Gửi `POST /invoices` (user) hoặc `POST /invoices/guest` (khách). Thông báo sau khi đặt hàng: cần xác nhận |

Chuyển trạng thái **không hợp lệ:** S3 → S4 khi còn trường trống, và S4 → S5 khi chưa chọn phương thức thanh toán. Cả hai trường hợp đều bị chặn vì nút bị vô hiệu.

#### 5.4.2. Bảng quyết định cho phương thức thanh toán

| Quy tắc | Phương thức | Các trường chi tiết | Nút "Check payment" | Kết quả mong đợi |
|---|---|---|---|---|
| R1 | Chưa chọn | | Vô hiệu | |
| R2 | Bank Transfer | Đủ, hợp lệ | Bấm được | "Payment was successful" |
| R3 | Bank Transfer | Để trống | Vô hiệu | |
| R4 | Cash on Delivery | Không có trường | Bấm được | "Payment was successful" |
| R5 | Credit Card | Đủ, hợp lệ | Bấm được | "Payment was successful" |
| R6 | Credit Card | Sai định dạng | Vô hiệu | "Invalid card number format.", "Expiration date must be in the future.", "CVV must be 3 or 4 digits." |
| R7 | Credit Card | Để trống | Mong đợi: vô hiệu | Trên `prod`: bấm được, hiện "Unknown error" (B-09) |
| R8 | Buy Now Pay Later | Đã chọn số kỳ (3, 6, 9 hoặc 12) | Bấm được | "Payment was successful" |
| R9 | Buy Now Pay Later | Chưa chọn số kỳ | Vô hiệu | |
| R10 | Gift Card | Mã thẻ 16 chữ hoặc số, mã xác thực 4 chữ hoặc số | Bấm được | "Payment was successful" (cần xác nhận) |
| R11 | Gift Card | Sai định dạng | | "Please enter a valid gift card number: exactly 16 letters and/or digits.", "Please enter a valid validation code: exactly 4 letters and/or digits." |
| R12 | Gift Card | Để trống | Vô hiệu | |

**Dữ liệu hợp lệ cho từng phương thức:**

| Phương thức | Dữ liệu |
|---|---|
| Bank Transfer | Tên ngân hàng `Test Bank`, tên tài khoản `Qa Design`, số tài khoản `123456789` |
| Credit Card | Số thẻ `1111-1111-1111-1111` (16 số, có dấu gạch ngang), ngày hết hạn dạng `MM/YYYY` ở tương lai, CVV `123`, tên chủ thẻ `Qa Design` |
| Buy Now Pay Later | `3` kỳ |
| Gift Card | Mã thẻ 16 ký tự chữ và số, mã xác thực 4 ký tự (cần xác nhận một bộ dữ liệu được chấp nhận) |

#### 5.4.3. Test case

| Mã | Điều kiện | Test case | Kết quả mong đợi | Mức | Tự động |
|---|---|---|---|---|---|
| TC-CHK-01 `@smoke` | C-CHK-02, C-CHK-05 | Khách: thêm 1 sản phẩm → "Continue as Guest" (email duy nhất) → địa chỉ hợp lệ → Cash on Delivery → "Check payment" → "Confirm" | Sau "Check payment": hiện "Payment was successful", nút đổi thành "Confirm". Sau "Confirm": đặt hàng thành công, có số hóa đơn (thông báo cần xác nhận). Tổng tiền hóa đơn bằng tổng tiền giỏ | UI | Có |
| TC-CHK-02 | C-CHK-01, C-CHK-05 | User đã đăng nhập (tài khoản tự tạo): thêm 2 sản phẩm → địa chỉ hợp lệ → Bank Transfer → "Check payment" → "Confirm" | Đặt hàng thành công. Trang "My invoices" có hóa đơn mới, tổng tiền bằng tổng tiền giỏ | UI, API | Có |
| TC-CHK-03 | C-CHK-03 | Tới bước 4, lần lượt dùng R2, R4, R5, R8, R10 với dữ liệu hợp lệ, bấm "Check payment". **Không** bấm "Confirm" | Mỗi phương thức đều hiện "Payment was successful" và nút "Confirm". Không tạo hóa đơn | UI | Có |
| TC-CHK-04 | C-CHK-03 | `POST /payment/check` với dữ liệu hợp lệ của 5 phương thức | 200, body `{"message": "Payment was successful"}` | API | Có |
| TC-CHK-05 | C-CHK-04 | Bước 2: chọn "Continue as Guest", để trống rồi bấm nút | Hiện "Email is required", "First name is required", "Last name is required" | UI | Có |
| TC-CHK-06 | C-CHK-04 | Bước 3: để trống cả 6 trường; sau đó điền đủ | Khi còn trống: nút "Proceed to checkout" bị vô hiệu. Khi điền đủ: bấm được | UI | Có |
| TC-CHK-07 | C-CHK-04 | Bước 4: lần lượt R1, R3, R9, R12 | Nút "Check payment" bị vô hiệu | UI | Có |
| TC-CHK-08 | C-CHK-04 | Bước 4: R7 (Credit Card, để trống mọi trường) | Nút bị vô hiệu như các phương thức khác, hoặc hiện lỗi cho từng trường. **Dự kiến fail** vì B-09 | UI | Có, dùng `test.fail()` |
| TC-CHK-09 | C-CHK-04 | `POST /payment/check` thiếu trường chi tiết, với 4 bộ: Bank Transfer, Credit Card, Buy Now Pay Later, Gift Card | 422. `errors` có đúng các trường bị thiếu, ví dụ `payment_details.bank_name` | API | Có |

---

## 6. Test case P2

| Mã | Điều kiện | Test case | Kết quả mong đợi | Mức | Tự động |
|---|---|---|---|---|---|
| TC-LOGIN-07 | C-LOGIN-04 | Đăng nhập với email `not-an-email` | Hiện lỗi định dạng email (nội dung cần xác nhận). Không gửi `POST /users/login` | UI | Có |
| TC-LOGIN-08 | C-LOGIN-05 | Đăng nhập bằng tài khoản admin trên `stage` | Chuyển tới `/#/admin/dashboard`. Menu admin `nav-admin-menu` hiện ra | UI | Có, tạm chỉ chạy trên `stage` (T-01) |
| TC-LOGIN-09 | C-LOGIN-06 | Tài khoản tự tạo: đăng nhập sai liên tiếp nhiều lần, sau đó đăng nhập đúng | Khi đã bị khóa: API trả 423, đăng nhập đúng cũng bị từ chối | API | **Không** (tạm thời): chưa biết số lần sai để bị khóa và thời gian khóa. Tìm hiểu thủ công trước |
| TC-LOGIN-10 | C-LOGIN-07 | Đã đăng nhập, mở menu, bấm "Sign out" | Chuyển tới `/auth/login`. Không còn `nav-menu`, hiện lại "Sign in" | UI | Có |
| TC-LOGIN-11 | C-LOGIN-07 | Lấy token, gọi `GET /users/logout`, sau đó gọi `GET /users/me` bằng token cũ | Lệnh logout thành công. `/users/me` trả 401 (cần xác nhận) | API | Có |
| TC-REG-09 | C-REG-05 | Giao diện: nhập email `not-an-email` | Hiện "Email format is invalid" | UI | Có |
| TC-REG-10 | C-REG-05 | API: đăng ký với email `not-an-email`, các trường khác hợp lệ | Mong đợi 422 với lỗi email. **Dự kiến fail** vì B-07 | API | **Không**: mỗi lần chạy sẽ tạo một tài khoản có email sai trên database dùng chung. Kiểm tra thủ công một lần và viết bug report |
| TC-REG-11 | C-REG-06 | API: lần lượt từng trường ở độ dài max + 1 (theo bảng độ dài ở mục 4.2 của file 02). Sau đó một request có mọi trường ở đúng độ dài max | Max + 1: 422 với lỗi cho đúng trường đó. Max: đăng ký thành công | API | Có. Gộp các giá trị max hợp lệ vào một request để chỉ tạo một tài khoản |
| TC-REG-12 | C-REG-07 | Ngày sinh sai định dạng (`01/01/2000`); tuổi 17, 18, 74, 75 tính từ ngày chạy test | Sai định dạng: "Please enter a valid date in YYYY-MM-DD format." 17 tuổi: 422 "Customer must be 18 years old." 75 tuổi: 422 "Customer must be younger than 75 years old." 18 và 74 tuổi: hợp lệ. Cách tính biên đúng ngày sinh nhật: cần xác nhận | UI, API | Có |
| TC-CART-09 | C-CART-06 | Trong giỏ, đổi số lượng thành 0 | Số lượng tự về 1 (giao diện gửi `quantity: 1`). Thành tiền bằng đơn giá | UI | Có |
| TC-CART-10 | C-CART-06 | `PUT /carts/{id}/product/quantity` với 0, -1, 1000 | 422 (giới hạn cụ thể cần xác nhận) | API | Có |
| TC-CART-11 | C-CART-07 | Thêm 2 sản phẩm, tải lại trang giỏ hàng | Giỏ giữ nguyên các dòng, số lượng và tổng tiền | UI | Có |
| TC-CHK-10 | C-CHK-06 | Credit Card: số thẻ `abc`, hết hạn `01/2020`, CVV `1` | Hiện "Invalid card number format.", "Expiration date must be in the future.", "CVV must be 3 or 4 digits.". Nút "Check payment" bị vô hiệu | UI | Có |
| TC-CHK-11 | C-CHK-06 | `POST /payment/check` Credit Card với 4 bộ: hết hạn ở quá khứ, số thẻ sai định dạng, CVV sai, tháng 13 | 422. Ví dụ: "The payment details.expiration date field must be a date after today.", "The payment details.credit card number field format is invalid.", "The payment details.expiration date field must match the format m/Y." | API | Có |
| (đã phủ) | C-CHK-07 | Đã phủ bởi TC-CHK-06 và TC-CHK-07: nút sang bước sau bị vô hiệu khi bước hiện tại chưa xong | | | |
| TC-CHK-12 | C-CHK-08 | Đặt hàng thành công (như TC-CHK-01), sau đó mở lại giỏ hàng | Giỏ rỗng, biểu tượng giỏ không còn số (cần xác nhận) | UI | Có |
| TC-PLIST-01 | C-PLIST-01 | Mở trang chủ | Có 9 sản phẩm. Mỗi sản phẩm có tên, giá, ảnh | UI | Có |
| TC-PLIST-02 | C-PLIST-02 | Bấm sang trang 2, sau đó bấm « để quay lại | Trang 2 có các sản phẩm khác trang 1 (so sánh id). Quay lại thì giống trang 1. Không assert tổng số trang (T-03) | UI | Có |
| TC-PLIST-03 | C-PLIST-03 | Tìm qua API một sản phẩm có `in_stock = false`, mở sản phẩm đó trên giao diện | Hiện "Out of stock". Nút "Add to cart" và ô số lượng bị vô hiệu | UI, API | Có. Nếu lúc chạy không có sản phẩm hết hàng thì bỏ qua test (`test.skip`) và ghi lý do |
| TC-SEARCH-01 `@smoke` | C-SEARCH-01 | Tìm "hammer" | Hiện "Searched for: hammer". Tên mọi sản phẩm hiển thị đều chứa "hammer" (không phân biệt chữ hoa, chữ thường) | UI | Có |
| TC-SEARCH-02 | C-SEARCH-01 | `GET /products/search?q=hammer` và `q=HAMMER` | Hai kết quả giống nhau. Mọi `name` đều chứa "hammer" | API | Có |
| TC-SEARCH-03 | C-SEARCH-02 | Tìm một chuỗi ngẫu nhiên không có trong tên sản phẩm nào | Hiện "There are no products found." và "0 products found for '<từ khóa>'" | UI | Có |
| TC-FILTER-01 | C-FILTER-01 | Chọn danh mục con "Hammer" | Mọi sản phẩm hiển thị thuộc danh mục Hammer (đối chiếu API với `by_category`) | UI, API | Có |
| TC-FILTER-02 | C-FILTER-02 | Chọn danh mục cha "Hand Tools" | Mọi danh mục con được chọn theo. Kết quả gồm sản phẩm của các danh mục con | UI | Có |
| TC-FILTER-03 | C-FILTER-03 | Chọn một thương hiệu (lấy từ API lúc chạy, không viết cứng) | Mọi sản phẩm hiển thị thuộc thương hiệu đó | UI, API | Có |
| TC-FILTER-04 | C-FILTER-04 | Chọn một danh mục và một thương hiệu | Mọi sản phẩm hiển thị thỏa cả hai điều kiện | UI, API | Có |
| TC-FILTER-05 | C-FILTER-05 | `GET /products?between=price,<p>,<p>`, với p là giá của một sản phẩm có sẵn | Sản phẩm có giá đúng bằng p nằm trong kết quả, tức là biên được tính vào khoảng. Kiểm tra qua API vì thanh trượt khó điều khiển chính xác | API | Có |
| TC-SORT-01 | C-SORT-01 | Chọn "Price (Low - High)", sau đó chọn "Price (High - Low)" | Giá trên trang tăng dần, sau đó giảm dần | UI | Có |
| TC-SORT-02 | C-SORT-02 | Chọn "Name (A - Z)", sau đó chọn "Name (Z - A)" | Tên sắp xếp đúng thứ tự chữ cái. Cách so sánh (có phân biệt chữ hoa, chữ thường không): cần xác nhận | UI | Có |
| TC-PDETAIL-01 | C-PDETAIL-01 | Từ danh sách, mở một sản phẩm | Tên và giá ở trang chi tiết khớp với danh sách và với `GET /products/{id}` | UI, API | Có |
| TC-PDETAIL-02 | C-PDETAIL-02 | Ô số lượng: bấm − khi đang là 1; bấm + khi đang là 99; nhập tay 0 và 100 | Giá trị không xuống dưới 1 và không vượt quá 99 (cách xử lý khi nhập tay: cần xác nhận) | UI | Có |
| TC-ACC-01 | C-ACC-01 | Tài khoản tự tạo: sửa tên và số điện thoại, bấm "Update Profile", sau đó tải lại trang | Có thông báo thành công (cần xác nhận). Giá trị mới vẫn còn sau khi tải lại | UI | Có |
| TC-ACC-02 | C-ACC-02 | Tài khoản tự tạo: đổi mật khẩu, đăng xuất, đăng nhập bằng mật khẩu mới | Đăng nhập bằng mật khẩu mới thành công. Mật khẩu cũ bị từ chối | UI, API | Có |
| TC-ACC-03 | C-ACC-03 | Đổi mật khẩu với 2 bộ: sai mật khẩu hiện tại; mật khẩu nhập lại không khớp | Hiện lỗi, mật khẩu không đổi (nội dung lỗi cần xác nhận) | UI | Có |
| TC-INV-01 | C-INV-01 | Tạo hóa đơn qua API (giỏ hàng + `POST /invoices`), sau đó mở "My invoices" | Có hóa đơn mới với đúng tổng tiền | UI, API | Có |
| TC-INV-02 | C-INV-02 | Mở chi tiết hóa đơn vừa tạo | Hiện đúng sản phẩm, số lượng, địa chỉ, phương thức thanh toán, tổng tiền | UI | Có |
| TC-AUTHZ-01 | C-AUTHZ-01 | Chưa đăng nhập, mở `/account` | Chuyển tới `/auth/login` | UI | Có |
| TC-AUTHZ-02 | C-AUTHZ-02 | User thường mở `/admin/dashboard` | Chuyển tới `/auth/login` | UI | Có |
| TC-AUTHZ-03 | C-AUTHZ-03 | Gọi `GET /users/me`, `GET /invoices`, `GET /favorites` mà không gửi token | 401 | API | Có |
| TC-AUTHZ-04 | C-AUTHZ-04 | Dùng token của user thường gọi `DELETE /products/{id}` với một id **không tồn tại** | 401 hoặc 403. Dùng id không tồn tại để nếu phân quyền có lỗi thì cũng không xóa mất dữ liệu thật. Nếu nhận 404 thì chưa kết luận được | API | Có |
| TC-AUTHZ-05 | C-AUTHZ-05 | User A tạo hóa đơn. User B (một tài khoản tự tạo khác) gọi `GET /invoices/{id của A}` | 403 hoặc 404 (cần xác nhận). Không trả dữ liệu hóa đơn của A | API | Có |

---

## 7. Bộ smoke

Bộ smoke kiểm tra nhanh các luồng chính sau mỗi lần push:

| Mã | Luồng |
|---|---|
| TC-LOGIN-01 | Đăng nhập |
| TC-REG-02 | Đăng ký qua API |
| TC-SEARCH-01 | Tìm kiếm |
| TC-CART-01 | Thêm vào giỏ |
| TC-CHK-01 | Khách đặt hàng |

---

## 8. Tổng hợp độ phủ

| Ưu tiên | Số điều kiện | Điều kiện đã có test case | Số test case | Tự động |
|---|---|---|---|---|
| P1 | 17 | 17 | 31 | 31, trong đó 2 dự kiến fail (TC-REG-08, TC-CHK-08) |
| P2 | 36 | 36 | 40 | 38, trong đó TC-LOGIN-08 tạm chỉ chạy trên `stage`. Không tự động: TC-LOGIN-09, TC-REG-10 |
| P3 | 30 | 0 | 0 | Chưa thiết kế |

---

## Tài liệu liên quan

- [00-test-object.md](00-test-object.md): thông tin về ứng dụng được kiểm thử
- [01-test-plan.md](01-test-plan.md): kế hoạch kiểm thử
- [02-test-analysis.md](02-test-analysis.md): tính năng và điều kiện kiểm thử
