# Phân tích kiểm thử: Toolshop

*Cập nhật ngày 02/12/2026. Bản nháp.*

## 1. Mục đích

Tài liệu này trả lời câu hỏi **"kiểm thử cái gì"**:

- Liệt kê các tính năng kiểm thử được (testable feature).
- Với mỗi tính năng, liệt kê các điều kiện kiểm thử (test condition) kèm mức ưu tiên.
- Ghi lại những chỗ cơ sở kiểm thử (test basis) mâu thuẫn hoặc thiếu, và những khó khăn khi kiểm thử (testability).

Đây là đầu vào cho `03-test-design.md`. Bối cảnh, phạm vi và cách tiếp cận xem ở [01-test-plan.md](01-test-plan.md).

---

## 2. Cơ sở kiểm thử đã dùng

| Nguồn | Nội dung | Ngày xem |
|---|---|---|
| Giao diện bản `prod` | Dùng thử với vai trò khách và user (tài khoản mặc định) | 02/12/2026 |
| Giao diện bản `stage` (with-bugs) | Khu vực admin, vì tài khoản admin trên `prod` không đăng nhập được (xem T-01) | 02/12/2026 |
| File OpenAPI của `prod` | `https://api.practicesoftwaretesting.com/docs?api-docs.json` (Toolshop API 5.0.0) | 02/12/2026 |
| [00-test-object.md](00-test-object.md) | Môi trường, tài khoản, lưu ý về dữ liệu | |

- Khi dùng thử, chỉ xem và điền form, **không tạo đơn hàng** trên database dùng chung.
- Hành vi quan sát trên `prod` được dùng làm kết quả mong đợi (xem mục 2 của test plan).
- Khu vực admin chỉ quan sát được trên `stage`, nên có thể lẫn bug cài sẵn của bản with-bugs.

---

## 3. Tính năng kiểm thử được

**Ưu tiên** lấy theo mục 5.5 của test plan. Những tính năng mới tìm thấy (đánh dấu **mới**) được mình đề xuất mức ưu tiên; mục 5 của `00-test-object.md` chưa có các tính năng này.

| Mã | Tính năng | Người dùng | Trang (`prod`) | API chính | Ưu tiên | Xác nhận |
|---|---|---|---|---|---|---|
| LOGIN | Đăng nhập, đăng xuất | User, admin | `/auth/login` | `POST /users/login`, `GET /users/logout` | P1 | `prod` |
| REG | Đăng ký | Khách | `/auth/register` | `POST /users/register` | P1 | `prod` |
| CART | Giỏ hàng | Khách, user | `/checkout` (bước 1) | `/carts` | P1 | `prod` |
| CHK | Thanh toán | Khách, user | `/checkout` (bước 2–4) | `/payment/check`, `/invoices`, `/invoices/guest` | P1 | `prod`, chưa đi tới bước cuối |
| PLIST | Danh sách sản phẩm, phân trang | Khách | `/` | `/products` | P2 | `prod` |
| SEARCH | Tìm kiếm | Khách | `/` | `/products/search` | P2 | `prod` |
| FILTER | Lọc theo danh mục, thương hiệu, khoảng giá, sản phẩm thân thiện môi trường (eco-friendly) | Khách | `/` | `/products` | P2 | `prod` |
| SORT | Sắp xếp | Khách | `/` | `/products` | P2 | `prod` |
| PDETAIL | Chi tiết sản phẩm | Khách | `/product/<id>` | `/products/{id}`, `/products/{id}/related` | P2 | `prod` |
| ACC | Trang tài khoản: hồ sơ (profile), đổi mật khẩu | User | `/account`, `/account/profile` | `/users/me`, `/users/{id}`, `/users/change-password` | P2 | `prod` |
| INV | Hóa đơn của user | User | `/account/invoices` | `/invoices` | P2 | `prod` |
| FAV | Sản phẩm yêu thích (**mới**) | User | `/account/favorites` | `/favorites` | P3 | `prod` |
| CMP | So sánh sản phẩm (**mới**) | Khách | `/` | Chưa rõ | P3 | `prod` |
| CON | Form liên hệ, tin nhắn của user | Khách, user | `/contact`, `/account/messages` | `/messages` | P3 | `prod` |
| RENT | Sản phẩm cho thuê (**mới**) | Khách | `/rentals` | `/products?is_rental=...` | P3 | `prod` |
| ADM | Admin: thương hiệu, danh mục, sản phẩm, đơn hàng, người dùng, tin nhắn, báo cáo | Admin | `/admin/...` | Nhiều nhóm | P3 | Chỉ trên `stage` |
| AUTHZ | Phân quyền: chưa đăng nhập, user, admin | Tất cả | | Các API cần token | P2 | Theo OpenAPI |

