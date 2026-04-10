# Better Auth API Notes For Frontend

Base auth URL mới:

`/api/v1/auth`

## 1. Các API auth cũ đã được thay

| Mục đích | API cũ | API mới |
|---|---|---|
| Đăng ký | `POST /api/v1/auth/register` | `POST /api/v1/auth/sign-up/email` |
| Đăng nhập email/password | `POST /api/v1/auth/login` | `POST /api/v1/auth/sign-in/email` |
| Google login | `POST /api/v1/auth/google/checkpoint` | `POST /api/v1/auth/sign-in/social` với `provider: "google"` |
| Quên mật khẩu | `POST /api/v1/auth/forgot` | `POST /api/v1/auth/request-password-reset` |
| Reset mật khẩu | `POST /api/v1/auth/reset-password` | `GET /api/v1/auth/reset-password/:token` và `POST /api/v1/auth/reset-password` |
| Gửi lại email verify | `POST /api/v1/auth/resend/register` | `POST /api/v1/auth/send-verification-email` |
| Verify email | `POST /api/v1/auth/verify/register` | `GET /api/v1/auth/verify-email` |
| Logout | `POST /api/v1/auth/logout` | `POST /api/v1/auth/sign-out` |
| Lấy session hiện tại | `POST /api/v1/auth/refresh-token` | `GET /api/v1/auth/get-session` |

## 2. Payload FE cần gọi

### Đăng ký
`POST /api/v1/auth/sign-up/email`

```json
{
  "name": "Nguyen Van A",
  "email": "a@gmail.com",
  "password": "12345678",
  "callbackURL": "http://localhost:3001/auth/verify-success"
}
```

### Đăng nhập
`POST /api/v1/auth/sign-in/email`

```json
{
  "email": "a@gmail.com",
  "password": "12345678",
  "rememberMe": true
}
```

### Đăng nhập Google
`POST /api/v1/auth/sign-in/social`

```json
{
  "provider": "google",
  "callbackURL": "http://localhost:3001"
}
```

Response thường trả về `url`, FE redirect browser sang URL đó.

### Lấy session hiện tại
`GET /api/v1/auth/get-session`

Response khi đã đăng nhập:

```json
{
  "session": {
    "id": "...",
    "token": "...",
    "expiresAt": "..."
  },
  "user": {
    "id": "...",
    "email": "a@gmail.com",
    "name": "Nguyen Van A",
    "emailVerified": true
  }
}
```

### Logout
`POST /api/v1/auth/sign-out`

### Quên mật khẩu
`POST /api/v1/auth/request-password-reset`

```json
{
  "email": "a@gmail.com",
  "redirectTo": "http://localhost:3001/reset-password"
}
```

Mail sẽ chứa link backend dạng:

`/api/v1/auth/reset-password/:token?callbackURL=<redirectTo>`

Backend sẽ redirect về FE kèm query `token`.

### Đặt lại mật khẩu
`POST /api/v1/auth/reset-password`

```json
{
  "token": "token_nhan_tu_query",
  "newPassword": "newPassword123"
}
```

### Gửi lại email xác thực
`POST /api/v1/auth/send-verification-email`

```json
{
  "email": "a@gmail.com",
  "callbackURL": "http://localhost:3001/auth/verify-success"
}
```

### Xác thực email
FE không cần tự verify token.

User click link trong mail:

`GET /api/v1/auth/verify-email?token=...&callbackURL=http://localhost:3001/auth/verify-success`

Backend sẽ verify rồi redirect về `callbackURL`.

## 3. Lưu ý quan trọng cho Frontend

- Auth mới dùng cookie/session của Better Auth, nên khi gọi auth API cần `credentials: "include"`.
- Không dùng các route cũ như `register`, `login`, `forgot`, `logout`, `refresh-token` nữa.
- Google OAuth callback của backend là `/api/v1/auth/callback/google`.
- Hiện tại trong backend, nhiều business API ngoài nhóm auth vẫn đang dùng middleware JWT cũ.
- `session.token` của Better Auth không nên xem là access token JWT cũ để gắn vào `Authorization: Bearer ...`.
- Vì vậy đợt FE này nên hiểu phạm vi đổi là `luồng auth mới`; phần gọi business API protected có thể vẫn cần backend chỉnh thêm để đồng bộ hoàn toàn.

## 4. Gợi ý FE implementation

- Login/Register/Forgot/Reset/Verify nên chuyển hết sang gọi các route Better Auth ở trên.
- Mỗi lần app load, gọi `GET /api/v1/auth/get-session` để biết user đang đăng nhập hay chưa.
- Nếu dùng `fetch`, nhớ thêm `credentials: "include"`.
- Nếu dùng `axios`, nhớ bật `withCredentials: true`.
