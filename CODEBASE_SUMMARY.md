# 10Education Admin Codebase Summary

## 1. Tổng quan dự án

- Tên dự án: `10education-admin`
- Stack chính: `React 19`, `TypeScript`, `Vite`, `React Router`, `TanStack Query`, `Axios`, `React Hook Form`, `Zod`, `Tailwind CSS`, `Radix UI`, `Sonner`
- Mục đích: trang quản trị cho hệ thống 10Education, quản lý lớp khai giảng, ca thi, thanh toán, tài khoản người dùng và hồ sơ cá nhân.

## 2. Entry flow

- [`src/main.tsx`](./src/main.tsx)
  - Mount React app.
  - Khởi tạo `QueryClientProvider`.
- [`src/App.tsx`](./src/App.tsx)
  - Khai báo toàn bộ router.
  - Kết hợp `PrivateRoute`, `RoleRoute`, `Layout`, `Toaster`.
- [`src/Layout.tsx`](./src/Layout.tsx)
  - Layout chính sau đăng nhập.
  - Render header, sidebar, user menu, logout, `Outlet`.

## 3. Router map

### Public

- `/dang-nhap` -> `src/pages/Login`
- `*` -> `src/pages/NotFound`

### Private

- `/` -> `src/pages/Classes`
- `/lop-khai-giang` -> danh sách lớp
- `/lop-khai-giang/them-lop` -> thêm lớp
- `/lop-khai-giang/:id/chinh-sua-lop` -> sửa lớp
- `/lop-khai-giang/:id/hoc-vien` -> học viên trong lớp
- `/lop-khai-giang/:id` -> chi tiết lớp
- `/ca-thi` -> danh sách ca thi
- `/ca-thi/them-ca-thi` -> thêm ca thi
- `/ca-thi/:id/chinh-sua-ca-thi` -> sửa ca thi
- `/ca-thi/:id` -> chi tiết ca thi
- `/ca-thi/:id/thi-sinh` -> thí sinh đăng ký ca thi
- `/thanh-toan-lop-hoc` -> thanh toán lớp
- `/thanh-toan-ca-thi` -> thanh toán ca thi
- `/tai-khoan` -> hồ sơ cá nhân

### Private + role based

- `ADMIN`, `MODERATOR`
  - `/quan-ly-tai-khoan`
  - `/quan-ly-tai-khoan/:id`
- `ACCOUNTANT`
  - `/thanh-toan`

## 4. Phân quyền

- [`src/pages/PrivateRoute.tsx`](./src/pages/PrivateRoute.tsx)
  - Dùng `useProfile()` để kiểm tra đăng nhập.
  - Chỉ cho phép: `ADMIN`, `MODERATOR`, `SALE`, `ACCOUNTANT`.
  - Nếu `ACCOUNTANT` vào `/` thì redirect sang `/thanh-toan`.
- [`src/pages/RoleRoute.tsx`](./src/pages/RoleRoute.tsx)
  - Kiểm tra role cho từng nhóm route.
  - Nếu role là `USER` thì chuyển hướng sang `https://10education.vn`.

## 5. Directory map

```text
.
|- public/
|  |- auth/
|  |- logo1.png
|  |- logo*.png
|- src/
|  |- api/
|  |  |- authRef.ts
|  |  |- instance.ts
|  |- components/
|  |  |- Common/
|  |  |- Form/
|  |  |- Icons/
|  |  |- Sidebar/
|  |  |- ui/
|  |- context/
|  |  |- popup-context.tsx
|  |- data/
|  |- hooks/
|  |  |- debounce.ts
|  |  |- use-mobile.ts
|  |  |- useProfile.ts
|  |- pages/
|  |  |- Classes/
|  |  |- Exams/
|  |  |- ClassPayment/
|  |  |- ExamPayment/
|  |  |- OrderPayment/
|  |  |- Users/
|  |  |- Profile/
|  |  |- Login/
|  |  |- Dashboard/
|  |  |- PrivateRoute.tsx
|  |  |- RoleRoute.tsx
|  |  |- NotFound.tsx
|  |- services/
|  |  |- auth.service.ts
|  |  |- class.service.ts
|  |  |- classSchedules.service.ts
|  |  |- certificate.service.ts
|  |  |- doctor.service.ts
|  |  |- exam.service.ts
|  |  |- payment.service.ts
|  |  |- subject.service.ts
|  |  |- user.service.ts
|  |- types/
|  |  |- index.d.ts
|  |  |- schemas/
|  |- utils/
|  |- App.tsx
|  |- Layout.tsx
|  |- main.tsx
|- package.json
|- vite.config.ts
|- tsconfig.json
```