Những tính năng tìm thấy nhưng đề xuất **để ngoài phạm vi** được liệt kê ở mục 5.

---

## 4. Điều kiện kiểm thử

- **Mã điều kiện:** `C-<mã tính năng>-<số>`. Test case trong `03-test-design.md` sẽ ghi lại mã này để truy vết.
- **Nguồn:** điều kiện được rút ra từ giao diện (UI), từ OpenAPI (API), hay từ cả hai.
- Phần **"Quan sát"** ghi hành vi thấy trên `prod`. Đây là căn cứ cho kết quả mong đợi.

### 4.1. Đăng nhập (LOGIN), P1

**Quan sát:**

- Form gồm email, mật khẩu và nút Login. Có link sang trang đăng ký, trang quên mật khẩu, và nút "Sign in with Google".
- Bấm Login khi để trống: hiện "Email is required", "Password is required".
- Email không tồn tại: hiện "Invalid email or password", API trả 401.
- Đăng nhập đúng bằng user: menu tài khoản (`nav-menu`) hiện tên người dùng.
- Đăng nhập đúng bằng admin (trên `stage`): chuyển tới `/admin/dashboard`, menu admin là `nav-admin-menu`.
- Theo OpenAPI, `POST /users/login` trả 200 kèm `access_token`, 401 khi sai thông tin, 403 khi tài khoản bị vô hiệu hóa, **423 khi tài khoản bị khóa vì đăng nhập sai quá nhiều lần**.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-LOGIN-01 | Đăng nhập đúng bằng tài khoản user | P1 | UI, API |
| C-LOGIN-02 | Đăng nhập sai: sai mật khẩu, email không tồn tại | P1 | UI, API |
| C-LOGIN-03 | Để trống email, mật khẩu | P1 | UI |
| C-LOGIN-04 | Email sai định dạng | P2 | UI |
| C-LOGIN-05 | Đăng nhập đúng bằng tài khoản admin, vào khu vực admin | P2 | UI |
| C-LOGIN-06 | Tài khoản bị khóa sau nhiều lần đăng nhập sai (423) | P2 | API |
| C-LOGIN-07 | Đăng xuất: menu tài khoản biến mất, token cũ không dùng được nữa | P2 | UI, API |

### 4.2. Đăng ký (REG), P1

**Quan sát:**

- Giao diện có 12 trường, tất cả đều bắt buộc: họ, tên, ngày sinh (`YYYY-MM-DD`), quốc gia, postcode, số nhà, đường, thành phố, bang, điện thoại, email, mật khẩu.
- Có tra cứu địa chỉ: chọn quốc gia, nhập postcode và số nhà, trang tự điền đường, thành phố, bang.
- Hướng dẫn về mật khẩu: ít nhất 8 ký tự, có chữ hoa và chữ thường, có ít nhất 1 số, có ít nhất 1 ký tự đặc biệt.
- Email sai định dạng: hiện "Email format is invalid".
- Theo OpenAPI:
  - Chỉ bắt buộc 4 trường: `first_name`, `last_name`, `email`, `password`. Mật khẩu tối thiểu 8 ký tự.
  - Độ dài tối đa: `first_name` 40, `last_name` 20, `email` 256, `phone` 24, `street` 70, `city`/`state`/`country` 40, `postal_code` 10, `house_number` 10.
  - Mã trả về: 201, 409, 422.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-REG-01 | Đăng ký thành công với dữ liệu hợp lệ, sau đó đăng nhập được bằng tài khoản mới | P1 | UI, API |
