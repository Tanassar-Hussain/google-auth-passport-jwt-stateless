import { Router, Request, Response } from 'express';
import passport from 'passport';
import jwt, { SignOptions } from 'jsonwebtoken';

const router = Router();

const isProduction = process.env.NODE_ENV === 'production';

const generateAccessToken = (payload: object): string => {
  return jwt.sign(
    payload,
    process.env.JWT_SECRET || 'your-jwt-secret',
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' } as SignOptions
  );
};

const generateRefreshToken = (payload: object): string => {
  return jwt.sign(
    payload,
    process.env.JWT_REFRESH_SECRET || 'your-refresh-secret',
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' } as SignOptions
  );
};

const setTokenCookies = (res: Response, accessToken: string, refreshToken: string) => {
  res.cookie('access_token', accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie('refresh_token', refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/api/v1/auth',
  });
};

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

    const tokenPayload = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      photo: user.photo,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    setTokenCookies(res, accessToken, refreshToken);

    const frontendURL = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendURL}/auth/callback`);
  }
);

router.post('/refresh', (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refresh_token;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: 'No refresh token provided',
    });
  }

  try {
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || 'your-refresh-secret'
    ) as any;

    const tokenPayload = {
      id: decoded.id,
      email: decoded.email,
      displayName: decoded.displayName,
      photo: decoded.photo,
    };

    const newAccessToken = generateAccessToken(tokenPayload);

    res.cookie('access_token', newAccessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
    });

    return res.json({
      success: true,
      message: 'Token refreshed',
    });
  } catch (error) {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token', { path: '/api/v1/auth' });

    return res.status(403).json({
      success: false,
      message: 'Invalid or expired refresh token',
    });
  }
});

router.get('/logout', (_req: Request, res: Response) => {
  res.clearCookie('access_token');
  res.clearCookie('refresh_token', { path: '/api/v1/auth' });

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

export default router;
