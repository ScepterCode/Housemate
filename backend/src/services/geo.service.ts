import pool from '../config/database';
import axios from 'axios';
import { University, CoworkingSpace, CityHub, TransitStation } from '../types/geo.types';
import {
  cacheGet,
  cacheSet,
  CacheKeys,
  CacheTTL,
} from '../utils/cache';

interface Location {
  latitude: number;
  longitude: number;
}

interface CommuteResult {
  distance: number; // meters
  duration: number; // seconds
  distanceText: string;
  durationText: string;
  mode: 'walking' | 'transit';
}

export class GeoService {
  /**
   * Get all universities
   */
  async getUniversities(): Promise<University[]> {
    const query = `
      SELECT 
        university_id,
        name,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        city,
        state,
        country
      FROM universities
      ORDER BY name ASC
    `;

    const result = await pool.query(query);
    return result.rows.map((row: any) => ({
      university_id: row.university_id,
      name: row.name,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      city: row.city,
      state: row.state,
      country: row.country
    }));
  }

  /**
   * Get university by ID
   */
  async getUniversityById(universityId: string): Promise<University | null> {
    const query = `
      SELECT 
        university_id,
        name,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        city,
        state,
        country
      FROM universities
      WHERE university_id = $1
    `;

    const result = await pool.query(query, [universityId]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      university_id: row.university_id,
      name: row.name,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      city: row.city,
      state: row.state,
      country: row.country
    };
  }

  /**
   * Get university by name
   */
  async getUniversityByName(name: string): Promise<University | null> {
    const query = `
      SELECT 
        university_id,
        name,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        city,
        state,
        country
      FROM universities
      WHERE LOWER(name) = LOWER($1)
    `;

    const result = await pool.query(query, [name]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      university_id: row.university_id,
      name: row.name,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      city: row.city,
      state: row.state,
      country: row.country
    };
  }

  /**
   * Get all coworking spaces
   */
  async getCoworkingSpaces(): Promise<CoworkingSpace[]> {
    const query = `
      SELECT 
        space_id,
        name,
        brand,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        address,
        city,
        state
      FROM coworking_spaces
      ORDER BY city ASC, name ASC
    `;

    const result = await pool.query(query);
    return result.rows.map((row: any) => ({
      space_id: row.space_id,
      name: row.name,
      brand: row.brand,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      address: row.address,
      city: row.city,
      state: row.state
    }));
  }

  /**
   * Get coworking space by ID
   */
  async getCoworkingSpaceById(spaceId: string): Promise<CoworkingSpace | null> {
    const query = `
      SELECT 
        space_id,
        name,
        brand,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        address,
        city,
        state
      FROM coworking_spaces
      WHERE space_id = $1
    `;

    const result = await pool.query(query, [spaceId]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      space_id: row.space_id,
      name: row.name,
      brand: row.brand,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      address: row.address,
      city: row.city,
      state: row.state
    };
  }

  /**
   * Get coworking spaces by city
   */
  async getCoworkingSpacesByCity(city: string): Promise<CoworkingSpace[]> {
    const query = `
      SELECT 
        space_id,
        name,
        brand,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        address,
        city,
        state
      FROM coworking_spaces
      WHERE LOWER(city) = LOWER($1)
      ORDER BY name ASC
    `;

    const result = await pool.query(query, [city]);
    return result.rows.map((row: any) => ({
      space_id: row.space_id,
      name: row.name,
      brand: row.brand,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      address: row.address,
      city: row.city,
      state: row.state
    }));
  }

  /**
   * Get all city hubs
   */
  async getCityHubs(): Promise<CityHub[]> {
    const query = `
      SELECT 
        hub_id,
        name,
        hub_type,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        city,
        state,
        description
      FROM city_hubs
      ORDER BY city ASC, name ASC
    `;

    const result = await pool.query(query);
    return result.rows.map((row: any) => ({
      hub_id: row.hub_id,
      name: row.name,
      hub_type: row.hub_type,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      city: row.city,
      state: row.state,
      description: row.description
    }));
  }