| C-REG-02 | Để trống từng trường bắt buộc | P1 | UI, API |
| C-REG-03 | Đăng ký bằng email đã tồn tại | P1 | UI, API |
| C-REG-04 | Quy tắc mật khẩu: độ dài (biên 7 và 8 ký tự), thiếu chữ hoa, thiếu chữ thường, thiếu số, thiếu ký tự đặc biệt | P1 | UI, API |
| C-REG-05 | Email sai định dạng | P2 | UI, API |
| C-REG-06 | Độ dài tối đa của từng trường (biên max và max + 1) | P2 | API |
| C-REG-07 | Ngày sinh sai định dạng | P2 | UI |
| C-REG-08 | Tra cứu postcode tự điền địa chỉ | P3 | UI |

### 4.3. Giỏ hàng (CART), P1

**Quan sát:**

- Bấm "Add to cart" ở trang chi tiết: hiện thông báo "Product added to shopping cart.", số trên biểu tượng giỏ hàng tăng lên. API gọi `POST /carts` (tạo giỏ) rồi `POST /carts/{id}` (thêm sản phẩm).
- Bước 1 của `/checkout` hiển thị tên sản phẩm, ô số lượng, đơn giá, thành tiền của từng dòng, tổng tiền, nút "Continue Shopping" và "Proceed to checkout".
- API có thêm: đổi số lượng (`PUT /carts/{id}/product/quantity`), xóa sản phẩm, xóa cả giỏ. OpenAPI có mã 422 cho thao tác thêm sản phẩm và đổi số lượng, nhưng không ghi khi nào trả 422.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-CART-01 | Thêm 1 sản phẩm: có thông báo, số trên biểu tượng giỏ tăng, sản phẩm có trong giỏ | P1 | UI, API |
| C-CART-02 | Thêm nhiều sản phẩm khác nhau: tổng tiền bằng tổng thành tiền các dòng | P1 | UI |
| C-CART-03 | Thêm cùng một sản phẩm hai lần | P1 | UI, API |
| C-CART-04 | Đổi số lượng trong giỏ: thành tiền và tổng tiền cập nhật | P1 | UI, API |
| C-CART-05 | Xóa sản phẩm khỏi giỏ: tổng tiền cập nhật, giỏ rỗng hiển thị đúng | P1 | UI, API |
| C-CART-06 | Số lượng không hợp lệ: 0, số âm, số rất lớn | P2 | UI, API |
| C-CART-07 | Giỏ hàng vẫn còn sau khi tải lại trang | P2 | UI |

### 4.4. Thanh toán (CHK), P1

**Quan sát:**

- Có 4 bước: Cart → Sign in → Billing Address → Payment.
- Bước 2 có hai lựa chọn: đăng nhập, hoặc "Continue as Guest" (nhập email, tên, họ).
- Bước 3 gồm quốc gia, postcode, số nhà, đường, thành phố, bang, đều bắt buộc. Có tra cứu postcode như ở trang đăng ký.
- Bước 4 có 5 phương thức thanh toán: Bank Transfer, Cash on Delivery, Credit Card, Buy Now Pay Later, Gift Card. Nút cuối là "Check payment".
- Theo OpenAPI, mỗi phương thức cần các trường khác nhau:

| Phương thức | Trường cần nhập |
|---|---|
| Bank Transfer | `bank_name`, `account_name`, `account_number` |
| Cash on Delivery | Không có |
| Credit Card | `credit_card_number`, `expiration_date`, `cvv`, `card_holder_name` |
| Buy Now Pay Later | `monthly_installments` |
| Gift Card | `gift_card_number`, `validation_code` |

