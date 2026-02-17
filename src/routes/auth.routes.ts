import { Router } from 'express';
import passport from 'passport';
import jwt, { SignOptions } from 'jsonwebtoken';

const router = Router();

router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
    prompt: 'select_account',
  })
);

router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/',
    session: false,
  }),
  (req, res) => {
    const user = req.user as any;

    const jwtSecret = process.env.JWT_SECRET || 'your-jwt-secret';

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        photo: user.photo
      } as object,
      jwtSecret as string,
      { expiresIn: '7d' } as SignOptions
    );

    const frontendURL = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendURL}/auth/callback?token=${token}`);
  }
);

router.get('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

export default router;
