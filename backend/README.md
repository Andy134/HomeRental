# HomeRental Backend

API Node.js + Express cho quản lý danh sách người dùng.

Quick start:

1. Cài dependencies

```bash
cd backend
npm install
```

2. Tạo file `.env` dựa trên `.env.example` và chỉnh `MONGODB_URI` nếu cần.

3. Chạy server

```bash
npm run dev
```

Endpoints chính:
- `POST /api/auth/login` — đăng nhập (tài khoản mặc định: `admin` / `12345a@`).
- `GET /api/users` — lấy danh sách users (cần token admin).
# Home Rental Backend

Requirements:
- Node.js
- MongoDB Atlas (set `MONGO_URI` in `.env`)

Quick start:

1. Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
2. Install dependencies:

```
cd backend
npm install
```

3. Seed default admin user (username: `admin`, password: `12345a@`):

```
npm run seed
```

4. Start server:

```
npm start
```

The backend serves the frontend static files from the `frontend` folder and exposes API endpoints:
- `POST /api/auth/login` { username, password } -> { token }
- `GET /api/users` (admin)
- `POST /api/users` (admin) { username, password, role }
- `DELETE /api/users/:id` (admin)
Additional domain endpoints (Hostel / Room / Tenant / Contract / Invoice / Maintenance):

- `GET /api/hostels` , `POST /api/hostels` , `GET /api/hostels/:id`, `PUT /api/hostels/:id`, `DELETE /api/hostels/:id`
- `GET /api/rooms` , `POST /api/rooms` , `GET /api/rooms/:id`, `PUT /api/rooms/:id`, `DELETE /api/rooms/:id`
- `GET /api/tenants` , `POST /api/tenants` , `GET /api/tenants/:id`, `PUT /api/tenants/:id`, `DELETE /api/tenants/:id`
- `GET /api/contracts` , `POST /api/contracts` , `GET /api/contracts/:id`, `PUT /api/contracts/:id`, `DELETE /api/contracts/:id`
- `GET /api/invoices` , `POST /api/invoices` , `GET /api/invoices/:id`, `PUT /api/invoices/:id`, `DELETE /api/invoices/:id`
	- `GET /api/invoices/export` exports all invoices to Excel (`invoices.xlsx`).
- `GET /api/maintenance` , `POST /api/maintenance` , `GET /api/maintenance/:id`, `PUT /api/maintenance/:id`, `DELETE /api/maintenance/:id`

Auth: endpoints require JWT token in `Authorization: Bearer <token>` header. Admin-only endpoints require the user to have role `admin`.

Notes:
- Excel export uses `exceljs` — run `npm install` after updating `package.json`.
- Sending invoices via SMS/Zalo is app-level and not implemented; email sending helpers can be added using `nodemailer`.
