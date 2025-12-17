import { Router } from 'express';
import profileController from '../controllers/profile.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { createProfileSchema, updateProfileSchema } from '../utils/profileValidation';
import { uploadProfilePhoto } from '../middleware/upload.middleware';

const router = Router();

/**
 * @route   POST /api/v1/profiles
 * @desc    Create a new profile
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  validate(createProfileSchema),
  profileController.createProfile.bind(profileController)
);

/**
 * @route   GET /api/v1/profiles/:userId
 * @desc    Get profile by user ID
 * @access  Private
 */
router.get(
  '/:userId',
  authenticate,
  profileController.getProfile.bind(profileController)
);

/**
 * @route   PUT /api/v1/profiles/:userId
 * @desc    Update profile
 * @access  Private
 */
router.put(
  '/:userId',
  authenticate,
  validate(updateProfileSchema),
  profileController.updateProfile.bind(profileController)
);

/**
 * @route   PATCH /api/v1/profiles/:userId/photo
 * @desc    Upload profile photo
 * @access  Private
 */
router.patch(
  '/:userId/photo',
  authenticate,
  uploadProfilePhoto,
  profileController.uploadPhoto.bind(profileController)
);

/**
 * @route   POST /api/v1/profiles/:userId/verify-student
 * @desc    Verify student status with .edu email
 * @access  Private
 */
router.post(
  '/:userId/verify-student',
  authenticate,
  profileController.verifyStudent.bind(profileController)
);

/**
 * @route   GET /api/v1/profiles/verify-student/confirm
 * @desc    Confirm student verification via email link
 * @access  Public
 */
router.get(
  '/verify-student/confirm',
  profileController.confirmStudentVerification.bind(profileController)
);

export default router;
