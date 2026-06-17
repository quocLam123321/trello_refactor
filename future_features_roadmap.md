# Kế hoạch phát triển tính năng tương lai (Trello Refactor Roadmap)

Tài liệu này cung cấp kế hoạch chi tiết để hoàn thiện dự án Trello Refactor, phân chia rõ ràng các cấp độ từ **Dễ -> Trung bình -> Khó** để bạn tiện tham khảo và nâng cấp dự án theo lộ trình học tập của mình.

---

## 1. CẤP ĐỘ: DỄ (Dành cho việc luyện tập CRUD và thao tác state cơ bản)

### Tính năng 1: Xóa Thẻ (Delete Card)
*   **Mô tả**: Cho phép người dùng xóa một thẻ công việc khỏi cột.
*   **Phía Backend (BE)**:
    1.  **Router**: Tạo endpoint `DELETE /v1/cards/:id` trong `cardRoute.js`.
    2.  **Validation**: Kiểm tra tham số `id` gửi lên phải là định dạng ObjectId.
    3.  **Model**:
        *   Tìm thông tin card để biết nó đang thuộc column nào (`columnId`).
        *   Xóa bản ghi card trong collection `cards` (xóa mềm bằng `_destroy: true` hoặc xóa hẳn `deleteOne`).
    4.  **Service**: Sau khi xóa card thành công, gọi hàm cập nhật của `columnModel` để dùng toán tử `$pull` của MongoDB nhằm loại bỏ `cardId` đó ra khỏi mảng sắp xếp vị trí `cardOrderIds` trong tài liệu `columns` tương ứng.
*   **Phía Frontend (FE)**:
    1.  **UI**: Thêm nút **Delete Card** trong phần Actions bên cột phải của Modal `ActiveCard.jsx`.
    2.  **Xác nhận (UX)**: Khi click, hiển thị một Modal xác nhận tương tự như Modal xác nhận xóa cột ("Are you sure? This action cannot be undone").
    3.  **State**: Gọi API và cập nhật lại mảng `cards` và mảng `cardOrderIds` của Column tương ứng trong Redux Store (`activeBoardSlice`) để giao diện cập nhật ngay lập tức mà không cần F5.

### Tính năng 2: Nhãn dán cơ bản (Labels)
*   **Mô tả**: Đánh dấu màu sắc lên thẻ để phân loại mức độ ưu tiên hoặc loại công việc.
*   **Phía Backend (BE)**:
    1.  **Model**: Trong `cardModel.js`, cập nhật Schema thêm trường:
        ```javascript
        labels: Joi.array().items(Joi.string()).default([])
        ```
        (Mảng này sẽ lưu trữ tên hoặc mã màu, ví dụ: `['red', 'yellow']`).
    2.  **API**: Tích hợp luồng update bình thường trong API `PUT /v1/cards/:id` (sử dụng hàm `updateCard` sẵn có trong model).
*   **Phía Frontend (FE)**:
    1.  **UI**: Thiết kế một Popover khi người dùng bấm nút **Labels** ở cột bên phải Modal `ActiveCard`.
    2.  **Popover**: Hiển thị bảng chọn màu sắc (Đỏ, Vàng, Xanh lá, Xanh dương...). Khi click chọn một màu, nếu màu đó đã có trong mảng thì xóa đi (Remove), nếu chưa có thì thêm vào (Add).
    3.  **Hiển thị**:
        *   Trong Modal: Hiển thị danh sách các tag màu đã chọn.
        *   Ngoài Board: Vẽ các thanh màu nhỏ nằm phía trên tiêu đề Card trong component `Card.jsx`.

---

## 2. CẤP ĐỘ: TRUNG BÌNH (Yêu cầu tư duy cơ sở dữ liệu và xử lý logic UI)

### Tính năng 3: Tối ưu Socket.io với Room (Direct Realtime Message)
*   **Mô tả**: Thay vì phát sóng (broadcast) thông báo tới tất cả mọi client đang kết nối và bắt FE tự lọc, hệ thống chỉ gửi thông báo đúng đến client của người dùng đích.
*   **Phía Backend (BE)**:
    1.  **Kết nối**: Trong file xử lý kết nối socket (`server.js` hoặc file socket riêng), khi Client kết nối thành công, yêu cầu Client gửi `userId` lên.
    2.  **Join Room**: Sử dụng phương thức `socket.join(userId)` để đưa kết nối socket của user đó vào một phòng (Room) riêng biệt được đặt tên theo chính `userId` của họ.
    3.  **Gửi thông tin**: Khi phát sinh lời mời (`invitation`), thay vì phát toàn server, hãy gửi đích danh:
        ```javascript
        // Thay vì: socket.broadcast.emit(...)
        io.to(inviteeId).emit('BE_USER_INVITED_TO_BOARD', invitation);
        ```
