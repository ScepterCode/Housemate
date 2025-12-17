import Joi from 'joi';

export const createListingSchema = Joi.object({
  rent: Joi.number().integer().min(1).required()
    .messages({
      'number.base': 'Rent must be a number',
      'number.min': 'Rent must be greater than 0',
      'any.required': 'Rent is required'
    }),
  utilities: Joi.number().integer().min(0).optional()
    .messages({
      'number.base': 'Utilities must be a number',
      'number.min': 'Utilities cannot be negative'
    }),
  deposit: Joi.number().integer().min(0).optional()
    .messages({
      'number.base': 'Deposit must be a number',
      'number.min': 'Deposit cannot be negative'
    }),
  lease_terms: Joi.string().valid('short_term', 'semester', 'annual').required()
    .messages({
      'any.only': 'Lease terms must be one of: short_term, semester, annual',
      'any.required': 'Lease terms are required'
    }),
  move_in_date: Joi.date().iso().min('now').required()
    .messages({
      'date.base': 'Move-in date must be a valid date',
      'date.format': 'Move-in date must be in ISO format (YYYY-MM-DD)',
      'date.min': 'Move-in date cannot be in the past',
      'any.required': 'Move-in date is required'
    }),
  location: Joi.object({
    latitude: Joi.number().min(-90).max(90).required()
      .messages({
        'number.base': 'Latitude must be a number',
        'number.min': 'Latitude must be between -90 and 90',
        'number.max': 'Latitude must be between -90 and 90',
        'any.required': 'Latitude is required'
      }),
    longitude: Joi.number().min(-180).max(180).required()
      .messages({
        'number.base': 'Longitude must be a number',
        'number.min': 'Longitude must be between -180 and 180',
        'number.max': 'Longitude must be between -180 and 180',
        'any.required': 'Longitude is required'
      })
  }).required()
    .messages({
      'any.required': 'Location is required'
    }),
  address: Joi.string().min(5).max(500).required()
    .messages({
      'string.base': 'Address must be a string',
      'string.min': 'Address must be at least 5 characters',
      'string.max': 'Address cannot exceed 500 characters',
      'any.required': 'Address is required'
    }),
  amenities: Joi.array().items(Joi.string()).optional()
    .messages({
      'array.base': 'Amenities must be an array of strings'
    }),
  is_sudo_agent: Joi.boolean().optional()
    .messages({
      'boolean.base': 'is_sudo_agent must be a boolean'
    }),
  reason_leaving: Joi.string().max(500).when('is_sudo_agent', {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional()
  })
    .messages({
      'string.base': 'Reason for leaving must be a string',
      'string.max': 'Reason for leaving cannot exceed 500 characters',
      'any.required': 'Reason for leaving is required when listing as sudo agent'
    }),
  lease_transferable: Joi.boolean().optional()
    .messages({
      'boolean.base': 'lease_transferable must be a boolean'
    }),
  description: Joi.string().max(2000).optional()
    .messages({
      'string.base': 'Description must be a string',
      'string.max': 'Description cannot exceed 2000 characters'
    })
});

export const updateListingSchema = Joi.object({
  rent: Joi.number().integer().min(1).optional()
    .messages({
      'number.base': 'Rent must be a number',
      'number.min': 'Rent must be greater than 0'
    }),
  utilities: Joi.number().integer().min(0).optional()
    .messages({
      'number.base': 'Utilities must be a number',
      'number.min': 'Utilities cannot be negative'
    }),
  deposit: Joi.number().integer().min(0).optional()
    .messages({
      'number.base': 'Deposit must be a number',
      'number.min': 'Deposit cannot be negative'
    }),
  lease_terms: Joi.string().valid('short_term', 'semester', 'annual').optional()
    .messages({
      'any.only': 'Lease terms must be one of: short_term, semester, annual'
    }),
  move_in_date: Joi.date().iso().min('now').optional()
    .messages({
      'date.base': 'Move-in date must be a valid date',
      'date.format': 'Move-in date must be in ISO format (YYYY-MM-DD)',
      'date.min': 'Move-in date cannot be in the past'
    }),
  location: Joi.object({
    latitude: Joi.number().min(-90).max(90).required()
      .messages({
        'number.base': 'Latitude must be a number',
        'number.min': 'Latitude must be between -90 and 90',
        'number.max': 'Latitude must be between -90 and 90',
        'any.required': 'Latitude is required'
      }),
    longitude: Joi.number().min(-180).max(180).required()
      .messages({
        'number.base': 'Longitude must be a number',
        'number.min': 'Longitude must be between -180 and 180',
        'number.max': 'Longitude must be between -180 and 180',
        'any.required': 'Longitude is required'
      })
  }).optional(),
  address: Joi.string().min(5).max(500).optional()
    .messages({
      'string.base': 'Address must be a string',
      'string.min': 'Address must be at least 5 characters',
      'string.max': 'Address cannot exceed 500 characters'
    }),
  amenities: Joi.array().items(Joi.string()).optional()
    .messages({
      'array.base': 'Amenities must be an array of strings'
    }),
  is_sudo_agent: Joi.boolean().optional()
    .messages({
      'boolean.base': 'is_sudo_agent must be a boolean'
    }),
  reason_leaving: Joi.string().max(500).optional()
    .messages({
      'string.base': 'Reason for leaving must be a string',
      'string.max': 'Reason for leaving cannot exceed 500 characters'
    }),
  lease_transferable: Joi.boolean().optional()
    .messages({
      'boolean.base': 'lease_transferable must be a boolean'
    }),
  description: Joi.string().max(2000).optional()
    .messages({
      'string.base': 'Description must be a string',
      'string.max': 'Description cannot exceed 2000 characters'
    }),
  status: Joi.string().valid('pending', 'approved', 'rejected', 'inactive').optional()
    .messages({
      'any.only': 'Status must be one of: pending, approved, rejected, inactive'
    })
});