## 6. Chức năng theo thư mục

### `src/api`

- `authRef.ts`
  - Lưu access token trong memory ref.
- `instance.ts`
  - Axios instance dùng chung.
  - Gắn `Authorization` header từ `authRef.token`.
  - Có refresh token flow khi gặp `401/403`.
  - Nếu refresh fail thì chuyển về `/dang-nhap`.

### `src/services`

- Tập trung toàn bộ lời gọi API business.
- Chủ yếu dùng `instance.get/post/put/patch/delete`.
- Đây là lớp service chính cho các page `useQuery` và `useMutation`.

### `src/pages`

- Chứa màn hình chính theo domain nghiệp vụ.
- Mỗi thư mục page thường gồm:
  - `index.tsx`: danh sách hoặc trang chính
  - detail/create/edit/dialog/component phụ trợ

### `src/components`

- `ui/`
  - Bộ component nền tảng theo kiểu `shadcn/Radix`: button, dialog, table, breadcrumb, select, sidebar, form...
- `Common/`
  - Component dùng chung theo nghiệp vụ: `DatePicker`, `DeleteConfirm`, `Loading`, `GoogleMap`, `CopyButton`, `Tag`, `SubmitButton`...
- `Sidebar/`
  - Sidebar desktop/mobile và menu người dùng.

### `src/hooks`

- `useProfile`
  - Query profile hiện tại từ backend.
- `useDebounce`
  - Debounce giá trị tìm kiếm.
- `use-mobile`
  - Kiểm tra breakpoint mobile.

### `src/types`

- Khai báo model dữ liệu chính:
  - `IClass`
  - `IExamSession`
  - `IClassPayment`
  - `IExamPayment`
  - `IOrder`
  - `IUser`
  - `ISubject`
  - `ICertification`
  - `IExamLocation`

## 7. Màn hình chính và trách nhiệm

### Authentication

- [`src/pages/Login/index.tsx`](./src/pages/Login/index.tsx)
  - Đăng nhập bằng Google.
  - Dùng `GoogleOAuthProvider`.
- [`src/pages/Login/components/oauth-buttons.tsx`](./src/pages/Login/components/oauth-buttons.tsx)
  - Xử lý nút OAuth thực tế.

### Classes

- [`src/pages/Classes/index.tsx`](./src/pages/Classes/index.tsx)
  - Danh sách lớp.
  - Tìm kiếm, lọc theo môn, sắp xếp, phân trang.
  - Khóa/mở lớp.
- [`src/pages/Classes/AddClass.tsx`](./src/pages/Classes/AddClass.tsx)
  - Tạo lớp mới.
- [`src/pages/Classes/EditClass.tsx`](./src/pages/Classes/EditClass.tsx)
  - Chỉnh sửa lớp.
- [`src/pages/Classes/ClassDetail.tsx`](./src/pages/Classes/ClassDetail.tsx)
  - Xem chi tiết lớp, lịch học.
- [`src/pages/Classes/ClassRegistrations.tsx`](./src/pages/Classes/ClassRegistrations.tsx)
  - Danh sách học viên theo lớp.
- [`src/pages/Classes/components/ChangeClassDialog.tsx`](./src/pages/Classes/components/ChangeClassDialog.tsx)
  - Chuyển học viên sang lớp khác bằng API patch.

### Exams

- [`src/pages/Exams/index.tsx`](./src/pages/Exams/index.tsx)
  - Danh sách ca thi.
  - Lọc theo khu vực, sắp xếp, phân trang.
  - Khóa/mở ca thi.
  - Xuất Excel đăng ký theo ngày/khu vực.
