import Joi from 'joi';

// ============================================================================
// Common Schemas
// ============================================================================

const uuidSchema = Joi.string().uuid().messages({
  'string.guid': 'Invalid ID format',
});

const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

// ============================================================================
// Auth Validation Schemas
// ============================================================================

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const authSchemas = {
  register: {
    body: Joi.object({
      email: Joi.string().email().required().messages({
        'string.email': 'Email format is invalid',
        'any.required': 'Email is required',
      }),
      password: Joi.string().pattern(passwordRegex).required().messages({
        'string.pattern.base':
          'Password must be at least 8 characters with 1 uppercase, 1 lowercase, 1 number, and 1 special character',
        'any.required': 'Password is required',
      }),
      name: Joi.string().min(2).max(100).required().messages({
        'string.min': 'Name must be at least 2 characters',
        'string.max': 'Name must not exceed 100 characters',
        'any.required': 'Name is required',
      }),
      role: Joi.string().valid('student', 'professional').required().messages({
        'any.only': 'Role must be either student or professional',
        'any.required': 'Role is required',
      }),
    }),
  },
  login: {
    body: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required(),
    }),
  },
  verifyEmail: {
    query: Joi.object({
      token: Joi.string().required().messages({
        'any.required': 'Verification token is required',
      }),
    }),
  },
  resendVerification: {
    body: Joi.object({
      email: Joi.string().email().required(),
    }),
  },
};

// ============================================================================
// Profile Validation Schemas
// ============================================================================

export const profileSchemas = {
  create: {
    body: Joi.object({
      age: Joi.number().integer().min(18).max(100).required(),
      gender: Joi.string().max(20).optional(),
      pronouns: Joi.string().max(50).optional(),
      budget_min: Joi.number().integer().min(0).required(),
      budget_max: Joi.number().integer().min(Joi.ref('budget_min')).required(),
      smoking: Joi.boolean().required(),
      pets_allowed: Joi.boolean().required(),
      sleep_habits: Joi.string().valid('night_owl', 'early_bird', 'flexible').required(),
      accessibility_needed: Joi.boolean().default(false),
      university: Joi.string().max(100).when('$role', {
        is: 'student',
        then: Joi.optional(),
        otherwise: Joi.forbidden(),
      }),
      major: Joi.string().max(100).when('$role', {
        is: 'student',
        then: Joi.optional(),
        otherwise: Joi.forbidden(),
      }),
      industry: Joi.string().max(100).when('$role', {
        is: 'professional',
        then: Joi.optional(),
        otherwise: Joi.forbidden(),
      }),
      workplace_location: Joi.object({
        latitude: Joi.number().min(-90).max(90).required(),
        longitude: Joi.number().min(-180).max(180).required(),
      }).when('$role', {
        is: 'professional',
        then: Joi.optional(),
        otherwise: Joi.forbidden(),
      }),
      bio: Joi.string().max(500).optional(),
    }),
  },
  update: {
    params: Joi.object({
      userId: uuidSchema.required(),
    }),
    body: Joi.object({
      age: Joi.number().integer().min(18).max(100).optional(),
      gender: Joi.string().max(20).optional(),
      pronouns: Joi.string().max(50).optional(),
      budget_min: Joi.number().integer().min(0).optional(),
      budget_max: Joi.number().integer().optional(),
      smoking: Joi.boolean().optional(),
      pets_allowed: Joi.boolean().optional(),
      sleep_habits: Joi.string().valid('night_owl', 'early_bird', 'flexible').optional(),
      accessibility_needed: Joi.boolean().optional(),
      university: Joi.string().max(100).optional(),
      major: Joi.string().max(100).optional(),
      industry: Joi.string().max(100).optional(),
      workplace_location: Joi.object({
        latitude: Joi.number().min(-90).max(90).required(),
        longitude: Joi.number().min(-180).max(180).required(),
      }).optional(),
      bio: Joi.string().max(500).optional(),
    }),
  },
  getById: {
    params: Joi.object({
      userId: uuidSchema.required(),
    }),
  },
  verifyStudent: {
    params: Joi.object({
      userId: uuidSchema.required(),
    }),
    body: Joi.object({
      universityEmail: Joi.string().email().pattern(/\.edu$/).required().messages({
        'string.pattern.base': 'Must be a valid .edu email address',
      }),
    }),
  },
  verifyId: {
    params: Joi.object({
      userId: uuidSchema.required(),
    }),
  },
};

