* Notes App

Ứng dụng ghi chú gồm API ở thư mục `noteapiexercise` và giao diện React ở thư mục `noteappfrontend`.

* Bước 1: Chạy noteapiexercise và noteappfrontend

+ Ở terminal thứ nhất, chạy API:
npm install
npm start

- Khi thấy dòng `Notes API running at http://localhost:3005` là API đã chạy. Giữ terminal này mở.

+ Ở terminal thứ hai, chạy giao diện:
npm install
npm run dev


Sau đó mở địa chỉ hiện trong terminal, thường là `http://localhost:5175`.

* Bước 2: Kiểm tra API

Mở `http://localhost:3005/api/notes` trên trình duyệt. Nếu chưa có ghi chú nào thì trang sẽ hiện `[]`.

* Bước 3: Thêm ghi chú

Trên trang web, nhập tiêu đề và nội dung rồi nhấn **Add note**. Ghi chú mới sẽ hiện trong danh sách.

Quay lại trang API ở bước 2 và tải lại trang. Nếu thấy ghi chú vừa thêm ở dạng JSON thì trang web đã gửi dữ liệu đến API thành công.

* Bước 4: Sửa và xóa ghi chú

- Nhấn **Edit** trên ghi chú, sửa nội dung rồi nhấn **Save changes**. Tải lại trang API để xem dữ liệu đã thay đổi.
- Nhấn **Delete** để xóa ghi chú. Tải lại trang API để kiểm tra ghi chú đã biến mất.

* Bước 5: Kiểm tra tìm kiếm

Tạo một ghi chú, sau đó nhập một phần tiêu đề hoặc nội dung vào ô tìm kiếm. Các ghi chú phù hợp sẽ hiện ra. Nếu không tìm thấy, trang sẽ hiện **No matching notes**.

* Bước 6: Kiểm tra trạng thái tải, rỗng và lỗi

- Khi đang chờ API trả dữ liệu, trang hiện **Loading notes...**.
- Khi chưa có ghi chú nào, trang hiện **No notes yet**.
