# Test plan: Toolshop

*Cập nhật ngày 01/12/2026. Bản nháp.*

## 1. Mục đích

Tài liệu này mô tả kế hoạch kiểm thử Toolshop: kiểm thử những gì, bằng cách nào, và khi nào thì xong.

Thông tin về ứng dụng (môi trường, tài khoản, API, lưu ý về dữ liệu) xem ở [00-test-object.md](00-test-object.md).

---

## 2. Bối cảnh

- **Test object:** Toolshop Sprint 5, gồm bản web và REST API.
- **Test basis:** Toolshop không có tài liệu yêu cầu. Dự án dựa vào:
  - giao diện thật của ứng dụng, tìm hiểu bằng kiểm thử khám phá (exploratory testing)
  - Swagger của API
  - README của Toolshop
- **Kết quả mong đợi (expected result):** vì không có tài liệu yêu cầu, kết quả mong đợi dựa trên hành vi của bản `prod` (không có bug cài sẵn) và cách một trang thương mại điện tử thường hoạt động. Chỗ nào không chắc thì ghi thành giả định trong `02-test-analysis.md`.

---

## 3. Mục tiêu kiểm thử

1. Xác nhận các luồng chính của người mua và admin hoạt động đúng.
2. Xây bộ kiểm thử hồi quy (regression) tự động bằng Playwright + TypeScript, cho cả giao diện và API. Bộ test chạy lại được bất cứ lúc nào trên máy và trên CI.
3. Tìm bug trên bản with-bugs và viết bug report.

---

## 4. Phạm vi

### 4.1. Trong phạm vi

- Giao diện web, chạy trên Chromium desktop.
- REST API Sprint 5.
- Các tính năng ở mục 5 của `00-test-object.md`, theo 3 nhóm người dùng: khách, user, admin. Danh sách sẽ chốt sau bước phân tích.

### 4.2. Ngoài phạm vi

| Hạng mục | Lý do |
|---|---|
| App mobile | Chạy với Sprint 4 và cần thiết bị hoặc giả lập riêng |
| Sprint 1–4 | Bản cũ, ít tính năng hơn |
| Firefox, WebKit, giao diện mobile | Chưa cần ở giai đoạn đầu. `playwright.config.ts` đã có sẵn cấu hình dạng comment, bật khi cần |
| Hiệu năng, chịu tải | Server dùng chung cho mọi người, chạy tải sẽ ảnh hưởng người khác |
| Bảo mật | Ngoài mục tiêu của dự án |
| Luồng có gửi email (quên mật khẩu) | Bản hosted không cho xem hộp thư. Chỉ kiểm tra được khi chạy Toolshop trên máy với MailCatcher |
| Kiểm tra giao diện bằng mắt (visual) | Không tự động hóa |

---

## 5. Cách tiếp cận (test approach)

### 5.1. Mức và loại kiểm thử

- **Mức kiểm thử:** kiểm thử hệ thống (system testing). Kiểm thử toàn bộ ứng dụng qua giao diện và qua API, không xem code bên trong (black-box).
- **Loại kiểm thử:** kiểm thử chức năng (functional testing) và kiểm thử hồi quy (regression testing) bằng bộ test tự động.
- Kiểm thử phi chức năng nằm ngoài phạm vi (mục 4.2).

### 5.2. Kỹ thuật thiết kế test (dự kiến)

| Kỹ thuật | Dự kiến dùng cho |
|---|---|
| Phân vùng tương đương | Form đăng nhập, đăng ký, liên hệ. Tìm kiếm có và không có kết quả |
| Phân tích giá trị biên | Số lượng sản phẩm trong giỏ, độ dài các trường nhập |
| Bảng quyết định | Thanh toán: mỗi phương thức thanh toán cần những trường nào |
| Chuyển trạng thái | Giỏ hàng → các bước thanh toán → hóa đơn |
| Kiểm thử khám phá | Bước phân tích, tìm bug trên bản with-bugs |
| Đoán lỗi | Để trống, ký tự đặc biệt, số âm, chuỗi rất dài |

Kỹ thuật cụ thể cho từng tính năng sẽ chốt trong `03-test-design.md`, sau khi đã xác nhận tính năng.

### 5.3. Thủ công và tự động

- **Thủ công:** kiểm thử khám phá ở bước phân tích; tìm và tái hiện bug trên bản with-bugs.
- **Tự động:** bộ regression viết bằng Playwright + TypeScript.

**Tiêu chí chọn case để tự động hóa.** Một case được chọn khi thỏa **cả ba** điều kiện:

1. Thuộc luồng chính, cần chạy lại mỗi lần regression.
2. Kết quả ổn định, không bị ảnh hưởng khi người khác sửa dữ liệu dùng chung.
3. Tự chuẩn bị và dọn được dữ liệu, tốt nhất là qua API.

**Không tự động hóa:**

- Case cần kiểm tra bằng mắt.
- Case cần đọc email.
- Case chỉ cần chạy một lần.

Trong `03-test-design.md`, mỗi test case ghi rõ có tự động hóa hay không, kèm lý do.

### 5.4. Kiểm tra qua giao diện hay qua API

| Kiểm tra qua | Dùng cho | Lý do |
|---|---|---|
| API | Logic dữ liệu, validation với nhiều tổ hợp dữ liệu | Chạy nhanh, ít phụ thuộc giao diện |
| Giao diện | Luồng chính của người dùng, kết quả hiển thị trên trang | Kiểm tra đúng cái người dùng thấy |

