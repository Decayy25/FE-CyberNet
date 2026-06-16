# 🗺️ Quick Reference: Struktur Aplikasi Setelah Migrasi

## 📁 Folder Structure Visualization

```
my-app/
│
├── src/
│   ├── pages/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login.ts          ← POST /api/auth/login
│   │   │   │   └── register.ts       ← POST /api/auth/register
│   │   │   │
│   │   │   ├── location/
│   │   │   │   ├── index.ts          ← GET/POST /api/location
│   │   │   │   ├── [id].ts           ← PUT/DELETE /api/location/[id]
│   │   │   │   ├── area/
│   │   │   │   │   └── [area].ts     ← GET /api/location/area/[area]
│   │   │   │   └── predict.ts        ← POST /api/location/predict
│   │   │   │
│   │   │   ├── membership/
│   │   │   │   ├── index.ts          ← GET/POST /api/membership
│   │   │   │   └── [id].ts           ← GET/PUT/DELETE /api/membership/[id]
│   │   │   │
│   │   │   └── contact/
│   │   │       └── send.ts           ← POST /api/contact/send
│   │   │
│   │   ├── admin/
│   │   │   ├── index.tsx
│   │   │   ├── location.tsx
│   │   │   └── membership.tsx
│   │   │
│   │   ├── auth/
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   │
│   │   ├── _app.tsx
│   │   ├── _document.tsx
│   │   └── index.tsx
│   │
│   ├── lib/
│   │   ├── middleware/
│   │   │   └── auth.ts               ← withAuth, withAdminAuth
│   │   └── helpers/
│   │       └── response-formatter.ts
│   │
│   ├── controllers/                  ✅ Reuse dari BE
│   │   ├── admin-auth.controller.ts
│   │   ├── admin-location.controller.ts
│   │   └── admin-membership.controller.ts
│   │
│   ├── models/                       ✅ Reuse dari BE
│   │   ├── admin.models.ts
│   │   ├── location.models.ts
│   │   ├── membership.models.ts
│   │   └── email.models.ts
│   │
│   ├── services/                     ✅ Reuse dari BE
│   │   ├── email.service.ts
│   │   ├── location.service.improved.ts
│   │   ├── auth.service.ts
│   │   └── endpoint.constant.ts
│   │
│   ├── utils/                        ✅ Reuse dari BE
│   │   ├── database.ts
│   │   ├── env.ts
│   │   ├── response.ts
│   │   └── auth.ts
│   │
│   ├── types/                        ✅ Reuse dari BE
│   │   ├── Auth.d.ts
│   │   ├── UI.d.ts
│   │   └── types.ts
│   │
│   ├── components/                   ✅ Dari FE
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── layouts/
│   │   └── modals/
│   │
│   ├── hooks/                        ✅ Dari FE
│   │   ├── useLocation.ts
│   │   ├── useMembership.ts
│   │   └── useLogin.ts
│   │
│   ├── config/                       ✅ Dari FE
│   │   ├── axios.ts
│   │   └── themes.ts
│   │
│   ├── styles/
│   │   └── globals.css
│   │
│   ├── middleware.ts                 ← Next.js middleware (optional)
│   │
│   └── types.ts
│
├── .env.local                        ← Environment variables
├── .env.example
├── next.config.js
├── tsconfig.json
├── package.json
└── README.md
```

---

## 🔀 Route Mapping: Elysia → Next.js

| Elysia (Old) | Next.js (New) | Method | Auth |
|---|---|---|---|
| `POST /api/auth/login` | `/api/auth/login` | POST | ❌ |
| `POST /api/auth/register` | `/api/auth/register` | POST | ❌ |
| `GET /api/location/get` | `/api/location` | GET | ❌ |
| `POST /api/location/add` | `/api/location` | POST | ✅ |
| `GET /api/location/getbyarea/:area` | `/api/location/area/[area]` | GET | ❌ |
| `PUT /api/location/update/:id` | `/api/location/[id]` | PUT | ✅ |
| `DELETE /api/location/delete/:id` | `/api/location/[id]` | DELETE | ✅ |
| `POST /api/location/predict` | `/api/location/predict` | POST | ❌ |
| `GET /api/membership/get` | `/api/membership` | GET | ❌ |
| `GET /api/membership/getby/:id` | `/api/membership/[id]` | GET | ❌ |
| `POST /api/membership/add` | `/api/membership` | POST | ✅ |
| `PUT /api/membership/update/:id` | `/api/membership/[id]` | PUT | ✅ |
| `DELETE /api/membership/remove/:id` | `/api/membership/[id]` | DELETE | ✅ |
| `POST /contact/send` | `/api/contact/send` | POST | ❌ |

---

## 🎯 File Copy Checklist

### Yang Perlu Di-Copy Langsung (Tanpa Perubahan)
- ✅ `src/controllers/*`
- ✅ `src/models/*`
- ✅ `src/services/*`
- ✅ `src/types/*`
- ✅ `src/components/*`
- ✅ `src/hooks/*`
- ✅ `src/pages/admin/*`
- ✅ `src/pages/auth/*`
- ✅ `src/pages/index.tsx`