*   **Phía Frontend (FE)**:
    1.  **Kết nối**: Ngay khi đăng nhập thành công và có thông tin `currentUser._id`, emit một sự kiện thông báo cho Socket Server biết để tham gia room.
    2.  **Nhận sự kiện**: Lắng nghe sự kiện `BE_USER_INVITED_TO_BOARD`. Lúc này không cần viết câu lệnh `if (invitation.inviteeId === currentUser._id)` để kiểm tra nữa vì bản tin gửi đến chắc chắn là dành cho mình.

### Tính năng 4: Ngày hạn chót (Dates - Due Date)
*   **Mô tả**: Đặt lịch hoàn thành và theo dõi tiến độ thẻ.
*   **Phía Backend (BE)**:
    1.  **Model**: Thêm 2 trường mới vào Schema của Card:
        ```javascript
        dueDate: Joi.date().timestamp('javascript').default(null),
        isDueDateComplete: Joi.boolean().default(false)
        ```
    2.  **API**: Cập nhật thông qua API update card chung.
*   **Phía Frontend (FE)**:
    1.  **UI**: Thêm nút **Dates** ở cột bên phải Modal `ActiveCard`.
    2.  **Date Picker**: Khi click, hiển thị Popover chứa lịch (Calendar) để chọn ngày và giờ.
    3.  **Hiển thị & Logic**:
        *   Hiển thị thông tin hạn chót kèm theo một checkbox nhỏ kế bên.
        *   Khi click vào checkbox, gọi API cập nhật trạng thái `isDueDateComplete = true/false`.
        *   **Cảnh báo màu sắc**: 
            *   Nếu `isDueDateComplete === true`: hiển thị nhãn màu xanh lá (Đã hoàn thành).
            *   Nếu quá hạn so với giờ hiện tại: hiển thị màu đỏ (Quá hạn - Overdue).
            *   Nếu sắp đến hạn (trong vòng 24h): hiển thị màu vàng (Sắp đến hạn - Due soon).

### Tính năng 5: Danh sách việc cần làm (Checklist)
*   **Mô tả**: Tạo các đầu mục công việc nhỏ bên trong Card để theo dõi tiến độ chi tiết.
*   **Phía Backend (BE)**:
    1.  **Model**: Thêm trường `checklists` vào Schema của Card:
        ```javascript
        checklists: Joi.array().items(Joi.object({
          id: Joi.string().required(),
          title: Joi.string().required(),
          isCompleted: Joi.boolean().default(false)
        })).default([])
        ```
    2.  **API**: Viết các nhánh xử lý trong Service cập nhật Card:
        *   Thêm item mới vào mảng (sử dụng toán tử `$push` của MongoDB).
        *   Xóa item khỏi mảng (sử dụng `$pull` với `id` tương ứng).
        *   Cập nhật trạng thái `isCompleted` của một item (sử dụng toán tử định vị `$` trong MongoDB để tìm và sửa đúng phần tử).
*   **Phía Frontend (FE)**:
    1.  **UI**: Thiết kế khu vực hiển thị Checklist nằm phía dưới phần Description của `ActiveCard`.
    2.  **Hộp nhập liệu**: Ô input để gõ nhanh đầu việc con mới và nhấn Enter để lưu.
    3.  **Thanh Tiến trình (Progress Bar)**:
        *   Tính toán phần trăm hoàn thành bằng công thức: 
            $$\text{Phần trăm (\%)} = \left( \frac{\text{Số việc đã hoàn thành}}{\text{Tổng số việc}} \right) \times 100$$
        *   Sử dụng thẻ `<div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">` làm thanh nền, và một thẻ con có `style={{ width: `${percent}%` }}` chuyển động mượt mà bằng CSS transitions để hiển thị phần trăm.

---

## 3. CẤP ĐỘ: KHÓ (Yêu cầu tư duy hệ thống cao và tương tác đồng thời)

