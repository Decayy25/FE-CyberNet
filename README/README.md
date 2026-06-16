# 📋 Panduan Migrasi: Elysia → Next.js API Routes (Serverless)

## 🎯 Tujuan
Menggabungkan Backend (Elysia) dan Frontend (Next.js) menjadi **1 service** dengan Next.js API Routes, sehingga:
- ✅ Hanya perlu run 1 command (`npm run dev`)
- ✅ Deploy sebagai 1 unit (serverless di Vercel, etc)
- ✅ Tidak perlu lagi port 38471
- ✅ Lebih sederhana dan lebih cepat

---

## 📦 Step 1: Update Dependencies

Hapus dependency Elysia dan tambah yang dibutuhkan:

```json
{
  "dependencies": {
    // HAPUS INI:
    // "elysia": "latest"
    // "@elysia/cors": "^1.4.2"
    
    // TETAP (dari Backend):
    "@types/bcrypt": "^6.0.0",
    "@types/jsonwebtoken": "^9.0.10",
    "@types/nodemailer": "^8.0.0",
    "bcrypt": "^6.0.0",
    "jsonwebtoken": "^9.0.3",
    "mongodb": "^7.2.0",
    "natural": "7.0.5",
    "nodemailer": "^8.0.7",
    "dotenv": "^17.4.2",
    
    // DARI FRONTEND (SUDAH ADA):
    "next": "16.2.9",
    "react": "19.2.4",
    "react-dom": "19.2.4",
    "axios": "^1.17.0"
  }
}
```

---

## 🏗️ Step 2: Struktur Folder Baru

```
my-app/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/                      # API Routes (Backend)
│   │   │   ├── auth/
│   │   │   │   ├── login/
│   │   │   │   │   └── route.ts
│   │   │   │   └── register/
│   │   │   │       └── route.ts
│   │   │   ├── location/
│   │   │   │   ├── route.ts          # GET /api/location, POST /api/location
│   │   │   │   ├── [id]/
│   │   │   │   │   └── route.ts      # PUT, DELETE /api/location/[id]
│   │   │   │   ├── predict/
│   │   │   │   │   └── route.ts
│   │   │   │   └── area/
│   │   │   │       └── [area]/
│   │   │   │           └── route.ts
│   │   │   ├── membership/
│   │   │   │   ├── route.ts          # GET, POST
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts      # GET, PUT, DELETE
│   │   │   └── contact/
│   │   │       └── route.ts
│   │   ├── page.tsx                  # Home page
│   │   ├── layout.tsx
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   ├── dashboard/
│   │   │   ├── location/
│   │   │   └── membership/
│   │   └── auth/
│   │       └── login/
│   │           └── page.tsx
│   ├── components/                   # Components FE
│   ├── hooks/                        # Hooks
│   ├── lib/                          # Utilities
│   │   ├── db.ts                     # Database connection
│   │   ├── auth.ts                   # Auth utilities
│   │   └── response.ts               # Response formatter
│   ├── middleware.ts                 # Next.js middleware (auth check)
│   └── types/                        # TypeScript types
├── public/
├── .env.local                        # Environment variables
├── package.json
├── tsconfig.json
├── next.config.js
└── middleware.ts                     # Auth middleware
```

---

## ⚙️ Step 3: Convert API Routes

### 3.1 Auth Routes

**Dari Elysia:**
```typescript
.post("/login", async ({ body }) => await AdminLogin(body))
```

