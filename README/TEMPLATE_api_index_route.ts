import { NextApiRequest, NextApiResponse } from 'next';
import { getLocation, addLocation } from '@/controllers/admin-location.controller';
import { withAdminAuth } from '@/lib/middleware/auth';

/**
 * Resource Collection Route: /api/location
 * 
 * GET  /api/location      - Get all locations (public)
 * POST /api/location      - Create new location (Admin only)
 * 
 * GET tidak perlu auth, tapi POST perlu auth + admin
 */
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  // ==================== GET ====================
  if (req.method === 'GET') {
    try {
      const result = await getLocation();

      if (result.status === 'error') {
        return res.status(400).json(result);
      }

      return res.status(200).json(result);
    } catch (error) {
      console.error('GET locations error:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Gagal mengambil data lokasi',
      });
    }
  }

  // ==================== POST ====================
  if (req.method === 'POST') {
    try {
      // Validasi body
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({
          status: 'error',
          message: 'Body request tidak valid',
        });
      }

      const { area, status } = req.body;

      // Validasi field yang dibutuhkan
      if (!area) {
        return res.status(400).json({
          status: 'error',
          message: 'Field "area" harus diisi',
        });
      }

      if (!status) {
        return res.status(400).json({
          status: 'error',
          message: 'Field "status" harus diisi',
        });
      }

      // Call controller untuk add location
      const result = await addLocation({ area, status });

      if (result.status === 'error') {
        return res.status(400).json(result);
      }

      // Return 201 Created untuk POST yang sukses
      return res.status(201).json(result);
    } catch (error) {
      console.error('POST location error:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Gagal menambah lokasi',
      });
    }
  }

  // ==================== METHOD NOT ALLOWED ====================
  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({
    status: 'error',
    message: `Method ${req.method} tidak diizinkan`,
  });
};

// Wrap dengan admin auth
// withAdminAuth akan skip auth untuk GET, tapi require untuk POST
export default withAdminAuth(handler);

/**
 * CLIENT USAGE EXAMPLE:
 * 
 * ===== GET All Locations (Public) =====
 * const response = await fetch('/api/location', {
 *   method: 'GET',
 * });
 * const data = await response.json();
 * console.log(data);
 * 
 * ===== Create New Location (Admin Only) =====
 * const response = await fetch('/api/location', {
 *   method: 'POST',
 *   headers: {
 *     'Content-Type': 'application/json',
 *     'Authorization': `Bearer ${token}`
 *   },
 *   body: JSON.stringify({
 *     area: 'Jakarta Pusat',
 *     status: 'active'
 *   })
 * });
 * const data = await response.json();
 * 
 * ===== Atau dengan axios =====
 * import axios from '@/config/axios';
 * 
 * // GET
 * const { data } = await axios.get('/location');
 * 
 * // POST
 * const { data } = await axios.post('/location', {
 *   area: 'Jakarta Pusat',
 *   status: 'active'
 * });
 */
