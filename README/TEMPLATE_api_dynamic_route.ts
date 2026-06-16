import { NextApiRequest, NextApiResponse } from 'next';
import { 
  getMembershipById, 
  updateMembership, 
  removeMembershipById 
} from '@/controllers/admin-membership.controller';
import { withAdminAuth } from '@/lib/middleware/auth';

/**
 * Dynamic Route: /api/membership/[id]
 * 
 * GET    /api/membership/123      - Get membership by ID
 * PUT    /api/membership/123      - Update membership (Admin only)
 * DELETE /api/membership/123      - Delete membership (Admin only)
 */
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const { id } = req.query;

  // Validasi ID
  if (!id || typeof id !== 'string') {
    return res.status(400).json({
      status: 'error',
      message: 'ID tidak valid',
    });
  }

  // ==================== GET ====================
  if (req.method === 'GET') {
    try {
      const result = await getMembershipById({ id });
      
      if (result.status === 'error') {
        return res.status(404).json(result);
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error('GET membership error:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Gagal mengambil data membership',
      });
    }
  }

  // ==================== PUT ====================
  if (req.method === 'PUT') {
    try {
      // Body validation
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({
          status: 'error',
          message: 'Body request tidak valid',
        });
      }

      const result = await updateMembership(id, req.body);

      if (result.status === 'error') {
        return res.status(400).json(result);
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error('PUT membership error:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Gagal update membership',
      });
    }
  }

  // ==================== DELETE ====================
  if (req.method === 'DELETE') {
    try {
      const result = await removeMembershipById(id);

      if (result.status === 'error') {
        return res.status(400).json(result);
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error('DELETE membership error:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Gagal menghapus membership',
      });
    }
  }

  // ==================== METHOD NOT ALLOWED ====================
  res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
  return res.status(405).json({ 
    status: 'error',
    message: `Method ${req.method} tidak diizinkan` 
  });
};

// Wrap dengan admin auth middleware
// GET tidak perlu auth, PUT dan DELETE butuh auth
export default withAdminAuth(handler);

/**
 * CATATAN PENTING:
 * 
 * 1. withAdminAuth akan skip autentikasi untuk GET requests
 *    tapi tetap require untuk PUT dan DELETE
 * 
 * 2. Status code convention:
 *    200 - OK (GET, PUT)
 *    201 - Created (POST)
 *    204 - No Content (DELETE success)
 *    400 - Bad Request / Validation Error
 *    401 - Unauthorized (token tidak valid)
 *    403 - Forbidden (tidak ada akses)
 *    404 - Not Found
 *    405 - Method Not Allowed
 *    500 - Internal Server Error
 * 
 * 3. Response format harus consistent:
 *    {
 *      status: 'success' | 'error',
 *      data?: any,
 *      message: string
 *    }
 */