- [`src/pages/Exams/AddExam.tsx`](./src/pages/Exams/AddExam.tsx)
  - Tạo ca thi.
- [`src/pages/Exams/EditExam.tsx`](./src/pages/Exams/EditExam.tsx)
  - Cập nhật ca thi.
- [`src/pages/Exams/ExamDetail.tsx`](./src/pages/Exams/ExamDetail.tsx)
  - Xem chi tiết ca thi.
- [`src/pages/Exams/ExamRegistrations.tsx`](./src/pages/Exams/ExamRegistrations.tsx)
  - Danh sách thí sinh theo ca thi.
- [`src/pages/Exams/components/ChangeExamDialog.tsx`](./src/pages/Exams/components/ChangeExamDialog.tsx)
  - Chuyển thí sinh sang ca thi khác.

### Payments

- [`src/pages/ClassPayment/index.tsx`](./src/pages/ClassPayment/index.tsx)
  - Danh sách thanh toán lớp.
  - Tìm kiếm, lọc trạng thái, sắp xếp, xác nhận thanh toán, xóa đơn chưa thanh toán quá hạn.
- [`src/pages/ExamPayment/index.tsx`](./src/pages/ExamPayment/index.tsx)
  - Danh sách thanh toán ca thi.
  - Tìm kiếm theo tên/CCCD/SĐT, xác nhận thanh toán, xóa đơn chưa thanh toán quá hạn, xuất Excel theo ngày/khu vực thi.
- [`src/pages/OrderPayment/index.tsx`](./src/pages/OrderPayment/index.tsx)
  - Danh sách order đã thanh toán dành cho `ACCOUNTANT`.
  - Tìm theo mã đơn.
  - Xuất Excel theo khoảng ngày.

### Users / Profile

- [`src/pages/Users/index.tsx`](./src/pages/Users/index.tsx)
  - Quản lý user.
  - Tạo tài khoản qua Google SSO.
  - Cập nhật role.
  - Xem chi tiết user.
- [`src/pages/Users/UserDetail.tsx`](./src/pages/Users/UserDetail.tsx)
  - Chi tiết tài khoản.
- [`src/pages/Profile/index.tsx`](./src/pages/Profile/index.tsx)
  - Hồ sơ cá nhân.
- [`src/pages/Profile/components/profile-form.tsx`](./src/pages/Profile/components/profile-form.tsx)
  - Cập nhật thông tin cá nhân bằng `PUT /users/me`.

## 8. API service calls

### Axios instance và auth flow

- File: [`src/api/instance.ts`](./src/api/instance.ts)
- Base URL: `import.meta.env.VITE_BACKEND_URL`
- `withCredentials: true`
- Header mặc định: `Content-Type: application/json`
- Timeout: `10000ms`
- Request interceptor:
  - Nếu có `authRef.token` thì thêm `Authorization: Bearer <token>`
- Response interceptor:
  - Nếu `401/403` và request chưa retry:
    - Gọi `POST /auth/refresh`
    - Cập nhật token mới
    - Replay request cũ
  - Nếu refresh fail:
    - redirect `/dang-nhap`

## 9. Danh sách API theo service

### `src/services/auth.service.ts`

| Function | Method | Endpoint | Mục đích |
|---|---|---|---|
| `loginGoogleService(payload)` | `POST` | `/auth/login/google` | Đăng nhập Google |
| `loginFacebookService(body)` | `POST` | `/auth/facebook-login` | Đăng nhập Facebook |
| `forgetPasswordService(body)` | `POST` | `/auth/forgot-password` | Quên mật khẩu |

### `src/services/class.service.ts`