- User đã đăng nhập tạo hóa đơn bằng `POST /invoices` (cần token). Khách dùng `POST /invoices/guest`.
- Lần dùng thử này chưa bấm "Check payment" và chưa tạo đơn.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-CHK-01 | User đã đăng nhập thanh toán thành công, hóa đơn xuất hiện ở "My invoices" | P1 | UI, API |
| C-CHK-02 | Khách thanh toán thành công (Continue as Guest) | P1 | UI, API |
| C-CHK-03 | Mỗi phương thức thanh toán: nhập đủ và đúng các trường của phương thức đó | P1 | UI, API |
| C-CHK-04 | Để trống trường bắt buộc ở bước địa chỉ và bước thanh toán | P1 | UI, API |
| C-CHK-05 | Tổng tiền của hóa đơn khớp với tổng tiền trong giỏ | P1 | UI, API |
| C-CHK-06 | Dữ liệu thẻ không hợp lệ: số thẻ sai, ngày hết hạn đã qua, CVV sai | P2 | UI, API |
| C-CHK-07 | Không sang được bước sau khi bước trước chưa xong | P2 | UI |
| C-CHK-08 | Giỏ hàng trống sau khi đặt hàng thành công | P2 | UI |
| C-CHK-09 | Quay lại bước trước vẫn giữ dữ liệu đã nhập | P3 | UI |

### 4.5. Danh sách sản phẩm (PLIST), P2

**Quan sát:**

- Mỗi trang có 9 sản phẩm (API trả `per_page: 9`).
- Mỗi sản phẩm hiển thị tên, giá và nhãn CO₂ (A–E). Sản phẩm hết hàng có nhãn "Out of stock".
- Phân trang có nút «, », và các số trang.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-PLIST-01 | Trang chủ hiển thị danh sách sản phẩm với tên, giá, ảnh | P2 | UI |
| C-PLIST-02 | Chuyển trang: trang tiếp, trang trước, chọn số trang | P2 | UI, API |
| C-PLIST-03 | Sản phẩm hết hàng hiển thị nhãn "Out of stock" | P2 | UI, API |

### 4.6. Tìm kiếm (SEARCH), P2

**Quan sát:**

- Có ô tìm kiếm, nút Search và nút X để xóa.
- Tìm "hammer": hiện "Searched for: hammer". Tên của 6 kết quả đầu tiên đều chứa "Hammer".
- Tìm từ không có kết quả: hiện "There are no products found." và "0 products found for '<từ khóa>'".
- API `/products/search` bắt buộc tham số `q`.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-SEARCH-01 | Tìm từ khóa có kết quả: các sản phẩm trả về đều khớp từ khóa | P2 | UI, API |
| C-SEARCH-02 | Tìm từ khóa không có kết quả: hiện thông báo | P2 | UI |
| C-SEARCH-03 | Nút X xóa từ khóa, danh sách trở lại như ban đầu | P3 | UI |
| C-SEARCH-04 | Từ khóa viết hoa hoặc viết thường | P3 | UI, API |
| C-SEARCH-05 | Từ khóa có ký tự đặc biệt; gọi API mà không có `q` | P3 | API |

### 4.7. Lọc (FILTER), P2

**Quan sát:**

- Danh mục hiển thị dạng cây:
  - Hand Tools: Hammer, Hand Saw, Wrench, Screwdriver, Pliers, Chisels, Measures
  - Power Tools: Grinder, Sander, Saw, Drill
  - Other: Tool Belts, Storage Solutions, Workbench, Safety Gear, Fasteners