// ============================================================================
// Match Validation Schemas
// ============================================================================

export const matchSchemas = {
  search: {
    query: Joi.object({
      location: Joi.string().optional(),
      latitude: Joi.number().min(-90).max(90).optional(),
      longitude: Joi.number().min(-180).max(180).optional(),
      radius: Joi.number().min(1).max(5).default(5),
      budgetMin: Joi.number().integer().min(0).optional(),
      budgetMax: Joi.number().integer().optional(),
      smoking: Joi.boolean().optional(),
      pets: Joi.boolean().optional(),
      sleepHabits: Joi.string().valid('night_owl', 'early_bird', 'flexible').optional(),
      university: Joi.string().optional(),
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(50).default(20),
    }),
  },
  suggested: {
    query: Joi.object({
      limit: Joi.number().integer().min(1).max(10).default(5),
    }),
  },
  acceptMatch: {
    params: Joi.object({
      matchId: uuidSchema.required(),
    }),
  },
  rejectMatch: {
    params: Joi.object({
      matchId: uuidSchema.required(),
    }),
  },
};

// ============================================================================
// Listing Validation Schemas
// ============================================================================

export const listingSchemas = {
  create: {
    body: Joi.object({
      rent: Joi.number().integer().min(0).required(),
      utilities: Joi.number().integer().min(0).default(0),
      deposit: Joi.number().integer().min(0).default(0),
      lease_terms: Joi.string().valid('short_term', 'semester', 'annual').required(),
      move_in_date: Joi.date().iso().min('now').required(),
      location: Joi.object({
        latitude: Joi.number().min(-90).max(90).required(),
        longitude: Joi.number().min(-180).max(180).required(),
      }).required(),
      address: Joi.string().max(500).required(),
      amenities: Joi.array().items(Joi.string()).default([]),
      is_sudo_agent: Joi.boolean().default(false),
      reason_leaving: Joi.string().max(500).when('is_sudo_agent', {
        is: true,
        then: Joi.required(),
        otherwise: Joi.optional(),
      }),
      lease_transferable: Joi.boolean().optional(),
      description: Joi.string().max(2000).optional(),
    }),
  },
  update: {
    params: Joi.object({
      listingId: uuidSchema.required(),
    }),
    body: Joi.object({
      rent: Joi.number().integer().min(0).optional(),
      utilities: Joi.number().integer().min(0).optional(),
      deposit: Joi.number().integer().min(0).optional(),
      lease_terms: Joi.string().valid('short_term', 'semester', 'annual').optional(),
      move_in_date: Joi.date().iso().optional(),
      address: Joi.string().max(500).optional(),
      amenities: Joi.array().items(Joi.string()).optional(),
      is_sudo_agent: Joi.boolean().optional(),
      reason_leaving: Joi.string().max(500).optional(),
      lease_transferable: Joi.boolean().optional(),
      description: Joi.string().max(2000).optional(),
    }),
  },
  getById: {
    params: Joi.object({
      listingId: uuidSchema.required(),
    }),
  },
  delete: {
    params: Joi.object({
      listingId: uuidSchema.required(),
    }),
  },
  search: {
    query: Joi.object({
      latitude: Joi.number().min(-90).max(90).optional(),
      longitude: Joi.number().min(-180).max(180).optional(),
      radius: Joi.number().min(1).max(5).default(5),
      priceMin: Joi.number().integer().min(0).optional(),
      priceMax: Joi.number().integer().optional(),
      leaseTerms: Joi.string().valid('short_term', 'semester', 'annual').optional(),
      university: Joi.string().optional(),
      coworkingSpace: Joi.string().optional(),
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(50).default(20),
    }),
  },
  uploadPhotos: {
    params: Joi.object({
      listingId: uuidSchema.required(),
    }),
  },
  uploadVideo: {
    params: Joi.object({
      listingId: uuidSchema.required(),
    }),
  },
  getCommute: {
    params: Joi.object({
      listingId: uuidSchema.required(),
    }),
    query: Joi.object({
      destinationLat: Joi.number().min(-90).max(90).required(),
      destinationLng: Joi.number().min(-180).max(180).required(),
      mode: Joi.string().valid('walking', 'transit', 'driving').default('walking'),
    }),
  },
};