| Function | Method | Endpoint | Mục đích |
|---|---|---|---|
| `getClass(searchOptions)` | `GET` | `/classes` | Lấy danh sách lớp |
| `createClass(classData)` | `POST` | `/classes` | Tạo lớp |
| `updateClass(id, classData)` | `PUT` | `/classes/:id` | Cập nhật lớp |
| `getClassById(id)` | `GET` | `/classes/:id` | Chi tiết lớp |
| `deleteClass(id)` | `DELETE` | `/classes/:id` | Xóa lớp |
| `addSchedule(schedule)` | `POST` | `/class-schedules` | Thêm lịch học |
| `getStudentsInClass(classId, searchOptions)` | `GET` | `/class-registrations/class/:classId` | Học viên trong lớp |
| `getRelevantClasses(classId)` | `GET` | `/classes/available-class/relevant-class?classId=` | Lớp khả dụng liên quan |
| `updateClassStatus(id, isAvailable)` | `PATCH` | `/classes/set-availability` | Khóa/mở lớp |

### `src/services/classSchedules.service.ts`

| Function | Method | Endpoint | Mục đích |
|---|---|---|---|
| `createClassSchedule(classSchedule)` | `POST` | `/class-schedules` | Tạo lịch học |
| `updateClassSchedule(id, classSchedule)` | `PUT` | `/class-schedules/:id` | Sửa lịch học |
| `getClassScheduleById(id)` | `GET` | `/class-schedules/:id` | Lấy lịch học |
| `deleteClassSchedule(id)` | `DELETE` | `/class-schedules/:id` | Xóa lịch học |

### `src/services/exam.service.ts`

| Function | Method | Endpoint | Mục đích |
|---|---|---|---|
| `getExamSessions(searchOptions)` | `GET` | `/exam-sessions` | Danh sách ca thi |
| `getExamLocations()` | `GET` | `/exam-locations/active` | Danh sách khu vực thi |
| `createExamSession(data)` | `POST` | `/exam-sessions` | Tạo ca thi |
| `updateExamSession(id, data)` | `PUT` | `/exam-sessions/:id` | Sửa ca thi |
| `getExamSessionById(id)` | `GET` | `/exam-sessions/:id` | Chi tiết ca thi |
| `deleteExamSession(id)` | `DELETE` | `/exam-sessions/:id` | Xóa ca thi |
| `addExamSchedule(schedule)` | `POST` | `/exam-schedules` | Thêm lịch thi |
| `getExamRegistrations(examId, searchOptions)` | `GET` | `/exam-registrations/exam-sessions/:examId` | Danh sách thí sinh |
| `getAvailableExamSessions()` | `GET` | `/exam-sessions/available/all` | Ca thi đang mở |
| `updateExamSessionStatus(id, isAvailable)` | `PATCH` | `/exam-sessions/set-availability` | Khóa/mở ca thi |

### `src/services/payment.service.ts`

| Function | Method | Endpoint | Mục đích |
|---|---|---|---|
| `getClassPayments(searchOptions)` | `GET` | `/class-registrations/all` | Danh sách thanh toán lớp |
| `getExamPayments(searchOptions)` | `GET` | `/exam-registrations/all` | Danh sách thanh toán ca thi |
| `getAllOrders(searchOptions)` | `GET` | `/orders/paid-orders` | Danh sách order thanh toán |
| `deleteUnpaidClassPayments()` | `DELETE` | `/class-registrations/unpaid/all` | Xóa đơn lớp chưa thanh toán quá hạn |
| `deleteUnpaidExamPayments()` | `DELETE` | `/exam-registrations/unpaid/all` | Xóa đơn thi chưa thanh toán quá hạn |
| `getPaymentById(id)` | `GET` | `/class-registrations/:id` | Chi tiết thanh toán lớp |
| `confirmPayment({ code, paidAmount })` | `PATCH` | `/orders/payment-status` | Xác nhận thanh toán |
| `deleteExamPayment(id)` | `DELETE` | `/exam-registrations/:id` | Xóa thanh toán thi |
| `deleteClassPayment(id)` | `DELETE` | `/class-registrations/:id` | Xóa thanh toán lớp |
| `exportPaidOrders(date)` | `GET` | `/orders/export/excel/paid-orders` | Xuất Excel thanh toán |

### `src/services/user.service.ts`

| Function | Method | Endpoint | Mục đích |
|---|---|---|---|
| `getUsers({ page, keyword })` | `GET` | `/users` | Danh sách user |
| `createUser(userData)` | `POST` | `/users` | Tạo user |
| `updateUser(id, userData)` | `PUT` | `/users/:id` | Sửa user |
| `getUserById(id)` | `GET` | `/users/:id` | Chi tiết user |
| `deleteUser(id)` | `DELETE` | `/users/:id` | Xóa user |