- Có lọc theo thương hiệu, thanh trượt khoảng giá, và ô "Show only eco-friendly products".
- API dùng các tham số `by_category`, `by_brand`, `between=price,<min>,<max>`, `is_rental`.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-FILTER-01 | Lọc theo một danh mục con: chỉ hiện sản phẩm thuộc danh mục đó | P2 | UI, API |
| C-FILTER-02 | Lọc theo danh mục cha | P2 | UI |
| C-FILTER-03 | Lọc theo thương hiệu | P2 | UI, API |
| C-FILTER-04 | Kết hợp danh mục và thương hiệu | P2 | UI, API |
| C-FILTER-05 | Khoảng giá: sản phẩm có giá đúng bằng giá trị biên | P2 | UI, API |
| C-FILTER-06 | Chỉ hiện sản phẩm eco-friendly | P3 | UI, API |
| C-FILTER-07 | Bỏ chọn bộ lọc: danh sách trở lại như ban đầu | P3 | UI |

### 4.8. Sắp xếp (SORT), P2

**Quan sát:**

- Có 6 cách sắp xếp: Name (A - Z), Name (Z - A), Price (High - Low), Price (Low - High), CO₂ Rating (A - E), CO₂ Rating (E - A).
- Sắp xếp giá thấp đến cao: 9 giá đầu tiên tăng dần ($3.55, $3.95, $4.65...). URL không đổi khi đổi cách sắp xếp.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-SORT-01 | Sắp xếp theo giá tăng dần và giảm dần | P2 | UI, API |
| C-SORT-02 | Sắp xếp theo tên A–Z và Z–A | P2 | UI, API |
| C-SORT-03 | Sắp xếp theo nhãn CO₂ | P3 | UI |
| C-SORT-04 | Thứ tự vẫn đúng khi sang trang 2 | P3 | UI, API |
| C-SORT-05 | Sắp xếp kết hợp với bộ lọc | P3 | UI |

### 4.9. Chi tiết sản phẩm (PDETAIL), P2

**Quan sát:**

- Trang gồm tên, đơn giá, nhãn CO₂, mô tả, bảng thông số (Specifications) và sản phẩm liên quan.
- Ô số lượng có nút − và +, giá trị nhỏ nhất 1, lớn nhất 99.
- Có các nút "Add to cart", "Add to favourites", "Compare".

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-PDETAIL-01 | Tên, giá khớp với danh sách sản phẩm và API | P2 | UI, API |
| C-PDETAIL-02 | Số lượng: nút +/−, giá trị biên 1 và 99, giá trị ngoài biên 0 và 100 | P2 | UI |
| C-PDETAIL-03 | Sản phẩm liên quan hiển thị và mở được | P3 | UI, API |
| C-PDETAIL-04 | Bảng thông số hiển thị đúng | P3 | UI, API |

### 4.10. Trang tài khoản (ACC), P2

**Quan sát:**

- Menu tài khoản gồm: My account, My favorites, My profile, My invoices, My messages, Sign out.
- Trang profile có:
  - phần cập nhật thông tin: tên, họ, email, điện thoại, địa chỉ, nút "Update Profile"
  - phần đổi mật khẩu: mật khẩu hiện tại, mật khẩu mới, nhập lại mật khẩu mới
  - phần thiết lập xác thực 2 lớp (TOTP)

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-ACC-01 | Cập nhật thông tin cá nhân: lưu được và hiển thị lại đúng | P2 | UI, API |
| C-ACC-02 | Đổi mật khẩu thành công, đăng nhập được bằng mật khẩu mới | P2 | UI, API |
| C-ACC-03 | Đổi mật khẩu thất bại: sai mật khẩu hiện tại, mật khẩu nhập lại không khớp | P2 | UI, API |

Các điều kiện trên chỉ chạy với **tài khoản tự đăng ký**, không dùng tài khoản mặc định (xem T-05).

### 4.11. Hóa đơn (INV), P2

**Quan sát:** trang "Invoices" có phân trang. API có xem danh sách, xem chi tiết và tải file PDF.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-INV-01 | Đơn vừa đặt xuất hiện trong danh sách hóa đơn với số tiền đúng | P2 | UI, API |
| C-INV-02 | Xem chi tiết một hóa đơn | P2 | UI, API |
| C-INV-03 | Tải file PDF của hóa đơn | P3 | API |

### 4.12. Sản phẩm yêu thích (FAV), P3

