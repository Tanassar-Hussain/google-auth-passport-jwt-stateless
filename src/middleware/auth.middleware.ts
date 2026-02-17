import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface JWTPayload {
  id: string;
  email: string;
  displayName: string;
  photo?: string;
}

declare global {
  namespace Express {
    interface User extends JWTPayload {}
  }
}

export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  // Check cookie first, then fall back to Authorization header
  const token =
    req.cookies?.access_token ||
    req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No token provided'
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your-jwt-secret'
    ) as JWTPayload;

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};