### `src/services/subject.service.ts`

| Function | Method | Endpoint | Mục đích |
|---|---|---|---|
| `getSubjects()` | `GET` | `/subjects/active` | Danh sách môn học active |
| `getSubjectById(id)` | `GET` | `/subjects/:id` | Chi tiết môn học |

### `src/services/certificate.service.ts`

| Function | Method | Endpoint | Mục đích |
|---|---|---|---|
| `getCertificates()` | `GET` | `/certificates` | Danh sách chứng chỉ |
| `getCertificateById(id)` | `GET` | `/certificates/:id` | Chi tiết chứng chỉ |

### `src/services/doctor.service.ts`

| Function | Method | Endpoint | Mục đích |
|---|---|---|---|
| `getClass(searchOptions)` | `GET` | `/doctors/all` | Lấy danh sách doctor |
| `createClass(classData)` | `POST` | `/doctors/create` | Tạo doctor |
| `updateClass(classData)` | `PUT` | `/doctors/update` | Sửa doctor |
| `getClassById(id)` | `GET` | `/doctors/:id` | Chi tiết doctor |
| `deleteClass(id)` | `DELETE` | `/doctors/:id` | Xóa doctor |

## 10. API calls trực tiếp ngoài service

Một số file gọi `instance` trực tiếp thay vì thông qua `src/services`:

| File | Method | Endpoint | Mục đích |
|---|---|---|---|
| `src/Layout.tsx` | `POST` | `/auth/logout` | Logout |
| `src/components/Sidebar/MobileSidebar.tsx` | `POST` | `/auth/logout` | Logout trên mobile |
| `src/hooks/useProfile.ts` | `GET` | `/users/information` | Lấy profile hiện tại |
| `src/pages/Users/index.tsx` | `PATCH` | `/users/update-role` | Đổi role user |
| `src/pages/Users/index.tsx` | `POST` | `/users/google-sso` | Tạo tài khoản qua Google SSO |
| `src/pages/Profile/components/profile-form.tsx` | `PUT` | `/users/me` | Cập nhật hồ sơ |
| `src/pages/Profile/components/profile-form.tsx` | `GET` | `/users/information` | Refetch profile |
| `src/pages/Classes/components/ChangeClassDialog.tsx` | `PATCH` | `/classes/modify/user-class` | Chuyển học viên sang lớp khác |
| `src/pages/Exams/components/ChangeExamDialog.tsx` | `PATCH` | `/exam-sessions/modify/user-exam-session` | Chuyển thí sinh sang ca thi khác |
| `src/pages/Exams/index.tsx` | `GET` | `/exam-registrations/export/paid-registrations` | Export Excel theo ngày/khu vực |
| `src/pages/ExamPayment/index.tsx` | `GET` | `/exam-registrations/export/paid-registrations` | Export Excel theo ngày/khu vực |
| `src/pages/OrderPayment/index.tsx` | `GET` | `/orders/export/excel/paid-orders` | Export Excel theo khoảng ngày |

## 11. Hook, context và utility chính

### Hooks

- [`src/hooks/useProfile.ts`](./src/hooks/useProfile.ts)
  - `useQuery(['profile'])`
  - API: `GET /users/information`
  - Trả ra `{ profile, isLoading, error }`
- [`src/hooks/debounce.ts`](./src/hooks/debounce.ts)
  - Dùng debounce cho input search ở nhiều page.
- [`src/hooks/use-mobile.ts`](./src/hooks/use-mobile.ts)
  - Kiểm tra trạng thái mobile.

### Context

- [`src/context/popup-context.tsx`](./src/context/popup-context.tsx)
  - Quản lý popup text đơn giản.
  - Expose `show`, `hide`, `visible`, `text`.

### Utils

- [`src/utils/cn.ts`](./src/utils/cn.ts)
  - Hàm `cn(...inputs)` để merge className.

## 12. Validation schema