**Quan sát:** nút "Add to favourites" ở trang chi tiết; trang "Favorites" trong tài khoản. Mọi API `/favorites` đều cần token.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-FAV-01 | Thêm sản phẩm vào yêu thích, sản phẩm hiện ở trang "Favorites" | P3 | UI, API |
| C-FAV-02 | Xóa sản phẩm khỏi yêu thích | P3 | UI, API |
| C-FAV-03 | Khách chưa đăng nhập bấm "Add to favourites" | P3 | UI |

### 4.13. So sánh sản phẩm (CMP), P3

**Quan sát:** mỗi sản phẩm trong danh sách có nút so sánh. Sau khi chọn sẽ hiện link "Compare Now".

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-CMP-01 | Chọn từ 2 sản phẩm trở lên, mở trang so sánh | P3 | UI |
| C-CMP-02 | Bỏ một sản phẩm khỏi danh sách so sánh | P3 | UI |

### 4.14. Liên hệ (CON), P3

**Quan sát:**

- Form cho khách gồm: tên, họ, email, chủ đề, nội dung, file đính kèm.
- Có 6 chủ đề: Customer service, Webmaster, Return, Payments, Warranty, Status of my order.
- Bấm gửi khi để trống: hiện 5 lỗi "... is required" cho tên, họ, email, chủ đề, nội dung.
- File đính kèm chỉ nhận đuôi `.txt`, hướng dẫn ghi "files must be 0kb".
- Theo OpenAPI, `subject` và `message` bắt buộc, `message` tối đa 250 ký tự.
- User đã đăng nhập xem tin nhắn đã gửi ở trang "My messages".

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-CON-01 | Gửi tin nhắn thành công | P3 | UI, API |
| C-CON-02 | Để trống trường bắt buộc | P3 | UI, API |
| C-CON-03 | Độ dài nội dung: biên 250 và 251 ký tự | P3 | API |
| C-CON-04 | File đính kèm: `.txt` rỗng được nhận; sai đuôi hoặc có dung lượng thì bị từ chối | P3 | UI |
| C-CON-05 | User đã đăng nhập gửi tin nhắn, tin nhắn hiện ở "My messages" | P3 | UI, API |

### 4.15. Sản phẩm cho thuê (RENT), P3

**Quan sát:** trang "Rentals" hiển thị Excavator, Bulldozer, Crane.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-RENT-01 | Trang "Rentals" chỉ hiển thị sản phẩm cho thuê | P3 | UI, API |
| C-RENT-02 | Trang chủ không hiển thị sản phẩm cho thuê | P3 | UI, API |

### 4.16. Admin (ADM), P3

**Quan sát (trên `stage`):** menu admin gồm Dashboard, Brands, Categories, Products, Orders, Users, Messages, Settings, Reports. Mục Reports có Statistics, Average sales per month, Average sales per week.

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-ADM-01 | Thêm, sửa, xóa sản phẩm; thay đổi hiện ra ở cửa hàng | P3 | UI, API |
| C-ADM-02 | Thêm, sửa, xóa thương hiệu và danh mục | P3 | UI, API |
| C-ADM-03 | Xem đơn hàng, đổi trạng thái đơn hàng | P3 | UI, API |
| C-ADM-04 | Trả lời tin nhắn liên hệ, đổi trạng thái tin nhắn | P3 | UI, API |
| C-ADM-05 | Các báo cáo hiển thị được | P3 | UI, API |

### 4.17. Phân quyền (AUTHZ), P2

| Mã | Điều kiện kiểm thử | Ưu tiên | Nguồn |
|---|---|---|---|
| C-AUTHZ-01 | Chưa đăng nhập mở trang tài khoản (`/account/...`) | P2 | UI |
| C-AUTHZ-02 | User thường mở trang admin (`/admin/...`) | P2 | UI |
| C-AUTHZ-03 | Gọi API cần token mà không gửi token: trả 401 | P2 | API |
| C-AUTHZ-04 | User thường gọi API chỉ dành cho admin (ví dụ DELETE sản phẩm) | P2 | API |
| C-AUTHZ-05 | User chỉ xem được hóa đơn của chính mình | P2 | API |

