import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                role: string;
            };
        }
    }
}

export const protect = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Authentication required.'
            });
        }

        const token = authHeader.split(' ')[1];
        const jwtSecret = process.env.JWT_SECRET;

        if (!token || !jwtSecret) {
            return res.status(401).json({
                message: 'Invalid authentication.'
            });
        }

        const decoded = jwt.verify(token, jwtSecret) as JwtPayload & {
            userId?: string;
            role?: string;
        };

        if (!decoded.userId || !decoded.role) {
            return res.status(401).json({
                message: 'Invalid authentication token.'
            });
        }

        req.user = {
            userId: decoded.userId,
            role: decoded.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token.'
        });
    }
};
