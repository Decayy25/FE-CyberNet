# ✅ Implementation Checklist: Migrasi Backend ke Next.js

## 🎯 Fase 1: Persiapan (1-2 jam)

### 1.1 Backup Project
- [ ] Buat copy folder project ke `project-backup/`
- [ ] Commit ke git dengan message "backup: pre-migration state"
- [ ] Pastikan semua progress sudah di-commit

### 1.2 Setup Environment
- [ ] Buat file `.env.local` di root project
- [ ] Isi semua environment variables (lihat template di PANDUAN_MIGRASI_KE_NEXTJS.md)
- [ ] Test koneksi MongoDB: `mongosh "mongodb://localhost:27017"`
- [ ] Pastikan JWT_SECRET adalah string yang aman

### 1.3 Update package.json
- [ ] Copy dependencies dari PANDUAN_MIGRASI
- [ ] Hapus `"elysia": "latest"` dan semua Elysia related deps
- [ ] Hapus `"bun-types": "latest"`
- [ ] Pastikan `"next": "16.2.9"` dan React version sesuai
- [ ] Jalankan `npm install`

### 1.4 Struktur Folder
- [ ] Hapus `src/index.ts` (Elysia entry point)
- [ ] Buat folder `src/lib/middleware/`
- [ ] Buat folder `src/pages/api/auth/`
- [ ] Buat folder `src/pages/api/location/`
- [ ] Buat folder `src/pages/api/location/area/`
- [ ] Buat folder `src/pages/api/membership/`
- [ ] Buat folder `src/pages/api/contact/`

---

## 🎯 Fase 2: Middleware & Utilities (30 menit)

### 2.1 Buat Middleware Auth
- [ ] Copy `TEMPLATE_middleware_auth.ts` ke `src/lib/middleware/auth.ts`
- [ ] Pastikan import path benar (gunakan `@/utils/response`)
- [ ] Test compose function untuk multiple middlewares

### 2.2 Verify Utilities
- [ ] Cek `src/utils/env.ts` - pastikan export `process.env` variables
- [ ] Cek `src/utils/database.ts` - pastikan koneksi MongoDB OK
- [ ] Cek `src/utils/response.ts` - verify ResponseHandler format
- [ ] Cek `src/utils/auth.ts` - pastikan tidak ada Elysia specific code

### 2.3 Verify Controllers & Models
- [ ] Cek `src/controllers/admin-auth.controller.ts` - pastikan tidak pakai Elysia context
- [ ] Cek `src/controllers/admin-location.controller.ts` - verify all functions
- [ ] Cek `src/controllers/admin-membership.controller.ts` - verify all functions
- [ ] Pastikan semua controllers return ResponseHandler format

### 2.4 Verify Services
- [ ] Cek `src/services/email.service.ts` - pastikan nodemailer config OK
- [ ] Cek `src/services/location.service.improved.ts` - verify predict function
- [ ] Cek `src/services/location.service.ts` - verify all functions

---

## 🎯 Fase 3: API Routes - Authentication (30 menit)

### 3.1 Create `/api/auth/login.ts`
- [ ] Copy `TEMPLATE_api_auth_login.ts` 
- [ ] Modify untuk import dari controller
- [ ] Verify error handling dan response status
- [ ] Test dengan Postman/curl

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"testadmin","password":"testpass"}'
```

### 3.2 Create `/api/auth/register.ts`
- [ ] Copy dari login template, modify untuk register
- [ ] Verify validation dan error handling
- [ ] Test dengan Postman/curl

---

## 🎯 Fase 4: API Routes - Location (45 menit)

### 4.1 Create `/api/location/index.ts`
- [ ] Copy `TEMPLATE_api_index_route.ts`
- [ ] Modify untuk location controller
- [ ] Implement GET all + POST create
- [ ] Add validation untuk POST body
- [ ] Wrap dengan `withAdminAuth` middleware
- [ ] Test GET dan POST

```bash
# GET
curl http://localhost:3000/api/location

