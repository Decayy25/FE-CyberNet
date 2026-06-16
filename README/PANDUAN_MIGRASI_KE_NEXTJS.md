# 📚 Panduan Lengkap: Menggabungkan Backend Elysia ke Next.js Pages Router

## 🎯 Tujuan
Mengubah struktur yang sebelumnya:
```
Frontend (Next.js) ← → Backend (Elysia) [2 SERVER]
```
Menjadi:
```
Unified Next.js App [1 SERVER]
├── /pages (Frontend Pages)
└── /pages/api (Backend API Routes)
```

---

## 📋 Langkah-Langkah Migrasi

### **1. Update package.json**

Hapus dependencies yang tidak perlu di frontend dan tambahkan backend dependencies:

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "@hookform/resolvers": "^5.4.0",
    "@tanstack/react-query": "^5.101.0",
    "axios": "^1.17.0",
    "bcrypt": "^6.0.0",
    "dotenv": "^17.4.2",
    "jsonwebtoken": "^9.0.3",
    "lucide-react": "^1.18.0",
    "mongodb": "^7.2.0",
    "natural": "7.0.5",
    "next": "16.2.9",
    "next-auth": "^4.24.14",
    "nodemailer": "^8.0.7",
    "react": "19.2.4",
    "react-dom": "19.2.4",
    "react-hook-form": "^7.78.0",
    "yup": "^1.7.1"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/bcrypt": "^6.0.0",
    "@types/jsonwebtoken": "^9.0.10",
    "@types/node": "^20",
    "@types/nodemailer": "^8.0.0",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "babel-plugin-react-compiler": "1.0.0",
    "eslint": "^9",
    "eslint-config-next": "16.2.9",
    "tailwindcss": "^4",
    "typescript": "^5"
  }
}
```

**PENTING:** Hapus dependencies Elysia dan bun-types karena sudah tidak digunakan.

---

### **2. Struktur Folder Baru**

```
project-root/
├── src/
│   ├── pages/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login.ts
│   │   │   │   └── register.ts
│   │   │   ├── location/
│   │   │   │   ├── index.ts
│   │   │   │   ├── [id].ts
│   │   │   │   ├── area/
│   │   │   │   │   └── [area].ts
│   │   │   │   └── predict.ts
│   │   │   ├── membership/
│   │   │   │   ├── index.ts
│   │   │   │   └── [id].ts
│   │   │   └── contact/
│   │   │       └── send.ts
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── _app.tsx
│   │   ├── _document.tsx
│   │   └── index.tsx
│   ├── lib/
│   │   ├── middleware/
│   │   │   └── auth.ts
│   │   └── helpers/
│   ├── controllers/     ✅ (Reuse dari BE)
│   ├── models/          ✅ (Reuse dari BE)
│   ├── services/        ✅ (Reuse dari BE)
│   ├── utils/           ✅ (Reuse dari BE)
│   ├── types/           ✅ (Reuse dari BE)
│   ├── components/      ✅ (Dari FE)
│   ├── hooks/           ✅ (Dari FE)
│   └── config/          ✅ (Dari FE)
├── .env.local
├── next.config.js
├── tsconfig.json
└── package.json
```

---

### **3. Buat Middleware Helper (Adapter dari Elysia ke Next.js)**

**File: `src/lib/middleware/auth.ts`**

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import jwt from 'jsonwebtoken';
import { ResponseHandler } from '@/utils/response';

export interface AuthPayload {
  id: string;
  name: string;
  iat?: number;
  exp?: number;
}

// Extend NextApiRequest untuk menambah user property
declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export const verifyToken = (req: NextApiRequest): AuthPayload | null => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return null;
  }

  try {
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as AuthPayload;
    return decoded;
  } catch (error) {
    return null;
  }
};

export const withAuth = (handler: any) => {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    // GET, OPTIONS tidak perlu auth
    if (['GET', 'OPTIONS'].includes(req.method!)) {
      return handler(req, res);
    }

    const user = verifyToken(req);

    if (!user) {
      return res.status(401).json(
        ResponseHandler.error('Token tidak ditemukan atau tidak valid')
      );
    }

    (req as any).user = user;
    return handler(req, res);
  };
};

export const withAdminAuth = (handler: any) => {
  return withAuth(async (req: NextApiRequest, res: NextApiResponse) => {
    const user = (req as any).user as AuthPayload | undefined;

    if (!user) {
      return res.status(403).json(
        ResponseHandler.error('User tidak ditemukan. Silakan login terlebih dahulu')
      );
    }

    return handler(req, res);
  });
};
```

---

### **4. Buat API Routes**

#### **A. Authentication Routes**