---

## 5. Tính năng đề xuất để ngoài phạm vi

Đây là những tính năng tìm thấy khi phân tích. Mục 4.2 của test plan chưa nhắc tới chúng, trừ dòng quên mật khẩu.

| Tính năng | Lý do |
|---|---|
| Đăng nhập bằng Google | Phụ thuộc dịch vụ bên thứ ba |
| Xác thực 2 lớp (TOTP) | Thuộc kiểm thử bảo mật, đang ngoài phạm vi. Cần thêm công cụ tạo mã |
| Quên mật khẩu | Ngoài phạm vi theo test plan. Xem thêm câu hỏi Q-07 |
| Chat Assistant | Chưa rõ hành vi mong đợi |
| Luồng bán hàng trực tiếp (live activity) | Dữ liệu sinh ngẫu nhiên, chạy liên tục (Server-Sent Events) |
| Đổi ngôn ngữ (DE, EL, EN, ES, FR, NL, TR) | Để cho giai đoạn sau |

---

## 6. Vấn đề trong cơ sở kiểm thử và khả năng kiểm thử

### 6.1. Mâu thuẫn hoặc thiếu sót trong cơ sở kiểm thử

| Mã | Vấn đề | Nơi thấy |
|---|---|---|
| B-01 | Trang đăng ký: hướng dẫn ghi mật khẩu "ít nhất 8 ký tự", nhưng thông báo lỗi lại ghi "Password must be minimal 6 characters long". OpenAPI ghi tối thiểu 8 | UI và OpenAPI, `prod` |
| B-02 | Giao diện bắt buộc cả 12 trường khi đăng ký, OpenAPI chỉ bắt buộc 4 trường | UI và OpenAPI |
| B-03 | Form liên hệ trên giao diện có 2 trường tên và họ, OpenAPI chỉ có một trường `name`. Giao diện bắt buộc tên và email, OpenAPI thì không | UI và OpenAPI |
| B-04 | Giao diện có sắp xếp theo nhãn CO₂, nhưng OpenAPI chỉ mô tả sắp xếp theo `name` và `price` | UI và OpenAPI |
| B-05 | Giao diện gọi `/products` và `/products/search` bằng method `QUERY`. OpenAPI chỉ mô tả method `GET` | UI và OpenAPI |
| B-06 | OpenAPI không giải thích mã 409 của đăng ký và không mô tả nội dung lỗi 422 | OpenAPI |

B-01 nên được ghi thành bug report, theo mục 8 của test plan.

### 6.2. Khả năng kiểm thử (testability)

