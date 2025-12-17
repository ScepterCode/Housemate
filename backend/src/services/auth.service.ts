import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../config/database';
import { RegisterRequest, LoginRequest, AuthResponse } from '../types/auth.types';
import { generateToken, generateVerificationToken, verifyVerificationToken } from '../utils/jwt';
import { sendVerificationEmail } from '../utils/email';

const SALT_ROUNDS = 12;

export class AuthService {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const { email, password, name, role } = data;

    // Check if user already exists
    const existingUser = await query('SELECT user_id FROM users WHERE email = $1', [email]);

    if (existingUser.rows.length > 0) {
      throw new Error('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user
    const userId = uuidv4();
    const result = await query(
      `INSERT INTO users (user_id, email, password_hash, name, role, verified_email, verification_level, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING user_id, email, name, role`,
      [userId, email, passwordHash, name, role, false, 'none']
    );

    const user = result.rows[0];

    // Generate verification token
    const verificationToken = generateVerificationToken(user.user_id, user.email);

    // Send verification email
    try {
      await sendVerificationEmail(user.email, user.name, verificationToken);
    } catch (error) {
      console.error('Failed to send verification email:', error);
      // Don't fail registration if email fails
    }

    return {
      userId: user.user_id,
      email: user.email,
      name: user.name,
      role: user.role,
      verificationEmailSent: true,
    };
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    const { email, password } = data;

    // Get user from database
    const result = await query(
      `SELECT user_id, email, password_hash, name, role, verified_email, verification_level, is_active
       FROM users
       WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      throw new Error('Invalid email or password');
    }

    const user = result.rows[0];

    // Check if account is active
    if (!user.is_active) {
      throw new Error('Account is inactive');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Update last login
    await query('UPDATE users SET last_login = NOW() WHERE user_id = $1', [user.user_id]);

    // Generate JWT token
    const token = generateToken({
      userId: user.user_id,
      email: user.email,
      role: user.role,
      verificationLevel: user.verification_level,
    });

    return {
      userId: user.user_id,
      email: user.email,
      name: user.name,
      role: user.role,
      token,
    };
  }

  async verifyEmail(token: string): Promise<{ success: boolean; message: string }> {
    try {
      // Verify and decode token
      const { userId, email } = verifyVerificationToken(token);

      // Check if user exists and email matches
      const result = await query(
        'SELECT user_id, email, verified_email FROM users WHERE user_id = $1 AND email = $2',
        [userId, email]
      );

      if (result.rows.length === 0) {
        throw new Error('Invalid verification token');
      }

      const user = result.rows[0];

      if (user.verified_email) {
        return {
          success: true,
          message: 'Email already verified',
        };
      }

      // Update user's verified_email status
      await query(
        `UPDATE users 
         SET verified_email = true, 
             verification_level = CASE 
               WHEN verification_level = 'none' THEN 'basic' 
               ELSE verification_level 
             END,
             updated_at = NOW()
         WHERE user_id = $1`,
        [userId]
      );

      return {
        success: true,
        message: 'Email verified successfully',
      };
    } catch (error) {
      throw new Error('Invalid or expired verification token');
    }
  }

  async resendVerificationEmail(email: string): Promise<{ success: boolean; message: string }> {
    // Get user from database
    const result = await query(
      'SELECT user_id, email, name, verified_email FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      throw new Error('User not found');
    }

    const user = result.rows[0];

    if (user.verified_email) {
      throw new Error('Email already verified');
    }

    // Generate new verification token
    const verificationToken = generateVerificationToken(user.user_id, user.email);

    // Send verification email
    await sendVerificationEmail(user.email, user.name, verificationToken);

    return {
      success: true,
      message: 'Verification email sent',
    };
  }

  async getCurrentUser(userId: string): Promise<AuthResponse> {
    const result = await query(
      `SELECT user_id, email, name, role, verified_email, verification_level
       FROM users
       WHERE user_id = $1 AND is_active = true`,
      [userId]
    );

    if (result.rows.length === 0) {
      throw new Error('User not found');
    }

    const user = result.rows[0];

    return {
      userId: user.user_id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }
}