// ============================================================================
// Message Validation Schemas
// ============================================================================

export const messageSchemas = {
  getConversations: {
    query: paginationSchema,
  },
  getConversation: {
    params: Joi.object({
      conversationId: uuidSchema.required(),
    }),
    query: paginationSchema,
  },
  sendMessage: {
    params: Joi.object({
      conversationId: uuidSchema.required(),
    }),
    body: Joi.object({
      content: Joi.string().min(1).max(2000).required(),
    }),
  },
  markAsRead: {
    params: Joi.object({
      conversationId: uuidSchema.required(),
    }),
  },
};

// ============================================================================
// Geolocation Validation Schemas
// ============================================================================

export const geoSchemas = {
  calculateDistance: {
    body: Joi.object({
      origin: Joi.object({
        latitude: Joi.number().min(-90).max(90).required(),
        longitude: Joi.number().min(-180).max(180).required(),
      }).required(),
      destination: Joi.object({
        latitude: Joi.number().min(-90).max(90).required(),
        longitude: Joi.number().min(-180).max(180).required(),
      }).required(),
    }),
  },
  calculateCommute: {
    body: Joi.object({
      origin: Joi.object({
        latitude: Joi.number().min(-90).max(90).required(),
        longitude: Joi.number().min(-180).max(180).required(),
      }).required(),
      destination: Joi.object({
        latitude: Joi.number().min(-90).max(90).required(),
        longitude: Joi.number().min(-180).max(180).required(),
      }).required(),
      mode: Joi.string().valid('walking', 'transit', 'driving').default('walking'),
    }),
  },
  nearbyListings: {
    query: Joi.object({
      latitude: Joi.number().min(-90).max(90).required(),
      longitude: Joi.number().min(-180).max(180).required(),
      radius: Joi.number().min(1).max(5).default(5),
      limit: Joi.number().integer().min(1).max(50).default(20),
    }),
  },
};

// ============================================================================
// Moderation Validation Schemas
// ============================================================================

export const moderationSchemas = {
  createReport: {
    body: Joi.object({
      reported_user_id: uuidSchema.optional(),
      listing_id: uuidSchema.optional(),
      issue_type: Joi.string()
        .valid('fraud', 'harassment', 'spam', 'inappropriate_content', 'other')
        .required(),
      description: Joi.string().min(10).max(1000).required(),
    }).or('reported_user_id', 'listing_id'),
  },
  getReports: {
    query: Joi.object({
      status: Joi.string().valid('pending', 'reviewing', 'resolved', 'dismissed').optional(),
      page: Joi.number().integer().min(1).default(1),
      limit: Joi.number().integer().min(1).max(100).default(20),
    }),
  },
  resolveReport: {
    params: Joi.object({
      reportId: uuidSchema.required(),
    }),
    body: Joi.object({
      resolution_notes: Joi.string().max(1000).optional(),
      status: Joi.string().valid('resolved', 'dismissed').required(),
    }),
  },
  approveListing: {
    params: Joi.object({
      listingId: uuidSchema.required(),
    }),
  },
  rejectListing: {
    params: Joi.object({
      listingId: uuidSchema.required(),
    }),
    body: Joi.object({
      reason: Joi.string().max(500).required(),
    }),
  },
};