**File: `src/pages/api/auth/login.ts`**

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { AdminLogin } from '@/controllers/admin-auth.controller';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // Hanya terima POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await AdminLogin(req.body);
    
    // Set response status berdasarkan result
    if (result.status === 'error') {
      return res.status(400).json(result);
    }
    
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
    });
  }
}
```

**File: `src/pages/api/auth/register.ts`**

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { register } from '@/controllers/admin-auth.controller';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await register(req.body);
    
    if (result.status === 'error') {
      return res.status(400).json(result);
    }
    
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
    });
  }
}
```

#### **B. Location Routes**

**File: `src/pages/api/location/index.ts`**

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { getLocation, addLocation } from '@/controllers/admin-location.controller';
import { withAdminAuth } from '@/lib/middleware/auth';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'GET') {
    try {
      const result = await getLocation();
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'Gagal mengambil data lokasi',
      });
    }
  }

  if (req.method === 'POST') {
    try {
      const result = await addLocation(req.body);
      
      if (result.status === 'error') {
        return res.status(400).json(result);
      }
      
      return res.status(201).json(result);
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'Gagal menambah lokasi',
      });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};

export default withAdminAuth(handler);
```

**File: `src/pages/api/location/[id].ts`**

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { updateLocation, removeLocationById } from '@/controllers/admin-location.controller';
import { withAdminAuth } from '@/lib/middleware/auth';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const { id } = req.query;

  if (req.method === 'PUT') {
    try {
      const result = await updateLocation(id as string, req.body);
      
      if (result.status === 'error') {
        return res.status(400).json(result);
      }
      
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'Gagal update lokasi',
      });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const result = await removeLocationById(id as string);
      
      if (result.status === 'error') {
        return res.status(400).json(result);
      }
      
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'Gagal menghapus lokasi',
      });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};

export default withAdminAuth(handler);
```

**File: `src/pages/api/location/area/[area].ts`**

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { getLocationByArea } from '@/controllers/admin-location.controller';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { area } = req.query;
    const result = await getLocationByArea({ area });
    
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengambil data lokasi',
    });
  }
}
```

**File: `src/pages/api/location/predict.ts`**

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { predictAvailability } from '@/services/location.service.improved';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await predictAvailability(req.body);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memprediksi ketersediaan',
    });
  }
}
```

#### **C. Membership Routes**

**File: `src/pages/api/membership/index.ts`**

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { getMembership, addMembership } from '@/controllers/admin-membership.controller';
import { withAdminAuth } from '@/lib/middleware/auth';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'GET') {
    try {
      const result = await getMembership();
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'Gagal mengambil data membership',
      });
    }
  }

  if (req.method === 'POST') {
    try {
      const result = await addMembership(req.body);
      
      if (result.status === 'error') {
        return res.status(400).json(result);
      }
      
      return res.status(201).json(result);
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'Gagal menambah membership',
      });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};

export default withAdminAuth(handler);
```

**File: `src/pages/api/membership/[id].ts`**

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { getMembershipById, updateMembership, removeMembershipById } from '@/controllers/admin-membership.controller';
import { withAdminAuth } from '@/lib/middleware/auth';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const result = await getMembershipById({ id });
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'Gagal mengambil data membership',
      });
    }
  }

  if (req.method === 'PUT') {
    try {
      const result = await updateMembership(id as string, req.body);
      
      if (result.status === 'error') {
        return res.status(400).json(result);
      }
      
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'Gagal update membership',
      });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const result = await removeMembershipById(id as string);
      
      if (result.status === 'error') {
        return res.status(400).json(result);
      }
      
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({
        status: 'error',
        message: 'Gagal menghapus membership',
      });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};

export default withAdminAuth(handler);
```

#### **D. Contact Route**

**File: `src/pages/api/contact/send.ts`**

```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import sendContactMail from '@/services/email.service';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await sendContactMail(req.body);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengirim email',
    });
  }
}
```

---

### **5. Update Konfigurasi Next.js**

**File: `next.config.js`**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  typescript: {
    ignoreBuildErrors: false,
  },
  // Arahkan API pada localhost ketika development
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/api/:path*',
          destination: '/api/:path*',
        },
      ],
    };
  },
};

module.exports = nextConfig;
```

**File: `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "es2020",
    "lib": ["es2020", "dom", "dom.iterable"],
    "jsx": "preserve",
    "module": "esnext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "outDir": ".next",
    "allowJs": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "incremental": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

**File: `.env.local`**

```env
# Database
DATABASE_URL=mongodb://localhost:27017/your_db_name

# JWT
JWT_SECRET=your_super_secret_key_here

# Email Service
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM=your_email@gmail.com

# Next.js
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

### **6. Update Axios Config**

**File: `src/config/axios.ts`**

```typescript
import axios from 'axios';

