import request from 'supertest';
import app from '../index';
import { query } from '../config/database';

describe('Auth API - Email Verification', () => {
  let testUserId: string;
  let testEmail: string;
  let verificationToken: string;

  beforeAll(async () => {
    // Clean up test data
    testEmail = `test-${Date.now()}@example.com`;
  });

  afterAll(async () => {
    // Clean up test user
    if (testUserId) {
      await query('DELETE FROM users WHERE user_id = $1', [testUserId]);
    }
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user and send verification email', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: testEmail,
          password: 'Test123!@#',
          name: 'Test User',
          role: 'student',
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(testEmail);
      expect(response.body.data.verificationEmailSent).toBe(true);
      expect(response.body.data.userId).toBeDefined();

      testUserId = response.body.data.userId;
    });

    it('should reject duplicate email registration', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: testEmail,
          password: 'Test123!@#',
          name: 'Test User 2',
          role: 'professional',
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('already registered');
    });
  });

  describe('GET /api/v1/auth/verify-email', () => {
    it('should verify email with valid token', async () => {
      // Generate a verification token for the test user
      const jwt = require('jsonwebtoken');
      const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
      verificationToken = jwt.sign(
        { userId: testUserId, email: testEmail, type: 'email_verification' },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      const response = await request(app)
        .get(`/api/v1/auth/verify-email?token=${verificationToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.success).toBe(true);
      expect(response.body.data.message).toContain('verified');

      // Verify database was updated
      const result = await query('SELECT verified_email FROM users WHERE user_id = $1', [testUserId]);
      expect(result.rows[0].verified_email).toBe(true);
    });

    it('should reject invalid verification token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/verify-email?token=invalid-token')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid or expired');
    });

    it('should reject missing verification token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/verify-email')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('required');
    });
  });

  describe('POST /api/v1/auth/resend-verification', () => {
    it('should reject resend for already verified email', async () => {
      const response = await request(app)
        .post('/api/v1/auth/resend-verification')
        .send({ email: testEmail })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('already verified');
    });

    it('should reject resend for non-existent email', async () => {
      const response = await request(app)
        .post('/api/v1/auth/resend-verification')
        .send({ email: 'nonexistent@example.com' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('not found');
    });

    it('should reject invalid email format', async () => {
      const response = await request(app)
        .post('/api/v1/auth/resend-verification')
        .send({ email: 'invalid-email' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject missing email', async () => {
      const response = await request(app)
        .post('/api/v1/auth/resend-verification')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testEmail,
          password: 'Test123!@#',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.email).toBe(testEmail);
    });

    it('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testEmail,
          password: 'WrongPassword123!',
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid');
    });
  });

  describe('GET /api/v1/auth/me', () => {
    let authToken: string;

    beforeAll(async () => {
      // Login to get auth token
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testEmail,
          password: 'Test123!@#',
        });
      authToken = response.body.data.token;
    });

    it('should get current user with valid token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(testEmail);
      expect(response.body.data.userId).toBe(testUserId);
    });

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Authentication required');
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid or expired');
    });
  });
});
