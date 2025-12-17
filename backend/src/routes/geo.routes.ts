import { Router } from 'express';
import geoController from '../controllers/geo.controller';

const router = Router();

/**
 * @route   GET /api/v1/geo/universities
 * @desc    Get all universities
 * @access  Public
 */
router.get('/universities', geoController.getUniversities);

/**
 * @route   GET /api/v1/geo/coworking-spaces
 * @desc    Get all coworking spaces (optionally filter by city)
 * @access  Public
 * @query   city - Optional city filter
 */
router.get('/coworking-spaces', geoController.getCoworkingSpaces);

/**
 * @route   GET /api/v1/geo/city-hubs
 * @desc    Get all city hubs (optionally filter by city)
 * @access  Public
 * @query   city - Optional city filter
 */
router.get('/city-hubs', geoController.getCityHubs);

/**
 * @route   GET /api/v1/geo/transit-stations
 * @desc    Get all transit stations (optionally filter by city or location)
 * @access  Public
 * @query   city - Optional city filter
 * @query   latitude - Optional latitude for proximity search
 * @query   longitude - Optional longitude for proximity search
 * @query   radius - Optional radius in miles (default 1)
 */
router.get('/transit-stations', geoController.getTransitStations);

export default router;
