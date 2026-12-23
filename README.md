# Notes App

Ứng dụng ghi chú gồm API ở thư mục `api` (bài 1) và giao diện React ở thư mục `client` (bài 2). Cần cài Node.js 18 trở lên và npm trước khi chạy.

## Bước 1: Chạy API và giao diện

+ Ở terminal thứ nhất, chạy API:

```bash
cd api
npm install
npm start
```

- Khi thấy dòng `Notes API running at http://localhost:3005` là API đã chạy. Giữ terminal này mở.

+ Ở terminal thứ hai, chạy giao diện:

```bash
cd client
npm install
npm run dev
```


Sau đó mở địa chỉ hiện trong terminal, thường là `http://localhost:5175`.

## Bước 2: Kiểm tra API

Mở `http://localhost:3005/api/notes` trên trình duyệt. Nếu chưa có ghi chú nào thì trang sẽ hiện `[]`.

## Bước 3: Thêm ghi chú

Trên trang web, nhập tiêu đề và nội dung rồi nhấn **Add note**. Ghi chú mới sẽ hiện trong danh sách.

Quay lại trang API ở bước 2 và tải lại trang. Nếu thấy ghi chú vừa  thêm ở dạng JSON thì trang web đã gửi dữ liệu đến API thành công.

## Bước 4: Sửa và xóa ghi chú

- Nhấn **Edit** trên ghi chú, sửa nội dung rồi nhấn **Save changes**. Tải lại trang API để xem dữ liệu đã thay đổi.
- Nhấn **Delete** để xóa ghi chú. Tải lại trang API để kiểm tra ghi chú đã biến mất.

## Bước 5: Kiểm tra tìm kiếm

Tạo một ghi chú, sau đó nhập một phần tiêu đề hoặc nội dung vào ô tìm kiếm. Các ghi chú phù hợp sẽ hiện ra. Nếu không tìm thấy, trang sẽ hiện **No matching notes**.

Ô tìm kiếm đợi 300 ms sau khi ngừng gõ rồi mới gọi API. Có thể nhấn F12, mở Network → Fetch/XHR, gõ nhanh vào ô tìm kiếm và quan sát yêu cầu `/api/notes?q=...` xuất hiện sau khi dừng gõ.

## Bước 6: Kiểm tra trạng thái tải, rỗng và lỗi

- Khi đang chờ API trả dữ liệu, trang hiện **Loading notes...**.
- Khi chưa có ghi chú nào, trang hiện **No notes yet**.
- Dừng API bằng `Ctrl + C` rồi tải lại trang web để kiểm tra thông báo lỗi. Chạy lại API và nhấn **Try again** để thử kết nối lại.

## Lưu ý

- Ghi chú được lưu trong bộ nhớ của API nên sẽ mất khi tắt hoặc khởi động lại API. ID cũng được đặt lại khi khởi động lại.
- Giao diện mặc định kết nối đến `http://localhost:3005/api`. Nếu API chạy ở địa chỉ khác, sao chép `client/.env.example` thành `client/.env`, sửa `VITE_API_URL` và khởi động lại giao diện.
- Chạy `npm test` trong thư mục `api` để kiểm tra API hoặc `npm run build` trong thư mục `client` để build giao diện.