- Dữ liệu cho test giao diện được chuẩn bị qua API khi làm được.
- Đăng nhập một lần trong `tests/auth.setup.ts`. Các test khác dùng lại phiên đăng nhập qua `storageState` (dự kiến, chưa cấu hình).

### 5.5. Ưu tiên theo rủi ro

Đây là đánh giá ban đầu, dựa trên mức ảnh hưởng nếu tính năng bị lỗi. Sẽ cập nhật sau bước phân tích.

| Ưu tiên | Khu vực | Ảnh hưởng nếu lỗi |
|---|---|---|
| P1 | Đăng nhập, đăng ký | Người dùng không vào được tài khoản để mua hàng |
| P1 | Giỏ hàng, thanh toán | Không mua được hàng, hoặc sai số lượng, sai tổng tiền |
| P2 | Tìm kiếm, lọc, sắp xếp, chi tiết sản phẩm | Người dùng khó tìm được sản phẩm |
| P2 | Trang tài khoản, hóa đơn | Người dùng không xem lại được đơn đã mua |
| P3 | Admin: quản lý sản phẩm, danh mục, thương hiệu, báo cáo | Ảnh hưởng người quản trị, không ảnh hưởng trực tiếp người mua |
| P3 | Form liên hệ | Có cách liên hệ khác thay thế |

Case P1 được tự động hóa trước.

---

## 6. Môi trường và dữ liệu

- **Môi trường:** xem mục 3 của `00-test-object.md`.
  - Bộ regression chạy trên cả `stage` (with-bugs) và `prod`.
  - Tiêu chí pass (mục 7) tính trên `prod`. Test fail trên `stage` được phân tích để viết bug report.
- **Trình duyệt:** Chromium desktop.
- **CI (dự kiến):** GitHub Actions chạy bộ test khi push và khi tạo PR vào `main`. Workflow chưa có trên `main`.
- **Tài khoản:** đọc từ `.env` khi chạy trên máy và từ GitHub Secrets khi chạy trên CI.
- **Dữ liệu test:** xem mục 7.1 của `00-test-object.md`. Mỗi test tự tạo dữ liệu với tên duy nhất và dọn dữ liệu sau khi chạy.

---

## 7. Tiêu chí bắt đầu và kết thúc

**Bắt đầu viết script cho một tính năng khi:**

- Tính năng đã được xác nhận trên giao diện (mục 5 của `00-test-object.md`).
- Test case đã có trong `03-test-design.md` và đã được review.
- Môi trường truy cập được, `tests/auth.setup.ts` pass.

**Một vòng kiểm thử kết thúc khi:**

- Mọi test case P1 đã được tự động hóa và pass trên `prod`.
- Mọi test fail trên `stage` đã có kết luận: viết bug report, hoặc sửa script nếu lỗi do script.
- Không còn test flaky: chạy lặp nhiều lần bằng `--repeat-each` không có lần nào fail.
- `npm run lint` pass.
- CI pass (sau khi đã có CI).

---

## 8. Sản phẩm bàn giao

| Sản phẩm | Nơi lưu |
|---|---|
| Tài liệu test object, test plan, phân tích, thiết kế | `docs/` |
| Script, page object, fixture, cấu hình | `tests/`, `playwright.config.ts` |
| Báo cáo kết quả chạy | HTML report (`npm run report`), artifact trên CI |
| Bug report | GitHub Issues của repo, gắn nhãn `bug` (đề xuất) |

---

## 9. Chỉ số theo dõi

- Số test case theo trạng thái: chưa làm, đã tự động hóa, pass, fail.
- Số test flaky. Playwright report đánh dấu flaky khi test fail rồi pass ở lần chạy lại (retry).
- Thời gian chạy cả bộ test.
- Số bug tìm được trên bản with-bugs, chia theo mức độ nghiêm trọng (severity).

---

## 10. Rủi ro của dự án

| Rủi ro | Cách giảm |
|---|---|
| Người khác sửa hoặc xóa dữ liệu dùng chung, làm test fail ngẫu nhiên | Tự tạo dữ liệu với tên duy nhất, không assert số lượng cố định |
| Bug cài sẵn trên `stage` làm test fail, khó phân biệt với lỗi script | Chạy lại test trên `prod` để so sánh |
| Không có tài liệu yêu cầu, dễ hiểu sai kết quả mong đợi | Đối chiếu với bản `prod`, ghi giả định vào `02-test-analysis.md` |
| Trang hosted chậm hoặc ngừng hoạt động | Ghi nhận lại. Phương án dự phòng: chạy Toolshop bằng Docker trên máy |
| Giao diện Toolshop thay đổi, locator bị vỡ | Dùng thuộc tính `data-test`, gom locator vào page object |

---

## 11. Thứ tự công việc

| Bước | Việc | Kết quả |
|---|---|---|
| 1. Phân tích | Dùng thử giao diện, xác nhận tính năng, xác định điều kiện kiểm thử (test condition) | Cập nhật mục 5 của `00-test-object.md`, viết `02-test-analysis.md` |
| 2. Thiết kế | Viết test case, đánh dấu case tự động hóa | `03-test-design.md` |
| 3. Triển khai | Viết page object, fixture, script. Dựng CI | `tests/`, workflow GitHub Actions |
| 4. Thực thi | Chạy trên `stage` và `prod`, viết bug report | HTML report, bug report |

---

## Tài liệu liên quan

- [00-test-object.md](00-test-object.md): thông tin về ứng dụng được kiểm thử
- `02-test-analysis.md`: chưa có
- `03-test-design.md`: chưa có
