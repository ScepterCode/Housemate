import { Request, Response } from 'express';
import geoService from '../services/geo.service';

export class GeoController {
  /**
   * Get all universities
   */
  async getUniversities(req: Request, res: Response) {
    try {
      const universities = await geoService.getUniversities();
      res.json({
        success: true,
        data: universities
      });
    } catch (error) {
      console.error('Error fetching universities:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch universities'
      });
    }
  }

  /**
   * Get all coworking spaces
   */
  async getCoworkingSpaces(req: Request, res: Response) {
    try {
      const { city } = req.query;
      
      let spaces;
      if (city && typeof city === 'string') {
        spaces = await geoService.getCoworkingSpacesByCity(city);
      } else {
        spaces = await geoService.getCoworkingSpaces();
      }
      
      res.json({
        success: true,
        data: spaces
      });
    } catch (error) {
      console.error('Error fetching coworking spaces:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch coworking spaces'
      });
    }
  }

  /**
   * Get all city hubs
   */
  async getCityHubs(req: Request, res: Response) {
    try {
      const { city } = req.query;
      
      let hubs;
      if (city && typeof city === 'string') {
        hubs = await geoService.getCityHubsByCity(city);
      } else {
        hubs = await geoService.getCityHubs();
      }
      
      res.json({
        success: true,
        data: hubs
      });
    } catch (error) {
      console.error('Error fetching city hubs:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch city hubs'
      });
    }
  }

  /**
   * Get all transit stations
   */
  async getTransitStations(req: Request, res: Response) {
    try {
      const { city, latitude, longitude, radius } = req.query;
      
      let stations;
      
      // If lat/lng provided, search near location
      if (latitude && longitude) {
        const lat = parseFloat(latitude as string);
        const lng = parseFloat(longitude as string);
        const radiusMiles = radius ? parseFloat(radius as string) : 1;
        
        if (isNaN(lat) || isNaN(lng)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid latitude or longitude'
          });
        }
        
        stations = await geoService.getTransitStationsNearLocation(lat, lng, radiusMiles);
      } else if (city && typeof city === 'string') {
        stations = await geoService.getTransitStationsByCity(city);
      } else {
        stations = await geoService.getTransitStations();
      }
      
      res.json({
        success: true,
        data: stations
      });
    } catch (error) {
      console.error('Error fetching transit stations:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transit stations'
      });
    }
  }
}

export default new GeoController();