- [`src/types/schemas/index.ts`](./src/types/schemas/index.ts)
  - `classSchema`
  - `examSessionSchema`
  - `ExamSchema`

Các schema này được dùng cùng `react-hook-form` và `zod` để validate form tạo/sửa lớp và ca thi.

## 13. Sidebar navigation

Khai báo tại [`src/components/Sidebar/SidebarTabs.ts`](./src/components/Sidebar/SidebarTabs.ts):

| Label | Link | Roles |
|---|---|---|
| Lớp khai giảng | `/lop-khai-giang` | `ADMIN`, `SALE`, `MODERATOR` |
| Ca thi | `/ca-thi` | `ADMIN`, `SALE`, `MODERATOR` |
| Thanh toán lớp học | `/thanh-toan-lop-hoc` | `ADMIN`, `SALE`, `MODERATOR` |
| Thanh toán ca thi | `/thanh-toan-ca-thi` | `ADMIN`, `SALE`, `MODERATOR` |
| Quản lý tài khoản | `/quan-ly-tai-khoan` | `ADMIN`, `MODERATOR` |
| Tài khoản của tôi | `/tai-khoan` | `ADMIN`, `SALE`, `MODERATOR`, `ACCOUNTANT` |
| Quản lý thanh toán | `/thanh-toan` | `ACCOUNTANT` |

## 14. Những function/module đáng chú ý

### Core app functions

- `App()`
  - Router gốc của toàn ứng dụng.
- `DashboardLayout()`
  - Shell sau đăng nhập, chứa sidebar/header/logout.
- `useProfile()`
  - Điểm lấy profile quan trọng nhất của app.
- `processQueue(error, token)`
  - Xử lý queue request bị treo trong lúc refresh token.

### Business page functions thường gặp

- `handleLogout()`
  - Logout, clear query cache, điều hướng về login.
- `handleChangePage(newPage)`
  - Có mặt ở nhiều màn phân trang.
- `handleReload()`
  - Refetch thủ công, thường có cooldown 5 giây ở màn payment.
- `handleConfirmPayment(code, paidAmount)`
  - Xác nhận thanh toán order.
- `handleDownloadFile()`
  - Export file Excel ở `Exams`, `ExamPayment`, `OrderPayment`.

## 15. Query keys đang dùng

Các `queryKey` chính:

- `['profile']`
- `['classes', page, debouncedSearch, orderBy, filterBy]`
- `['subjects']`
- `['exams', page, sortBy, filterBy]`
- `['exam-locations']`
- `['payments', page, debouncedSearch, sortBy, filterBy]`
- `['payments', page, debouncedSearch]`
- `['users', page, search]`

## 16. Nhận xét nhanh về cấu trúc hiện tại

- Điểm tốt:
  - Đã tách `services` khá rõ cho phần lớn API.
  - `React Query` được dùng đúng vai trò cho fetch/mutation.
  - Router và role guard rõ ràng.
  - Types domain tương đối đầy đủ.
- Điểm cần lưu ý:
  - Vẫn còn nhiều nơi gọi `instance` trực tiếp trong page/component thay vì gom hết vào `services`.
  - Có file `doctor.service.ts` nhưng naming function bên trong vẫn là `getClass/createClass/updateClass`, dễ gây nhầm.
  - `src/store/index.ts` hiện gần như chưa dùng.
  - `src/components/ui/` rất lớn, chủ yếu là reusable primitives, không phải domain logic.

## 17. File nên đọc đầu tiên nếu onboarding

1. `package.json`
2. `src/main.tsx`
3. `src/App.tsx`
4. `src/Layout.tsx`
5. `src/api/instance.ts`
6. `src/hooks/useProfile.ts`
7. `src/services/*.service.ts`
8. `src/pages/Classes/index.tsx`
9. `src/pages/Exams/index.tsx`
10. `src/pages/ClassPayment/index.tsx`
11. `src/pages/ExamPayment/index.tsx`
12. `src/pages/Users/index.tsx`

---

Tài liệu này được tổng hợp từ codebase hiện tại trong repo để phục vụ đọc hiểu nhanh kiến trúc, chức năng, thư mục và các lời gọi API/service.