### Tính năng 6: Kéo thả Real-time đồng bộ nhiều người dùng (Real-time Collaboration)
*   **Mô tả**: Khi người A di chuyển một Column hoặc một Card, màn hình của người B (đang xem cùng bảng) sẽ tự động cập nhật và chuyển động kéo thả theo thời gian thực mà không cần tải lại trang.
*   **Phía Backend (BE)**:
    1.  **Board Room**: Khi người dùng truy cập chi tiết Board, yêu cầu socket của client tham gia vào phòng có tên là ID của board đó:
        ```javascript
        socket.join(boardId);
        ```
    2.  **Socket Event**: Thiết lập một sự kiện trung chuyển ở server, ví dụ: `FE_SEND_MOVE_COLUMN_EVENT` hoặc `FE_SEND_MOVE_CARD_EVENT`.
    3.  **Broadcast Room**: Khi nhận sự kiện từ người kéo thả, server sẽ phát tán sự kiện đó tới toàn bộ các kết nối khác trong cùng phòng `boardId` (ngoại trừ chính người gửi):
        ```javascript
        socket.to(boardId).emit('BE_RECEIVE_MOVE_COLUMN_EVENT', updateData);
        ```
*   **Phía Frontend (FE)**:
    1.  **Join Room**: Gửi sự kiện cho Socket Server tham gia room của Board khi tải xong dữ liệu chi tiết Board.
    2.  **Emit Event**: Ngay khi hoàn thành hành động kéo thả và kết thúc việc cập nhật vị trí ở local, emit dữ liệu vị trí mới lên Socket Server.
    3.  **Lắng nghe sự kiện**: Khi nhận sự kiện di chuyển từ Socket Server (do người khác kéo):
        *   Dispatch action cập nhật lại mảng `columns` hoặc mảng `cardOrderIds` trong Redux Store `activeBoardSlice`.
        *   Giao diện sẽ tự động re-render và hiển thị vị trí mới một cách mượt mà.

### Tính năng 7: Đính kèm tài liệu (Attachments)
*   **Mô tả**: Cho phép upload hình ảnh hoặc các tài liệu (.pdf, .doc, .zip) vào Card để phục vụ công việc.
*   **Phía Backend (BE)**:
    1.  **Model**: Thêm trường `attachments` vào Schema của Card:
        ```javascript
        attachments: Joi.array().items(Joi.object({
          publicId: Joi.string().required(),
          url: Joi.string().required(),
          fileName: Joi.string().required(),
          fileType: Joi.string().required(),
          fileSize: Joi.number().required(),
          uploadedAt: Joi.date().timestamp('javascript').default(Date.now)
        })).default([])
        ```
    2.  **API & Middleware**:
        *   Sử dụng thư viện `multer` cấu hình nhận diện các tệp tin tài liệu khác ngoài ảnh.
        *   Upload file lên Cloudinary (sử dụng thư mục riêng `card-attachments`).
        *   Lưu thông tin trả về từ Cloudinary vào mảng `attachments` của Card.
*   **Phía Frontend (FE)**:
    1.  **UI**: Thêm nút **Attachment** ở cột bên phải. Khi click sẽ kích hoạt ô chọn file của hệ thống.
    2.  **Hiển thị**: Liệt kê các tài liệu đã đính kèm phía dưới mô tả Card. 
    3.  **Tương tác**: Hiển thị ảnh xem trước nếu là file ảnh, hiển thị icon phân loại theo định dạng file (ví dụ: icon PDF, icon Word), dung lượng file (KB/MB) và liên kết tải file về.

### Tính năng 8: Không gian làm việc (Workspaces)
*   **Mô tả**: Phân cấp quản lý dự án. Một người dùng có nhiều Workspace (Không gian làm việc), mỗi Workspace chứa nhiều Bảng công việc (Boards) và các nhóm thành viên tương ứng.
*   **Phía Backend (BE)**:
    1.  **Model mới**: Tạo Collection `workspaces` với schema:
        ```javascript
        {
          name: Joi.string().required(),
          description: Joi.string().optional(),
          ownerId: Joi.string().required(),
          memberIds: Joi.array().items(Joi.string()).default([]),
          boardIds: Joi.array().items(Joi.string()).default([])
        }
        ```
    2.  **Phân quyền (Auth Middleware)**: Cập nhật lại các API kiểm tra quyền. Người dùng chỉ được xem/sửa các Board nằm trong các Workspace mà họ là Member hoặc Owner.
*   **Phía Frontend (FE)**:
    1.  **Dashboard**: Xây dựng trang Dashboard chính sau khi đăng nhập thành công. Trang này hiển thị danh sách các Workspace.
    2.  **Sidebar**: Tạo menu Sidebar cố định bên trái hiển thị danh sách Workspace đang chọn để người dùng dễ dàng chuyển đổi qua lại giữa các không gian làm việc khác nhau.