| Mã | Vấn đề | Ảnh hưởng | Đề xuất |
|---|---|---|---|
| T-01 | Ngày 02/12/2026, tài khoản admin mặc định trên `prod` không đăng nhập được bằng mật khẩu trong README (API trả 401). Trên `stage` thì vẫn đăng nhập được | Chưa chạy được test admin trên `prod`, và chưa dọn được dữ liệu bằng DELETE (DELETE cần token admin) | Tạm chạy test admin trên `stage` hoặc trên Docker. Không thử đăng nhập lại nhiều lần, để tránh làm khóa tài khoản (T-02) |
| T-02 | Tài khoản bị khóa sau nhiều lần đăng nhập sai (423) | Test đăng nhập sai dùng tài khoản mặc định có thể khóa tài khoản đó. Khi đó các test khác fail, người dùng khác cũng bị ảnh hưởng | Test đăng nhập sai dùng email không tồn tại hoặc tài khoản tự đăng ký |
| T-03 | Dữ liệu dùng chung đã bị người khác sửa. Bộ lọc thương hiệu trên `prod` có những tên như `542265814214024editado` | Danh sách thương hiệu, danh mục, sản phẩm có thể thay đổi bất cứ lúc nào | Không assert danh sách cố định. Tự tạo dữ liệu khi cần |
| T-04 | Hai môi trường dùng đường dẫn khác nhau: `prod` dùng `/auth/login`, còn `stage` dùng `/#/auth/login`. Mở thẳng `/auth/login` trên `stage` bị 404 | `page.goto()` với đường dẫn cố định sẽ fail trên một trong hai môi trường | Tạo đường dẫn theo `TOOLSHOP_ENV`, hoặc đi tới trang bằng cách bấm menu |
| T-05 | Sửa profile hoặc đổi mật khẩu của tài khoản mặc định sẽ ảnh hưởng mọi người dùng | Có thể làm hỏng tài khoản dùng chung, giống tình trạng ở T-01 | Các test ACC chỉ dùng tài khoản tự đăng ký |
| T-06 | Tra cứu postcode có vẻ gọi một dịch vụ bên ngoài: OpenAPI có mã 502 (lỗi từ server phía sau) | Test có thể fail vì dịch vụ ngoài chứ không phải vì Toolshop | Nhập địa chỉ bằng tay trong các test chính. Kiểm tra riêng tính năng tra cứu, có thể giả lập bằng `page.route()` |
| T-07 | Bản with-bugs hiển thị chữ sai, ví dụ "Contakt", "Sorth", "UNDEFINED" | Locator tìm theo chữ sẽ khác nhau giữa hai môi trường | Ưu tiên locator theo `data-test` |

---

## 7. Câu hỏi mở và giả định

Dự án không có người viết yêu cầu (product owner) để hỏi. Mỗi câu hỏi đi kèm một giả định tạm dùng khi thiết kế test case. Kiểm chứng trên `prod` xong thì cập nhật lại bảng này.

| Mã | Câu hỏi | Giả định tạm dùng |
|---|---|---|
| Q-01 | Mật khẩu tối thiểu 6 hay 8 ký tự? (B-01) | 8 ký tự, theo hướng dẫn trên trang và OpenAPI |
| Q-02 | Tìm kiếm khớp theo tên hay cả mô tả? Có phân biệt chữ hoa, chữ thường không? | Khớp theo tên, không phân biệt chữ hoa, chữ thường |
| Q-03 | Lọc theo danh mục cha có gồm sản phẩm của danh mục con không? | Có |
| Q-04 | Thêm cùng một sản phẩm hai lần thì cộng dồn số lượng hay thêm dòng mới? | Cộng dồn số lượng |
| Q-05 | Sản phẩm hết hàng có thêm vào giỏ được không? | Không |
| Q-06 | Mã 409 khi đăng ký có phải là email đã tồn tại không? | Có |
| Q-07 | Có kiểm thử phần gửi form quên mật khẩu không (không đọc email)? | Không, theo test plan |
| Q-08 | Giỏ hàng của khách có được giữ lại sau khi đăng nhập không? | Chưa có giả định. Kiểm tra trên `prod` trước khi thiết kế |
| Q-09 | Khách chưa đăng nhập bấm "Add to favourites" thì sao? | Được yêu cầu đăng nhập |

---

## 8. Tiêu chí độ phủ

| Mức ưu tiên | Tiêu chí ở bước thiết kế (`03-test-design.md`) |
|---|---|
| P1 | Mỗi điều kiện có ít nhất 1 test case, và được tự động hóa (theo mục 7 của test plan) |
| P2 | Mỗi điều kiện có ít nhất 1 test case. Tự động hóa nếu đạt tiêu chí ở mục 5.3 của test plan |
| P3 | Thiết kế test case khi còn thời gian |

Độ phủ được đo bằng:

- tỉ lệ điều kiện kiểm thử đã có test case, chia theo mức ưu tiên
- tỉ lệ điều kiện P1 đã có test tự động pass trên `prod`

---

## Tài liệu liên quan

- [00-test-object.md](00-test-object.md): thông tin về ứng dụng được kiểm thử
- [01-test-plan.md](01-test-plan.md): kế hoạch kiểm thử
- `03-test-design.md`: chưa có
