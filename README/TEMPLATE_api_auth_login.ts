import { NextApiRequest, NextApiResponse } from 'next';
import { AdminLogin } from '@/controllers/admin-auth.controller';

/**
 * POST /api/auth/login
 * 
 * Body:
 * {
 *   "identifier": "admin@example.com",
 *   "password": "password123"
 * }
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // Set CORS headers (opsional karena same-server)
  res.setHeader('Content-Type', 'application/json');

  // Hanya terima POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      status: 'error',
      message: 'Method not allowed' 
    });
  }

  try {
    const result = await AdminLogin(req.body);
    
    // Jika ada error dari controller
    if (result.status === 'error') {
      return res.status(400).json(result);
    }
    
    return res.status(200).json(result);
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
    });
  }
}
