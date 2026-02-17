import { Router } from 'express';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

router.get('/profile', authenticateJWT, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

export default router;