  /**
   * Get city hub by ID
   */
  async getCityHubById(hubId: string): Promise<CityHub | null> {
    const query = `
      SELECT 
        hub_id,
        name,
        hub_type,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        city,
        state,
        description
      FROM city_hubs
      WHERE hub_id = $1
    `;

    const result = await pool.query(query, [hubId]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      hub_id: row.hub_id,
      name: row.name,
      hub_type: row.hub_type,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      city: row.city,
      state: row.state,
      description: row.description
    };
  }

  /**
   * Get city hubs by city
   */
  async getCityHubsByCity(city: string): Promise<CityHub[]> {
    const query = `
      SELECT 
        hub_id,
        name,
        hub_type,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        city,
        state,
        description
      FROM city_hubs
      WHERE LOWER(city) = LOWER($1)
      ORDER BY name ASC
    `;

    const result = await pool.query(query, [city]);
    return result.rows.map((row: any) => ({
      hub_id: row.hub_id,
      name: row.name,
      hub_type: row.hub_type,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      city: row.city,
      state: row.state,
      description: row.description
    }));
  }

  /**
   * Get all transit stations
   */
  async getTransitStations(): Promise<TransitStation[]> {
    const query = `
      SELECT 
        station_id,
        name,
        station_type,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        city,
        state,
        lines
      FROM transit_stations
      ORDER BY city ASC, name ASC
    `;

    const result = await pool.query(query);
    return result.rows.map((row: any) => ({
      station_id: row.station_id,
      name: row.name,
      station_type: row.station_type,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      city: row.city,
      state: row.state,
      lines: row.lines
    }));
  }

  /**
   * Get transit station by ID
   */
  async getTransitStationById(stationId: string): Promise<TransitStation | null> {
    const query = `
      SELECT 
        station_id,
        name,
        station_type,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        city,
        state,
        lines
      FROM transit_stations
      WHERE station_id = $1
    `;

    const result = await pool.query(query, [stationId]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      station_id: row.station_id,
      name: row.name,
      station_type: row.station_type,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      city: row.city,
      state: row.state,
      lines: row.lines
    };
  }

  /**
   * Get transit stations by city
   */
  async getTransitStationsByCity(city: string): Promise<TransitStation[]> {
    const query = `
      SELECT 
        station_id,
        name,
        station_type,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        city,
        state,
        lines
      FROM transit_stations
      WHERE LOWER(city) = LOWER($1)
      ORDER BY name ASC
    `;

    const result = await pool.query(query, [city]);
    return result.rows.map((row: any) => ({
      station_id: row.station_id,
      name: row.name,
      station_type: row.station_type,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      city: row.city,
      state: row.state,
      lines: row.lines
    }));
  }

  /**
   * Get transit stations near a location
   */
  async getTransitStationsNearLocation(
    latitude: number,
    longitude: number,
    radiusMiles: number = 1
  ): Promise<(TransitStation & { distance_miles: number })[]> {
    const query = `
      SELECT 
        station_id,
        name,
        station_type,
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude,
        city,
        state,
        lines,
        ST_Distance(
          location,
          ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
        ) / 1609.34 AS distance_miles
      FROM transit_stations
      WHERE ST_DWithin(
        location,
        ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
        $3 * 1609.34
      )
      ORDER BY distance_miles ASC
    `;

    const result = await pool.query(query, [longitude, latitude, radiusMiles]);
    return result.rows.map((row: any) => ({
      station_id: row.station_id,
      name: row.name,
      station_type: row.station_type,
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
      city: row.city,
      state: row.state,
      lines: row.lines,
      distance_miles: parseFloat(row.distance_miles)
    }));
  }