**Ke Next.js (`src/app/api/auth/login/route.ts`):**
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { AdminLogin } from '@/lib/controllers/admin-auth.controller';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await AdminLogin(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
```

---

### 3.2 Location Routes dengan Dynamic Params

**`src/app/api/location/route.ts`** (GET, POST):
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getLocation, addLocation } from '@/lib/controllers/admin-location.controller';
import { authGuard, adminGuard } from '@/lib/middleware/acl.middleware';

export async function GET(request: NextRequest) {
  try {
    const result = await getLocation();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check auth
    const authCheck = await authGuard(request);
    if (authCheck !== true) return NextResponse.json(authCheck, { status: 401 });
    
    const adminCheck = await adminGuard(request);
    if (adminCheck !== true) return NextResponse.json(adminCheck, { status: 403 });
    
    const body = await request.json();
    const result = await addLocation(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
```

**`src/app/api/location/[id]/route.ts`** (PUT, DELETE):
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { updateLocation, removeLocationById } from '@/lib/controllers/admin-location.controller';
import { authGuard, adminGuard } from '@/lib/middleware/acl.middleware';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authCheck = await authGuard(request);
    if (authCheck !== true) return NextResponse.json(authCheck, { status: 401 });
    
    const adminCheck = await adminGuard(request);
    if (adminCheck !== true) return NextResponse.json(adminCheck, { status: 403 });
    
    const body = await request.json();
    const result = await updateLocation(params.id, body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authCheck = await authGuard(request);
    if (authCheck !== true) return NextResponse.json(authCheck, { status: 401 });
    
    const adminCheck = await adminGuard(request);
    if (adminCheck !== true) return NextResponse.json(adminCheck, { status: 403 });
    
    const result = await removeLocationById(params.id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
```

**`src/app/api/location/area/[area]/route.ts`** (GET by area):
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getLocationByArea } from '@/lib/controllers/admin-location.controller';

export async function GET(
  request: NextRequest,
  { params }: { params: { area: string } }
) {
  try {
    const result = await getLocationByArea(params.area);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
```

---

### 3.3 Predict Location Route

**`src/app/api/location/predict/route.ts`:**
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { predictAvailability } from '@/lib/services/location.service.improved';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await predictAvailability(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
```

---

### 3.4 Membership Routes

**`src/app/api/membership/route.ts`** (GET, POST):
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getMembership, addMembership } from '@/lib/controllers/admin-membership.controller';
import { authGuard, adminGuard } from '@/lib/middleware/acl.middleware';

export async function GET(request: NextRequest) {
  try {
    const result = await getMembership();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authCheck = await authGuard(request);
    if (authCheck !== true) return NextResponse.json(authCheck, { status: 401 });
    
    const adminCheck = await adminGuard(request);
    if (adminCheck !== true) return NextResponse.json(adminCheck, { status: 403 });
    
    const body = await request.json();
    const result = await addMembership(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
```

**`src/app/api/membership/[id]/route.ts`** (GET, PUT, DELETE):
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getMembershipById, updateMembership, removeMembershipById } from '@/lib/controllers/admin-membership.controller';
import { authGuard, adminGuard } from '@/lib/middleware/acl.middleware';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const result = await getMembershipById(params.id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authCheck = await authGuard(request);
    if (authCheck !== true) return NextResponse.json(authCheck, { status: 401 });
    
    const adminCheck = await adminGuard(request);
    if (adminCheck !== true) return NextResponse.json(adminCheck, { status: 403 });
    
    const body = await request.json();
    const result = await updateMembership(params.id, body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authCheck = await authGuard(request);
    if (authCheck !== true) return NextResponse.json(authCheck, { status: 401 });
    
    const adminCheck = await adminGuard(request);
    if (adminCheck !== true) return NextResponse.json(adminCheck, { status: 403 });
    
    const result = await removeMembershipById(params.id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
```

---

### 3.5 Contact Route

**`src/app/api/contact/route.ts`:**
```typescript
import { NextRequest, NextResponse } from 'next/server';
import sendContactMail from '@/lib/services/email.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await sendContactMail(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
```

---

## 🔐 Step 4: Update Authentication Middleware

**`src/middleware.ts`** (untuk melindungi protected routes):
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key');

export async function middleware(request: NextRequest) {
  // Protect admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    const token = request.cookies.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }
    
    try {
      await jwtVerify(token, JWT_SECRET);
    } catch (error) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
```

---

## 🛠️ Step 5: Update Controllers & Services

**Pindahkan ke `src/lib/` :**

```
src/lib/
├── controllers/
│   ├── admin-auth.controller.ts
│   ├── admin-location.controller.ts
│   └── admin-membership.controller.ts
├── services/
│   ├── email.service.ts
│   ├── location.service.ts
│   └── membership.service.ts
├── models/
│   ├── admin.models.ts
│   ├── location.models.ts
│   └── membership.models.ts
├── middleware/
│   └── acl.middleware.ts
├── db.ts           # Database connection
└── response.ts     # Response formatter
```

**Update `src/lib/middleware/acl.middleware.ts` untuk Next.js:**
```typescript
import { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'your-secret-key');

export async function authGuard(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  
  if (!token) {
    return { error: 'No authorization token', status: 401 };
  }
  
  try {
    const verified = await jwtVerify(token, JWT_SECRET);
    return true;
  } catch (error) {
    return { error: 'Invalid token', status: 401 };
  }
}

export async function adminGuard(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];
  
  if (!token) {
    return { error: 'No authorization token', status: 403 };
  }
  
  try {
    const verified = await jwtVerify(token, JWT_SECRET) as any;
    
    if (verified.role !== 'admin') {
      return { error: 'Access denied', status: 403 };
    }
    
    return true;
  } catch (error) {
    return { error: 'Invalid token', status: 403 };
  }
}
```

---

## 📡 Step 6: Update Frontend API Calls

**Update `src/config/axios.ts`:**
```typescript
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

---

## 🚀 Step 7: Update package.json Scripts

**Old (dengan 2 services):**
```json
"scripts": {
  "dev:backend": "bun run src/index.ts",
  "dev:frontend": "next dev",
  "dev": "concurrently \"npm:dev:backend\" \"npm:dev:frontend\""
}
```

**New (1 service):**
```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint"
}
```

---

## 📝 Step 8: Environment Variables

**`.env.local`:**
```env
# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname?retryWrites=true&w=majority

# JWT
JWT_SECRET=your-jwt-secret-key-here

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@yourapp.com

# API
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

---

## ⚡ Step 9: Setup untuk Production (Vercel/Heroku)

**Jika deploy di Vercel (paling mudah untuk Next.js):**

1. Push code ke GitHub
2. Connect repository di Vercel
3. Set environment variables di Vercel dashboard
4. Deploy otomatis! 🎉

**Vercel akan:**
- ✅ Otomatis build Next.js
- ✅ Jalankan API routes sebagai serverless functions
- ✅ Host frontend
- ✅ Setup SSL/HTTPS otomatis

---

## ✅ Checklist Migrasi

- [ ] Update package.json (hapus Elysia, keep MongoDB/JWT/etc)
- [ ] Buat folder struktur `/app/api/`
- [ ] Convert semua Elysia routes ke Next.js API routes
- [ ] Move controllers, services ke `/lib/`
- [ ] Update middleware untuk Next.js
- [ ] Update axios config (base URL ke `/api`)
- [ ] Update environment variables
- [ ] Test semua API endpoints
- [ ] Test authentication
- [ ] Update middleware.ts untuk protected routes
- [ ] Test build: `npm run build`
- [ ] Deploy ke Vercel/production

---

## 🎯 Hasil Akhir

**SEBELUM:**
```bash
# Terminal 1
npm run dev:backend    # Elysia di port 38471

# Terminal 2  
npm run dev:frontend   # Next.js di port 3000
```

**SESUDAH:**
```bash
# 1 terminal saja!
npm run dev           # Next.js + API routes di port 3000
```

Selesai! 🎉