const instance = axios.create({
  // ✅ API sekarang internal (tidak perlu port berbeda)
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  timeout: 10000,
});

// Tambah token ke setiap request jika ada
instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response error
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired, redirect ke login
      localStorage.removeItem('token');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

export default instance;
```

---

### **7. Update Utilities (Tidak Perlu Perubahan Besar)**

Karena `src/utils/database.ts`, `src/utils/env.ts`, dll sudah menggunakan `process.env`, tidak perlu perubahan signifikan. Hanya pastikan import dari dotenv sudah tidak ada konflik.

**File: `src/utils/env.ts`** (Sudah Compatible)

```typescript
export const DATABASE_URL = process.env.DATABASE_URL;
export const JWT_SECRET = process.env.JWT_SECRET;
export const SMTP_HOST = process.env.SMTP_HOST;
export const SMTP_PORT = process.env.SMTP_PORT;
export const SMTP_USER = process.env.SMTP_USER;
export const SMTP_PASSWORD = process.env.SMTP_PASSWORD;
```

---

### **8. Instalasi Dependencies**

```bash
# Hapus node_modules dan lock file
rm -rf node_modules package-lock.json

# Install dependencies baru
npm install

# Atau jika menggunakan yarn
yarn install
```

---

### **9. Jalankan Aplikasi**

```bash
# Development
npm run dev
# Akses: http://localhost:3000

# Production
npm run build
npm start
```

---

## 🔄 Perbandingan Endpoint

### Sebelum (Elysia)
```
POST http://localhost:38471/api/auth/login
POST http://localhost:38471/api/auth/register
GET  http://localhost:38471/api/location/get
POST http://localhost:38471/api/location/add
PUT  http://localhost:38471/api/location/update/:id
DELETE http://localhost:38471/api/location/delete/:id
```

### Sesudah (Next.js)
```
POST   http://localhost:3000/api/auth/login       ✅
POST   http://localhost:3000/api/auth/register    ✅
GET    http://localhost:3000/api/location         ✅
POST   http://localhost:3000/api/location         ✅
PUT    http://localhost:3000/api/location/[id]    ✅
DELETE http://localhost:3000/api/location/[id]    ✅
```

> **PENTING:** Update axios baseURL di client untuk menghilangkan port berbeda!

---

## ✅ Checklist Migrasi

- [ ] Backup project lama
- [ ] Copy controllers, models, services, utils dari BE
- [ ] Update package.json (hapus elysia, tambah dependencies BE)
- [ ] Buat folder `/pages/api/*` dengan struktur baru
- [ ] Buat middleware helper (`lib/middleware/auth.ts`)
- [ ] Konversi semua Elysia routes menjadi Next.js API routes
- [ ] Update `.env.local` dengan semua environment variables
- [ ] Update axios config untuk menggunakan `/api` endpoint
- [ ] Test setiap endpoint dengan Postman/Insomnia
- [ ] Deploy dan monitor

---

## 🚀 Keuntungan Migrasi

✅ **1 Server** - Tidak perlu menjalankan 2 aplikasi  
✅ **Deployment Lebih Mudah** - Cukup deploy satu aplikasi  
✅ **CORS Otomatis** - Tidak ada CORS issue antara FE-BE  
✅ **Shared Resources** - Bisa pakai utilities yang sama  
✅ **Build Time Lebih Cepat** - Satu bundler (Next.js)  
✅ **Monitoring Lebih Sederhana** - Satu aplikasi untuk dimonitor  

---

## ⚠️ Tips Penting

1. **Environment Variables:** Pastikan `.env.local` sudah dikonfigurasi dengan semua variable yang dibutuhkan
2. **Database Connection:** Koneksi MongoDB bisa tetap sama, tapi pastikan tidak duplikasi di initialization
3. **JWT Secret:** Gunakan secret yang sama untuk signing & verification
4. **CORS:** Tidak perlu lagi di Next.js karena FE & BE satu server
5. **Error Handling:** Standardisasi response error format di semua API routes

---

## 🔧 Troubleshooting

### Error: "Cannot find module"
```bash
# Clear cache Next.js
rm -rf .next

# Reinstall dependencies
npm install

# Run lagi
npm run dev
```

### Error: "Token expired" saat login
Pastikan `JWT_SECRET` di `.env.local` sama dengan yang digunakan di backend.

### Error: "CORS policy"
Seharusnya tidak ada CORS issue, tapi jika ada:
1. Pastikan axios baseURL = `http://localhost:3000`
2. Pastikan tidak ada header CORS yang conflicting

---

Semoga panduan ini membantu! Hubungi jika ada yang kurang jelas. 🚀