### Yang Perlu Dimodifikasi
- 🔄 `src/utils/database.ts` - Sudah OK (gunakan `process.env`)
- 🔄 `src/utils/env.ts` - Sudah OK (export `process.env` vars)
- 🔄 `src/config/axios.ts` - Update baseURL ke `/api`

### Yang Perlu Dibuat Baru
- 🆕 `src/lib/middleware/auth.ts` - Adapter middleware
- 🆕 `src/pages/api/auth/login.ts`
- 🆕 `src/pages/api/auth/register.ts`
- 🆕 `src/pages/api/location/index.ts`
- 🆕 `src/pages/api/location/[id].ts`
- 🆕 `src/pages/api/location/area/[area].ts`
- 🆕 `src/pages/api/location/predict.ts`
- 🆕 `src/pages/api/membership/index.ts`
- 🆕 `src/pages/api/membership/[id].ts`
- 🆕 `src/pages/api/contact/send.ts`
- 🆕 `.env.local`
- 🆕 `tsconfig.json` (dengan path aliases)

### Yang Bisa Dihapus
- ❌ `src/index.ts` (Elysia entry point)
- ❌ Folder `src/middleware/` (jika hanya ada acl.middleware.ts)
- ❌ Backend dependencies dari `package.json`

---

## 🚀 Development Workflow

### Start Development Server
```bash
npm run dev
# Akses: http://localhost:3000
```

### Test API Endpoint
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"admin","password":"password"}'

# Get Token dari response
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Get All Locations
curl -X GET http://localhost:3000/api/location

# Create Location (butuh token)
curl -X POST http://localhost:3000/api/location \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"area":"Jakarta Pusat","status":"active"}'
```

---

## 📊 Environment Variables (.env.local)

```env
# =========================
# DATABASE
# =========================
DATABASE_URL=mongodb://localhost:27017/my_app_db

# =========================
# AUTHENTICATION
# =========================
JWT_SECRET=your_super_secret_key_min_32_chars_recommended

# =========================
# EMAIL SERVICE
# =========================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-specific-password
SMTP_FROM=noreply@yourapp.com

# =========================
# NEXT.JS
# =========================
NEXT_PUBLIC_API_URL=http://localhost:3000

# Production:
# NEXT_PUBLIC_API_URL=https://yourdomain.com

# =========================
# NODE ENV
# =========================
NODE_ENV=development
```

---

## 💡 Common Patterns

### 1️⃣ Simple GET Endpoint (No Auth)
```typescript
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  const result = await getDataService();
  return res.json(result);
}
```

### 2️⃣ Protected POST Endpoint (Require Auth)
```typescript
const handler = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  const result = await createDataService(req.body);
  return res.status(201).json(result);
};

export default withAuth(handler);
```

### 3️⃣ Dynamic Route dengan Multiple Methods
```typescript
const handler = async (req, res) => {
  const { id } = req.query;
  
  if (req.method === 'GET') {
    const result = await getByIdService(id);
    return res.json(result);
  }
  
  if (req.method === 'PUT') {
    const result = await updateService(id, req.body);
    return res.json(result);
  }
  
  if (req.method === 'DELETE') {
    const result = await deleteService(id);
    return res.json(result);
  }
  
  return res.status(405).json({ error: 'Method not allowed' });
};

export default withAdminAuth(handler);
```

---

## ⚠️ Common Pitfalls & Solutions

| Problem | Solution |
|---|---|
| **CORS Error** | Pastikan axios baseURL benar: `/api` bukan `http://localhost:PORT` |
| **Token Undefined** | Pastikan `process.env.JWT_SECRET` sudah di `.env.local` |
| **Database Connection Error** | Pastikan MongoDB running dan `DATABASE_URL` benar |
| **401 Unauthorized** | Pastikan token dikirim dengan `Authorization: Bearer <token>` |
| **500 Internal Error** | Cek console logs, pastikan semua env vars ada |
| **Module Not Found** | Pastikan path aliases di `tsconfig.json` benar, cek folder struktur |

---

## 🎓 Next Steps

1. ✅ Copy struktur folder baru
2. ✅ Copy dependencies yang relevant ke `package.json`
3. ✅ Copy source code dari `controllers/`, `models/`, `services/`, `utils/`
4. ✅ Buat `src/lib/middleware/auth.ts`
5. ✅ Buat semua API routes di `src/pages/api/`
6. ✅ Update `.env.local` dengan semua env vars
7. ✅ Update `src/config/axios.ts` baseURL
8. ✅ Run `npm install`
9. ✅ Test dengan `npm run dev`
10. ✅ Deploy single app ke production

---

## 📞 Debugging Tips

### Enable Console Logs
```typescript
console.log('Incoming request:', {
  method: req.method,
  url: req.url,
  headers: req.headers,
  query: req.query,
});
```

### Check Request/Response
```typescript
// Middleware untuk log semua requests
export const withLogging = (handler) => {
  return async (req, res) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    const response = await handler(req, res);
    console.log(`Response status: ${res.statusCode}`);
    return response;
  };
};

export default withLogging(yourHandler);
```

---

Selamat mengembangkan aplikasi yang lebih baik! 🚀
