# Trello Refactor - Clone Trello Application

Dự án này là phiên bản refactor của một ứng dụng quản lý công việc tương tự Trello (Trello Clone), được chia làm hai phần chính: Backend (Thư mục [be](file:///c:/Users/Admin/Desktop/trello_refactor/be)) và Frontend (Thư mục [fe_refactor](file:///c:/Users/Admin/Desktop/trello_refactor/fe_refactor)).

---

## 🛠️ Công Nghệ Sử Dụng

### 1. Frontend ([fe_refactor](file:///c:/Users/Admin/Desktop/trello_refactor/fe_refactor))
Ứng dụng phía Client được xây dựng hiện đại, tối ưu hóa giao diện và trải nghiệm kéo thả mượt mà.

| Công nghệ / Thư viện | Vai trò & Mục đích |
| :--- | :--- |
| **React (Vite)** | Thư viện giao diện chính, kết hợp công cụ build Vite siêu nhanh hỗ trợ HMR. |
| **Redux Toolkit & Redux Persist** | Quản lý state tập trung cho User, Active Board, Active Card, Notifications và tự động lưu/đồng bộ trạng thái xuống LocalStorage. |
| **Tailwind CSS v4 & Tailwind Vite** | Frame work CSS giúp xây dựng giao diện tùy biến nhanh, hiện đại và tối ưu hiệu năng. |
| **@dnd-kit (Core, Sortable, Utilities)** | Bộ thư viện kéo thả (Drag and Drop) mạnh mẽ để di chuyển các Columns và Cards một cách trực quan, mượt mà. |
| **Axios & Custom Interceptors** | Xử lý request API, tự động refresh access token khi hết hạn, xử lý mã lỗi tập trung và inject store bảo mật. |
| **Radix UI & Shadcn** | Các UI Primitives hỗ trợ khả năng truy cập (accessibility) và giao diện chuẩn chỉnh (Popover, Dialog, Tabs,...). |
| **Socket.io Client** | Đồng bộ hóa dữ liệu thời gian thực (Real-time) cho các hoạt động mời thành viên, bình luận, chỉnh sửa. |
| **@uiw/react-md-editor & rehype-sanitize** | Trình soạn thảo văn bản Markdown trực quan để viết mô tả chi tiết cho từng thẻ (Card Description). |
| **React Hook Form** | Quản lý và validate biểu mẫu (Đăng ký, đăng nhập, tạo mới dữ liệu). |
| **React Toastify** | Hiển thị thông báo, cảnh báo đẹp mắt dạng toast. |

### 2. Backend ([be](file:///c:/Users/Admin/Desktop/trello_refactor/be))
Ứng dụng phía Server xây dựng theo mô hình MVC gọn gàng, bảo mật và khả năng mở rộng tốt.

| Công nghệ / Thư viện | Vai trò & Mục đích |
| :--- | :--- |
| **Node.js & Express.js** | Nền tảng runtime và framework web chính để xây dựng RESTful APIs. |
| **MongoDB Driver (Native)** | Kết nối trực tiếp và truy vấn cơ sở dữ liệu NoSQL MongoDB hiệu năng cao. |
| **Socket.io Server** | Xử lý các kết nối WebSocket trực tuyến thời gian thực (như gửi lời mời tham gia board). |
| **JWT (JsonWebToken) & BcryptJS** | Quản lý xác thực (Authentication), phân quyền (Authorization) với Access/Refresh Token và mã hóa mật khẩu an toàn. |
| **Cookie Parser** | Đọc và ghi token vào HTTP-only cookie để chống tấn công XSS. |
| **Joi Validator** | Xác thực và chuẩn hóa dữ liệu đầu vào tại tầng Middleware trước khi đi vào Controller/Service. |
| **Multer, Cloudinary & Streamifier** | Xử lý upload ảnh (Avatar người dùng, ảnh nền thẻ) trực tiếp lên Cloudinary. |
| **Resend API** | Gửi email giao dịch (gửi lời mời vào board, xác thực tài khoản). |
| **Nodemon & Cross-env** | Công cụ hỗ trợ môi trường phát triển tự động tải lại server khi code thay đổi và cấu hình biến môi trường đa nền tảng. |

---

## ⚙️ Hướng Dẫn Cài Đặt Và Chạy Dự Án

### Yêu Cầu Hệ Thống (Prerequisites)
- **Node.js** phiên bản `>= 18.x`
- **Yarn** (Trình quản lý gói được sử dụng chính trong dự án)
- Một tài khoản/instance **MongoDB** (Local MongoDB hoặc MongoDB Atlas)
- Tài khoản **Cloudinary** (để quản lý hình ảnh)
- Tài khoản **Resend** (để cấu hình gửi email)

---

### Bước 1: Clone mã nguồn dự án
```bash
git clone <url-cua-repository> trello_refactor
cd trello_refactor
```

---

### Bước 2: Cài đặt và cấu hình Backend ([be](file:///c:/Users/Admin/Desktop/trello_refactor/be))

1. Di chuyển vào thư mục backend:
   ```bash
   cd be
   ```

2. Cài đặt các gói phụ thuộc (dependencies):
   ```bash
   yarn install
   ```

3. Cấu hình biến môi trường (`.env`):
   - Tạo file `.env` từ file ví dụ:
     ```bash
     copy .env.example .env
     ```
   - Mở file `.env` và điền đầy đủ các thông tin cấu hình của bạn:
     ```env
     MONGODB_URI='mongodb://localhost:27017' # Hoặc URI MongoDB Atlas
     DATABASE_NAME='trello-refactor-database'

     LOCAL_DEV_APP_HOST='localhost'
     LOCAL_DEV_APP_PORT=8017

     DOMAIN_WEB='http://localhost:5173' # Địa chỉ frontend chạy local

     RESEND_API_KEY='re_...' # API Key gửi mail từ Resend

     ACCESS_TOKEN_SECRET_SIGNATURE='your-super-secret-access-token'
     REFRESH_TOKEN_SECRET_SIGNATURE='your-super-secret-refresh-token'
     ACCESS_TOKEN_LIFE='1h'
     REFRESH_TOKEN_LIFE='14d'

     CLOUDINARY_CLOUD_NAME='your-cloud-name'
     CLOUDINARY_API_KEY='your-cloudinary-key'
     CLOUDINARY_API_SECRET='your-cloudinary-secret'
     ```

4. Khởi chạy Backend ở chế độ phát triển (Development):
   ```bash
   yarn dev
   ```
   *Server sẽ chạy tại địa chỉ: `http://localhost:8017`*

---

### Bước 3: Cài đặt và cấu hình Frontend ([fe_refactor](file:///c:/Users/Admin/Desktop/trello_refactor/fe_refactor))

1. Mở một terminal mới và di chuyển vào thư mục frontend:
   ```bash
   cd fe_refactor
   ```

2. Cài đặt các gói phụ thuộc (dependencies):
   ```bash
   yarn install
   ```

3. Khởi chạy Frontend ở chế độ phát triển:
   ```bash
   yarn dev
   ```
   *Ứng dụng client sẽ khởi chạy tại: `http://localhost:5173` (hoặc port trống tiếp theo mà Vite cung cấp)*

---

## 📂 Cấu Trúc Dự Án (Tổng Quan)

```text
trello_refactor/
├── be/                       # Backend Source Code (ExpressJS + MongoDB)
│   ├── src/
│   │   ├── config/           # Cấu hình MongoDB, CORS, biến môi trường
│   │   ├── controllers/      # Tầng điều hướng và tiếp nhận dữ liệu
│   │   ├── middlewares/      # Xác thực token, phân quyền, xử lý lỗi, upload file
│   │   ├── models/           # Định nghĩa Schema dữ liệu và giao tiếp MongoDB
│   │   ├── providers/        # Tích hợp dịch vụ ngoài (Cloudinary, Resend, JWT)
│   │   ├── routes/           # Routing API (v1, v2)
│   │   ├── services/         # Tầng xử lý logic nghiệp vụ chính
│   │   ├── sockets/          # Socket.io xử lý các sự kiện realtime
│   │   └── server.js         # Entrypoint của Backend
│   └── package.json
│
├── fe_refactor/              # Frontend Source Code (React + Vite + Tailwind v4)
│   ├── src/
│   │   ├── apis/             # Các lời gọi API và Mock Data
│   │   ├── assets/           # Hình ảnh, icon và các assets tĩnh
│   │   ├── components/       # Các components dùng chung và shadcn UI
│   │   ├── hooks/            # Custom hooks tiện ích
│   │   ├── pages/            # Các trang chính (Boards, Auth: Login/Register)
│   │   ├── redux/            # Cấu hình store và các slices (Redux Toolkit)
│   │   ├── utils/            # Định nghĩa các hằng số, định dạng dữ liệu, cấu hình Axios
│   │   └── main.jsx          # Entrypoint của Frontend
│   └── package.json
└── README.md                 # Tài liệu hướng dẫn dự án
```

---

## 📈 Lệnh Run & Build Chính

### Backend (`be/`)
- `yarn dev`: Chạy server dev với nodemon.
- `yarn production`: Chạy server dev ở môi trường production.
- `yarn lint`: Kiểm tra chất lượng mã nguồn với ESLint.

### Frontend (`fe_refactor/`)
- `yarn dev`: Chạy server dev Vite.
- `yarn build`: Đóng gói ứng dụng để sẵn sàng deploy.
- `yarn lint`: Quét và báo cáo các lỗi cú pháp.
- `yarn preview`: Chạy thử sản phẩm sau khi build cục bộ.
