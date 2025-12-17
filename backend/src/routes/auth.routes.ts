import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validate } from '../middleware/validation.middleware';
import { registerSchema, loginSchema, resendVerificationSchema } from '../utils/validation';
import { authenticate } from '../middleware/auth.middleware';
import { authLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();
const authController = new AuthController();

// Public routes with strict rate limiting
router.post('/register', authLimiter, validate(registerSchema), (req, res) => authController.register(req, res));
router.post('/login', authLimiter, validate(loginSchema), (req, res) => authController.login(req, res));
router.get('/verify-email', (req, res) => authController.verifyEmail(req, res));
router.post('/resend-verification', authLimiter, validate(resendVerificationSchema), (req, res) => authController.resendVerificationEmail(req, res));

// Protected routes
router.get('/me', authenticate, (req, res) => authController.getCurrentUser(req, res));

export default router;