# POST (butuh token)
curl -X POST http://localhost:3000/api/location \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"area":"Jakarta","status":"active"}'
```

### 4.2 Create `/api/location/[id].ts`
- [ ] Copy `TEMPLATE_api_dynamic_route.ts`
- [ ] Modify untuk updateLocation dan removeLocation
- [ ] Implement PUT update + DELETE remove
- [ ] Add ID validation
- [ ] Wrap dengan `withAdminAuth`
- [ ] Test PUT dan DELETE

```bash
# PUT
curl -X PUT http://localhost:3000/api/location/LOCATION_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"area":"Jakarta Baru","status":"inactive"}'

# DELETE
curl -X DELETE http://localhost:3000/api/location/LOCATION_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4.3 Create `/api/location/area/[area].ts`
- [ ] Create handler untuk GET by area
- [ ] Call `getLocationByArea` dari controller
- [ ] NO auth required (public endpoint)
- [ ] Test GET dengan parameter

```bash
curl http://localhost:3000/api/location/area/Jakarta
```

### 4.4 Create `/api/location/predict.ts`
- [ ] Create handler untuk POST predict
- [ ] Call `predictAvailability` dari service
- [ ] NO auth required (public endpoint)
- [ ] Test POST dengan location data

```bash
curl -X POST http://localhost:3000/api/location/predict \
  -H "Content-Type: application/json" \
  -d '{"area":"Jakarta","capacity":100}'
```

---

## 🎯 Fase 5: API Routes - Membership (45 menit)

### 5.1 Create `/api/membership/index.ts`
- [ ] Create handler untuk GET all + POST create
- [ ] Implement same pattern seperti location
- [ ] GET public, POST need auth
- [ ] Test GET dan POST

```bash
# GET
curl http://localhost:3000/api/membership

# POST (butuh token)
curl -X POST http://localhost:3000/api/membership \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"Gold","price":100000}'
```

### 5.2 Create `/api/membership/[id].ts`
- [ ] Create handler untuk GET by id, PUT update, DELETE remove
- [ ] Implement same pattern seperti location
- [ ] Test GET, PUT, DELETE

---

## 🎯 Fase 6: API Routes - Contact (15 menit)

### 6.1 Create `/api/contact/send.ts`
- [ ] Create handler untuk POST send email
- [ ] Call `sendContactMail` dari service
- [ ] NO auth required
- [ ] Verify email service config
- [ ] Test POST

```bash
curl -X POST http://localhost:3000/api/contact/send \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","message":"Hello"}'
```

---

## 🎯 Fase 7: Frontend Configuration (30 menit)

### 7.1 Update axios config
- [ ] Edit `src/config/axios.ts`
- [ ] Change baseURL dari `http://localhost:PORT` ke `/api`
- [ ] Verify interceptors untuk token handling
- [ ] Test localStorage token management

### 7.2 Update .env variables
- [ ] Add `NEXT_PUBLIC_API_URL=http://localhost:3000` ke `.env.local`
- [ ] Verify semua env vars diload dengan benar
- [ ] Test di browser console: `console.log(process.env.NEXT_PUBLIC_API_URL)`

### 7.3 Update API calls di components
- [ ] Cek semua component yang pakai axios
- [ ] Verify endpoint paths sudah updated ke `/api/*`
- [ ] Update query parameters ke dynamic routes format
- [ ] Example: `/location/getbyarea/jakarta` → `/location/area/jakarta`

---

## 🎯 Fase 8: Testing & QA (1-2 jam)

### 8.1 Unit Testing
- [ ] Test auth login flow
- [ ] Test auth token verification
- [ ] Test location CRUD operations
- [ ] Test membership CRUD operations
- [ ] Test contact form submission

### 8.2 Integration Testing
- [ ] Test full admin workflow
- [ ] Test unauthorized requests (should return 401)
- [ ] Test forbidden requests (should return 403)
- [ ] Test invalid method (should return 405)
- [ ] Test validation errors

### 8.3 Manual Testing dengan Postman
- [ ] Create Postman collection dengan semua endpoints
- [ ] Setup environment variable untuk `{{baseUrl}}` dan `{{token}}`
- [ ] Test semua happy path scenarios
- [ ] Test semua error scenarios
- [ ] Test pagination jika ada