  /**
   * Calculate straight-line distance between two points (fallback)
   * Uses Haversine formula
   */
  private calculateStraightLineDistance(
    origin: Location,
    destination: Location
  ): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (origin.latitude * Math.PI) / 180;
    const φ2 = (destination.latitude * Math.PI) / 180;
    const Δφ = ((destination.latitude - origin.latitude) * Math.PI) / 180;
    const Δλ = ((destination.longitude - origin.longitude) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  /**
   * Format duration in seconds to human-readable text
   */
  private formatDuration(seconds: number): string {
    if (seconds < 60) {
      return `${Math.round(seconds)} sec`;
    } else if (seconds < 3600) {
      const minutes = Math.round(seconds / 60);
      return `${minutes} min${minutes !== 1 ? 's' : ''}`;
    } else {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.round((seconds % 3600) / 60);
      if (minutes === 0) {
        return `${hours} hour${hours !== 1 ? 's' : ''}`;
      }
      return `${hours} hour${hours !== 1 ? 's' : ''} ${minutes} min${minutes !== 1 ? 's' : ''}`;
    }
  }

  /**
   * Format distance in meters to human-readable text
   */
  private formatDistance(meters: number): string {
    if (meters < 1000) {
      return `${Math.round(meters)} m`;
    } else {
      const miles = meters / 1609.34;
      return `${miles.toFixed(1)} mi`;
    }
  }

  /**
   * Calculate commute using Google Maps Distance Matrix API
   * Supports walking and transit modes
   */
  async calculateCommute(
    origin: Location,
    destination: Location,
    mode: 'walking' | 'transit' = 'walking'
  ): Promise<CommuteResult> {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
      throw new Error('Google Maps API key not configured');
    }

    // Create cache key
    const originKey = `${origin.latitude.toFixed(6)},${origin.longitude.toFixed(6)}`;
    const destKey = `${destination.latitude.toFixed(6)},${destination.longitude.toFixed(6)}`;
    const cacheKey = CacheKeys.geoCommute(originKey, destKey, mode);

    // Check cache first
    const cached = await cacheGet<CommuteResult>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      // Call Google Maps Distance Matrix API
      const url = 'https://maps.googleapis.com/maps/api/distancematrix/json';
      const response = await axios.get(url, {
        params: {
          origins: `${origin.latitude},${origin.longitude}`,
          destinations: `${destination.latitude},${destination.longitude}`,
          mode: mode,
          key: apiKey,
        },
        timeout: 5000, // 5 second timeout
      });

      if (response.data.status !== 'OK') {
        throw new Error(`Google Maps API error: ${response.data.status}`);
      }

      const element = response.data.rows[0]?.elements[0];

      if (!element || element.status !== 'OK') {
        throw new Error(`Route not found: ${element?.status || 'UNKNOWN'}`);
      }

      const result: CommuteResult = {
        distance: element.distance.value,
        duration: element.duration.value,
        distanceText: element.distance.text,
        durationText: element.duration.text,
        mode: mode,
      };

      // Cache the result for 24 hours
      await cacheSet(cacheKey, result, { ttl: CacheTTL.DAY });

      return result;
    } catch (error: any) {
      console.error('Google Maps API error:', error.message);

      // Fallback to straight-line distance calculation
      const distance = this.calculateStraightLineDistance(origin, destination);

      // Estimate duration based on mode
      // Walking: ~5 km/h = 1.39 m/s
      // Transit: ~20 km/h = 5.56 m/s (average including wait times)
      const speed = mode === 'walking' ? 1.39 : 5.56;
      const duration = distance / speed;

      const fallbackResult: CommuteResult = {
        distance: Math.round(distance),
        duration: Math.round(duration),
        distanceText: this.formatDistance(distance),
        durationText: this.formatDuration(duration),
        mode: mode,
      };

      return fallbackResult;
    }
  }

  /**
   * Calculate commute with both walking and transit modes
   */
  async calculateCommuteMultiMode(
    origin: Location,
    destination: Location
  ): Promise<{ walking: CommuteResult; transit: CommuteResult }> {
    const [walking, transit] = await Promise.all([
      this.calculateCommute(origin, destination, 'walking'),
      this.calculateCommute(origin, destination, 'transit'),
    ]);

    return { walking, transit };
  }

  /**
   * Get cached commute or calculate if not cached
   */
  async getCachedCommute(
    originKey: string,
    destKey: string,
    mode: 'walking' | 'transit'
  ): Promise<CommuteResult | null> {
    const cacheKey = CacheKeys.geoCommute(originKey, destKey, mode);
    return await cacheGet<CommuteResult>(cacheKey);
  }
}

export default new GeoService();
