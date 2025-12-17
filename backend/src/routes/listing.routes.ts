import { Router } from 'express';
import listingController from '../controllers/listing.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { createListingSchema, updateListingSchema } from '../utils/listingValidation';

const router = Router();

/**
 * @route   GET /api/v1/listings/search
 * @desc    Search listings with filters
 * @access  Private
 */
router.get(
  '/search',
  authenticate,
  listingController.searchListings.bind(listingController)
);

/**
 * @route   POST /api/v1/listings
 * @desc    Create a new listing
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  validate(createListingSchema),
  listingController.createListing.bind(listingController)
);

/**
 * @route   GET /api/v1/listings/:listingId
 * @desc    Get listing by ID
 * @access  Private
 */
router.get(
  '/:listingId',
  authenticate,
  listingController.getListing.bind(listingController)
);

/**
 * @route   PUT /api/v1/listings/:listingId
 * @desc    Update listing
 * @access  Private
 */
router.put(
  '/:listingId',
  authenticate,
  validate(updateListingSchema),
  listingController.updateListing.bind(listingController)
);

/**
 * @route   POST /api/v1/listings/:listingId/photos
 * @desc    Upload photos for listing
 * @access  Private
 */
import { uploadListingPhotos, uploadVideo } from '../middleware/upload.middleware';
router.post(
  '/:listingId/photos',
  authenticate,
  uploadListingPhotos,
  listingController.uploadPhotos.bind(listingController)
);

/**
 * @route   POST /api/v1/listings/:listingId/video
 * @desc    Upload video for listing
 * @access  Private
 */
router.post(
  '/:listingId/video',
  authenticate,
  uploadVideo,
  listingController.uploadVideo.bind(listingController)
);

/**
 * @route   GET /api/v1/listings/:listingId/commute
 * @desc    Get commute estimates for a listing
 * @access  Private
 */
router.get(
  '/:listingId/commute',
  authenticate,
  listingController.getListingCommute.bind(listingController)
);

export default router;