### 8.4 Browser Testing
- [ ] Clear browser cache dan localStorage
- [ ] Test login flow di browser
- [ ] Test navigation antar pages
- [ ] Verify network tab - semua requests OK
- [ ] Verify no CORS errors
- [ ] Test dengan DevTools network throttling

---

## 🎯 Fase 9: Database & Deployment (30 menit)

### 9.1 Database Verification
- [ ] Connect ke MongoDB
- [ ] Verify collections sudah ada (admin, location, membership)
- [ ] Verify indexes sudah ada
- [ ] Backup data jika ada

### 9.2 Build & Production Check
- [ ] Run `npm run build`
- [ ] Check build output - no errors
- [ ] Run `npm run start`
- [ ] Verify production build works locally
- [ ] Prepare deployment script

### 9.3 Deployment
- [ ] Update `.env.production` dengan production values
- [ ] Configure hosting (Vercel, AWS, etc)
- [ ] Set environment variables di production
- [ ] Deploy aplikasi
- [ ] Verify production URL accessible
- [ ] Test endpoints di production
- [ ] Monitor error logs

---

## 📝 Testing Scenarios

### Scenario 1: Login & Get Token
```
1. POST /api/auth/login
   ├─ Input: valid identifier + password
   ├─ Expected: status 200, return token
   └─ Verify: token adalah valid JWT
```

### Scenario 2: Protected Endpoint
```
1. POST /api/location (without token)
   ├─ Expected: status 401, error message
   └─ Verify: middleware return unauthorized

2. POST /api/location (with token)
   ├─ Input: valid location data
   ├─ Expected: status 201, location created
   └─ Verify: data saved ke MongoDB
```

### Scenario 3: Invalid Input
```
1. POST /api/location
   ├─ Input: missing required fields
   ├─ Expected: status 400, validation error
   └─ Verify: response message jelas
```

### Scenario 4: Resource Not Found
```
1. GET /api/membership/invalid-id
   ├─ Expected: status 404, not found
   └─ Verify: response message jelas
```

---

## ⏱️ Estimated Timeline

| Fase | Durasi | Status |
|---|---|---|
| 1. Persiapan | 1-2 jam | ⏳ |
| 2. Middleware & Utils | 30 menit | ⏳ |
| 3. Auth Routes | 30 menit | ⏳ |
| 4. Location Routes | 45 menit | ⏳ |
| 5. Membership Routes | 45 menit | ⏳ |
| 6. Contact Routes | 15 menit | ⏳ |
| 7. Frontend Config | 30 menit | ⏳ |
| 8. Testing & QA | 1-2 jam | ⏳ |
| 9. Database & Deploy | 30 menit | ⏳ |
| **TOTAL** | **5-7 jam** | ⏳ |

---

## 🚨 Critical Checkpoints

Sebelum move ke tahap berikutnya, pastikan:

- [ ] **Fase 3**: Auth routes fully tested, token generation working
- [ ] **Fase 4**: Location CRUD fully working, middleware protecting POST/PUT/DELETE
- [ ] **Fase 5**: Membership CRUD fully working
- [ ] **Fase 7**: Frontend can call `/api/*` endpoints without CORS errors
- [ ] **Fase 8**: All integration tests passing
- [ ] **Fase 9**: Production build successful, deployed and monitored

---

## 📊 Success Metrics

Migrasi dianggap sukses jika:

✅ Single server running (hanya Next.js, tidak ada Backend terpisah)  
✅ Semua endpoints accessible dari `/api/*`  
✅ Authentication & authorization working  
✅ No CORS errors  
✅ Database operations working  
✅ Email service working  
✅ Frontend pages loading correctly  
✅ Build time < 1 menit  
✅ No console errors di browser  
✅ All manual tests passing  

---

## 🆘 Emergency Rollback

Jika ada masalah besar:

```bash
# Restore dari backup
rm -rf project
cp -r project-backup project
cd project
git log --oneline
git reset --hard HEAD~N  # where N = number of commits to revert
```

---

Semoga implementasinya lancar! 🚀 Good luck!
