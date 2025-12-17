import { Request, Response, NextFunction } from 'express';
import listingService from '../services/listing.service';
import geoService from '../services/geo.service';
import { moderationService } from '../services/moderation.service';
import { CreateListingRequest, UpdateListingRequest } from '../types/listing.types';
import { ApiResponse } from '../types';

export class ListingController {
  /**
   * Create a new listing
   * POST /api/v1/listings
   */
  async createListing(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const listingData: CreateListingRequest = req.body;

      const listing = await listingService.createListing(userId, listingData);

      // Automatically flag suspicious listings using AI moderation
      try {
        await moderationService.flagSuspiciousListing(listing.listing_id);
      } catch (flagError) {
        // Log error but don't fail the listing creation
        console.error('Error flagging listing:', flagError);
      }

      const response: ApiResponse = {
        success: true,
        data: listing,
        message: 'Listing created successfully',
        timestamp: new Date().toISOString()
      };

      res.status(201).json(response);
    } catch (error: any) {
      if (error.message.includes('Reason for leaving')) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
      } else {
        next(error);
      }
    }
  }

  /**
   * Get listing by ID
   * GET /api/v1/listings/:listingId
   */
  async getListing(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { listingId } = req.params;

      const listing = await listingService.getListingById(listingId);

      if (!listing) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Listing not found'
          },
          timestamp: new Date().toISOString()
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        data: listing,
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Upload photos for listing
   * POST /api/v1/listings/:listingId/photos
   */
  async uploadPhotos(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { listingId } = req.params;
      const userId = req.user!.userId;

      // Check if listing exists and belongs to user
      const listing = await listingService.getListingById(listingId);
      if (!listing) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Listing not found'
          },
          timestamp: new Date().toISOString()
        };
        res.status(404).json(response);
        return;
      }

      if (listing.user_id !== userId) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'You can only upload photos to your own listings'
          },
          timestamp: new Date().toISOString()
        };
        res.status(403).json(response);
        return;
      }

      // Check if files were uploaded
      if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'No photo files provided'
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
        return;
      }

      // Check current photo count
      const existingPhotos = await listingService.getListingPhotos(listingId);
      if (existingPhotos.length + req.files.length > 5) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: `Cannot upload more than 5 photos per listing. Current: ${existingPhotos.length}, Attempting to add: ${req.files.length}`
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
        return;
      }

      // Import upload service
      const uploadService = (await import('../services/upload.service')).default;

      // Upload photos to S3
      const photoUrls: string[] = [];
      for (const file of req.files) {
        const photoUrl = await uploadService.uploadPhoto(
          file.buffer,
          userId,
          'listing',
          file.mimetype
        );
        photoUrls.push(photoUrl);
      }

      // Add photos to listing
      await listingService.addListingPhotos(listingId, photoUrls);

      // Get updated photos
      const updatedPhotos = await listingService.getListingPhotos(listingId);

      const response: ApiResponse = {
        success: true,
        data: {
          listing_id: listingId,
          photos: updatedPhotos
        },
        message: 'Photos uploaded successfully',
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error: any) {
      if (error.message.includes('Invalid file type') || error.message.includes('File size exceeds')) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
      } else {
        next(error);
      }
    }
  }

  /**
   * Upload video for listing
   * POST /api/v1/listings/:listingId/video
   */
  async uploadVideo(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { listingId } = req.params;
      const userId = req.user!.userId;

      // Check if listing exists and belongs to user
      const listing = await listingService.getListingById(listingId);
      if (!listing) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Listing not found'
          },
          timestamp: new Date().toISOString()
        };
        res.status(404).json(response);
        return;
      }

      if (listing.user_id !== userId) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: 'You can only upload videos to your own listings'
          },
          timestamp: new Date().toISOString()
        };
        res.status(403).json(response);
        return;
      }

      // Check if file was uploaded
      if (!req.file) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'No video file provided'
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
        return;
      }

      // Import upload service
      const uploadService = (await import('../services/upload.service')).default;

      // Upload video to S3 (will be processed by Lambda)
      const uploadKey = await uploadService.uploadVideo(
        req.file.buffer,
        listingId,
        req.file.mimetype
      );

      // Note: In production, Lambda will process the video and update the listing
      // For now, we'll set a placeholder URL that will be updated by Lambda
      const videoUrl = uploadService.getProcessedVideoUrl(uploadKey);

      // Update listing with video URL
      await listingService.updateListingVideo(listingId, videoUrl);

      const response: ApiResponse = {
        success: true,
        data: {
          listing_id: listingId,
          video_url: videoUrl,
          status: 'processing'
        },
        message: 'Video uploaded successfully and is being processed',
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error: any) {
      if (error.message.includes('Invalid file type') || error.message.includes('File size exceeds')) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
      } else {
        next(error);
      }
    }
  }

  /**
   * Update listing
   * PUT /api/v1/listings/:listingId
   */
  async updateListing(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { listingId } = req.params;
      const userId = req.user!.userId;
      const listingData: UpdateListingRequest = req.body;

      const listing = await listingService.updateListing(listingId, userId, listingData);

      const response: ApiResponse = {
        success: true,
        data: listing,
        message: 'Listing updated successfully',
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error: any) {
      if (error.message === 'Listing not found') {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(404).json(response);
      } else if (error.message === 'You can only update your own listings') {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'AUTHORIZATION_ERROR',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(403).json(response);
      } else if (error.message.includes('Reason for leaving')) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
      } else {
        next(error);
      }
    }
  }

  /**
   * Search listings
   * GET /api/v1/listings/search
   */
  async searchListings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        latitude,
        longitude,
        radius,
        minPrice,
        maxPrice,
        leaseTerms,
        amenities,
        includeUtilities,
        cityHubId,
        transitStationId,
        coworkingSpaceId,
        nearTransit,
        page,
        limit
      } = req.query;

      // Parse and validate filters
      const filters: any = {};

      if (latitude) filters.latitude = parseFloat(latitude as string);
      if (longitude) filters.longitude = parseFloat(longitude as string);
      if (radius) {
        const radiusNum = parseFloat(radius as string);
        if (radiusNum < 1 || radiusNum > 5) {
          const response: ApiResponse = {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Radius must be between 1 and 5 miles'
            },
            timestamp: new Date().toISOString()
          };
          res.status(400).json(response);
          return;
        }
        filters.radius = radiusNum;
      }
      if (minPrice) filters.minPrice = parseFloat(minPrice as string);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice as string);
      if (leaseTerms) {
        filters.leaseTerms = Array.isArray(leaseTerms) ? leaseTerms : [leaseTerms];
      }
      if (amenities) {
        filters.amenities = Array.isArray(amenities) ? amenities : [amenities];
      }
      if (includeUtilities !== undefined) {
        filters.includeUtilities = includeUtilities === 'true';
      }
      if (cityHubId) filters.cityHubId = cityHubId as string;
      if (transitStationId) filters.transitStationId = transitStationId as string;
      if (coworkingSpaceId) filters.coworkingSpaceId = coworkingSpaceId as string;
      if (nearTransit !== undefined) {
        filters.nearTransit = nearTransit === 'true';
      }
      if (page) filters.page = parseInt(page as string);
      if (limit) filters.limit = parseInt(limit as string);

      const result = await listingService.searchListings(filters);

      const response: ApiResponse = {
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get commute estimates for a listing
   * GET /api/v1/listings/:listingId/commute
   */
  async getListingCommute(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { listingId } = req.params;
      const userId = req.user!.userId;

      // Get listing
      const listing = await listingService.getListingById(listingId);
      if (!listing) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Listing not found'
          },
          timestamp: new Date().toISOString()
        };
        res.status(404).json(response);
        return;
      }

      // Get user profile to determine destination
      const profileService = (await import('../services/profile.service')).default;
      const profile = await profileService.getProfileByUserId(userId);

      if (!profile) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'User profile not found. Please create a profile first.'
          },
          timestamp: new Date().toISOString()
        };
        res.status(404).json(response);
        return;
      }

      // Determine destination based on user role and profile
      let destination: { latitude: number; longitude: number } | null = null;
      let destinationName: string = '';

      if (profile.university) {
        // Student - use university location
        const university = await geoService.getUniversityByName(profile.university);
        if (university) {
          destination = { latitude: university.latitude, longitude: university.longitude };
          destinationName = university.name;
        }
      } else if (profile.workplace_location) {
        // Professional - use workplace location
        destination = profile.workplace_location;
        destinationName = 'your workplace';
      }

      if (!destination) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'No destination found. Please set your university or workplace location in your profile.'
          },
          timestamp: new Date().toISOString()
        };
        res.status(400).json(response);
        return;
      }

      // Calculate commute times
      const origin = {
        latitude: listing.location.latitude,
        longitude: listing.location.longitude
      };

      const commuteResults = await geoService.calculateCommuteMultiMode(origin, destination);

      // Format response with human-readable text
      const walkingText = `${commuteResults.walking.durationText} walk to ${destinationName}`;
      const transitText = `${commuteResults.transit.durationText} by transit to ${destinationName}`;

      const response: ApiResponse = {
        success: true,
        data: {
          listing_id: listingId,
          destination: destinationName,
          walking: {
            duration: commuteResults.walking.duration,
            durationText: commuteResults.walking.durationText,
            distance: commuteResults.walking.distance,
            distanceText: commuteResults.walking.distanceText,
            formattedText: walkingText
          },
          transit: {
            duration: commuteResults.transit.duration,
            durationText: commuteResults.transit.durationText,
            distance: commuteResults.transit.distance,
            distanceText: commuteResults.transit.distanceText,
            formattedText: transitText
          }
        },
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default new ListingController();
