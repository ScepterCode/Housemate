import Joi from 'joi';

export const createProfileSchema = Joi.object({
  age: Joi.number()
    .integer()
    .min(18)
    .max(100)
    .required()
    .messages({
      'number.base': 'Age must be a number',
      'number.min': 'Age must be at least 18',
      'number.max': 'Age must be at most 100',
      'any.required': 'Age is required'
    }),
  
  gender: Joi.string()
    .max(20)
    .optional()
    .allow('', null),
  
  pronouns: Joi.string()
    .max(50)
    .optional()
    .allow('', null),
  
  budget_min: Joi.number()
    .integer()
    .min(1)
    .required()
    .messages({
      'number.base': 'Minimum budget must be a number',
      'number.min': 'Minimum budget must be greater than 0',
      'any.required': 'Minimum budget is required'
    }),
  
  budget_max: Joi.number()
    .integer()
    .min(Joi.ref('budget_min'))
    .required()
    .messages({
      'number.base': 'Maximum budget must be a number',
      'number.min': 'Maximum budget must be greater than or equal to minimum budget',
      'any.required': 'Maximum budget is required'
    }),
  
  smoking: Joi.boolean()
    .required()
    .messages({
      'boolean.base': 'Smoking preference must be true or false',
      'any.required': 'Smoking preference is required'
    }),
  
  pets_allowed: Joi.boolean()
    .required()
    .messages({
      'boolean.base': 'Pet preference must be true or false',
      'any.required': 'Pet preference is required'
    }),
  
  sleep_habits: Joi.string()
    .valid('night_owl', 'early_bird', 'flexible')
    .required()
    .messages({
      'any.only': 'Sleep habits must be one of: night_owl, early_bird, flexible',
      'any.required': 'Sleep habits is required'
    }),
  
  accessibility_needed: Joi.boolean()
    .optional()
    .default(false),
  
  // Student-specific fields
  university: Joi.string()
    .max(100)
    .optional()
    .allow('', null),
  
  major: Joi.string()
    .max(100)
    .optional()
    .allow('', null),
  
  // Professional-specific fields
  industry: Joi.string()
    .max(100)
    .optional()
    .allow('', null),
  
  workplace_location: Joi.object({
    latitude: Joi.number()
      .min(-90)
      .max(90)
      .required(),
    longitude: Joi.number()
      .min(-180)
      .max(180)
      .required()
  })
    .optional()
    .allow(null),
  
  bio: Joi.string()
    .max(500)
    .optional()
    .allow('', null)
});

export const updateProfileSchema = Joi.object({
  age: Joi.number()
    .integer()
    .min(18)
    .max(100)
    .optional()
    .messages({
      'number.base': 'Age must be a number',
      'number.min': 'Age must be at least 18',
      'number.max': 'Age must be at most 100'
    }),
  
  gender: Joi.string()
    .max(20)
    .optional()
    .allow('', null),
  
  pronouns: Joi.string()
    .max(50)
    .optional()
    .allow('', null),
  
  budget_min: Joi.number()
    .integer()
    .min(1)
    .optional()
    .messages({
      'number.base': 'Minimum budget must be a number',
      'number.min': 'Minimum budget must be greater than 0'
    }),
  
  budget_max: Joi.number()
    .integer()
    .when('budget_min', {
      is: Joi.exist(),
      then: Joi.number().min(Joi.ref('budget_min')),
      otherwise: Joi.number().min(1)
    })
    .optional()
    .messages({
      'number.base': 'Maximum budget must be a number',
      'number.min': 'Maximum budget must be greater than or equal to minimum budget'
    }),
  
  smoking: Joi.boolean()
    .optional()
    .messages({
      'boolean.base': 'Smoking preference must be true or false'
    }),
  
  pets_allowed: Joi.boolean()
    .optional()
    .messages({
      'boolean.base': 'Pet preference must be true or false'
    }),
  
  sleep_habits: Joi.string()
    .valid('night_owl', 'early_bird', 'flexible')
    .optional()
    .messages({
      'any.only': 'Sleep habits must be one of: night_owl, early_bird, flexible'
    }),
  
  accessibility_needed: Joi.boolean()
    .optional(),
  
  // Student-specific fields
  university: Joi.string()
    .max(100)
    .optional()
    .allow('', null),
  
  major: Joi.string()
    .max(100)
    .optional()
    .allow('', null),
  
  // Professional-specific fields
  industry: Joi.string()
    .max(100)
    .optional()
    .allow('', null),
  
  workplace_location: Joi.object({
    latitude: Joi.number()
      .min(-90)
      .max(90)
      .required(),
    longitude: Joi.number()
      .min(-180)
      .max(180)
      .required()
  })
    .optional()
    .allow(null),
  
  bio: Joi.string()
    .max(500)
    .optional()
    .allow('', null)
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});
