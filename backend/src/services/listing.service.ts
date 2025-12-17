import { json } from 'express';
import { json } from 'express';
import pool from '../config/database';
import { CreateListingRequest, UpdateListingRequest, ListingResponse, ListingSearchFilters, ListingSearchResult } from '../types/listing.types';
import { analyticsService } from './analytics.service';

export class ListingService {
  /**
   * Create a new listing
   */
  async createListing(userId: string, listingData: CreateListingRequest): Promise<ListingResponse> {
    const {
      rent,
      utilities = 0,
      deposit = 0,
      lease_terms,
      move_in_date,
      location,
      address,
      amenities = [],
      is_sudo_agent = false,
      reason_leaving,
      lease_transferable,
      description
    } = listingData;

    // Validate sudo agent fields
    if (is_sudo_agent && !reason_leaving) {
      throw new Error('Reason for leaving is required for sudo agent listings');
    }

    const query = `
      INSERT INTO listings (
        user_id, rent, utilities, deposit, lease_terms, move_in_date,
        location, address, amenities, is_sudo_agent, reason_leaving,
        lease_transferable, description, status
      )
      VALUES (
        $1, $2, $3, $4, $5, $6,
        ST_SetSRID(ST_MakePoint($7, $8), 4326), $9, $10, $11, $12,
        $13, $14, 'pending'
      )
      RETURNING 
        listing_id,
        user_id,
        rent,
        utilities,
        deposit,
        lease_terms,
        move_in_date,
        latitude,`n        longitude,
        address,
        amenities,
        is_sudo_agent,
        reason_leaving,
        lease_transferable,
        description,
        video_url,
        status,
        flagged,
        flag_reason,
        created_at,
        updated_at
    `;

    const values = [
      userId,
      rent,
      utilities,
      deposit,
      lease_terms,
      move_in_date,
      location.longitude,
      location.latitude,
      address,
      JSON.stringify(amenities),
      is_sudo_agent,
      reason_leaving || null,
      lease_transferable || null,
      description || null
    ];

    const result = await pool.query(query, values);
    const listing = this.formatListingResponse(result.rows[0]);
    
    // Track listing creation
    await analyticsService.trackListingInteraction(
      userId,
      listing.listing_id,
      'created'
    );
    
    return listing;
  }

  /**
   * Get listing by ID
   */
  async getListingById(listingId: string): Promise<ListingResponse | null> {
    const query = `
      SELECT 
        l.listing_id,
        l.user_id,
        l.rent,
        l.utilities,
        l.deposit,
        l.lease_terms,
        l.move_in_date,
        l.latitude,`n        l.longitude,
        l.address,
        l.amenities,
        l.is_sudo_agent,
        l.reason_leaving,
        l.lease_transferable,
        l.description,
        l.video_url,
        l.status,
        l.flagged,
        l.flag_reason,
        l.created_at,
        l.updated_at,
        COALESCE(
          json_agg(
            json_build_object(
              'photo_id', lp.photo_id,
              'photo_url', lp.photo_url,
              'display_order', lp.display_order
            ) ORDER BY lp.display_order
          ) FILTER (WHERE lp.photo_id IS NOT NULL),
          '[]'::json
        ) as photos
      FROM listings l
      LEFT JOIN listing_photos lp ON l.listing_id = lp.listing_id
      WHERE l.listing_id = $1
      GROUP BY l.listing_id
    `;

    const result = await pool.query(query, [listingId]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.formatListingResponse(result.rows[0]);
  }

  /**
   * Update listing
   */
  async updateListing(listingId: string, userId: string, listingData: UpdateListingRequest): Promise<ListingResponse> {
    // Check if listing exists and belongs to user
    const existingListing = await this.getListingById(listingId);
    if (!existingListing) {
      throw new Error('Listing not found');
    }

    if (existingListing.user_id !== userId) {
      throw new Error('You can only update your own listings');
    }

    // Validate sudo agent fields
    if (listingData.is_sudo_agent && !listingData.reason_leaving && !existingListing.reason_leaving) {
      throw new Error('Reason for leaving is required for sudo agent listings');
    }

    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    // Build dynamic update query
    if (listingData.rent !== undefined) {
      updates.push(`rent = $${paramCount++}`);
      values.push(listingData.rent);
    }
    if (listingData.utilities !== undefined) {
      updates.push(`utilities = $${paramCount++}`);
      values.push(listingData.utilities);
    }
    if (listingData.deposit !== undefined) {
      updates.push(`deposit = $${paramCount++}`);
      values.push(listingData.deposit);
    }
    if (listingData.lease_terms !== undefined) {
      updates.push(`lease_terms = $${paramCount++}`);
      values.push(listingData.lease_terms);
    }
    if (listingData.move_in_date !== undefined) {
      updates.push(`move_in_date = $${paramCount++}`);
      values.push(listingData.move_in_date);
    }
    if (listingData.location !== undefined) {
      updates.push(`location = ST_SetSRID(ST_MakePoint($${paramCount++}, $${paramCount++}), 4326)`);
      values.push(listingData.location.longitude, listingData.location.latitude);
    }
    if (listingData.address !== undefined) {
      updates.push(`address = $${paramCount++}`);
      values.push(listingData.address);
    }
    if (listingData.amenities !== undefined) {
      updates.push(`amenities = $${paramCount++}`);
      values.push(JSON.stringify(listingData.amenities));
    }
    if (listingData.is_sudo_agent !== undefined) {
      updates.push(`is_sudo_agent = $${paramCount++}`);
      values.push(listingData.is_sudo_agent);
    }
    if (listingData.reason_leaving !== undefined) {
      updates.push(`reason_leaving = $${paramCount++}`);
      values.push(listingData.reason_leaving || null);
    }
    if (listingData.lease_transferable !== undefined) {
      updates.push(`lease_transferable = $${paramCount++}`);
      values.push(listingData.lease_transferable);
    }
    if (listingData.description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      values.push(listingData.description || null);
    }
    if (listingData.status !== undefined) {
      updates.push(`status = $${paramCount++}`);
      values.push(listingData.status);
    }

    // Always update the updated_at timestamp
    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(listingId);

    const query = `
      UPDATE listings
      SET ${updates.join(', ')}
      WHERE listing_id = $${paramCount}
      RETURNING 
        listing_id,
        user_id,
        rent,
        utilities,
        deposit,
        lease_terms,
        move_in_date,
        latitude,`n        longitude,
        address,
        amenities,
        is_sudo_agent,
        reason_leaving,
        lease_transferable,
        description,
        video_url,
        status,
        flagged,
        flag_reason,
        created_at,
        updated_at
    `;

    const result = await pool.query(query, values);
    return this.formatListingResponse(result.rows[0]);
  }

  /**
   * Update listing video URL
   */
  async updateListingVideo(listingId: string, videoUrl: string): Promise<ListingResponse> {
    const query = `
      UPDATE listings
      SET video_url = $1, updated_at = CURRENT_TIMESTAMP
      WHERE listing_id = $2
      RETURNING 
        listing_id,
        user_id,
        rent,
        utilities,
        deposit,
        lease_terms,
        move_in_date,
        latitude,`n        longitude,
        address,
        amenities,
        is_sudo_agent,
        reason_leaving,
        lease_transferable,
        description,
        video_url,
        status,
        flagged,
        flag_reason,
        created_at,
        updated_at
    `;

    const result = await pool.query(query, [videoUrl, listingId]);

    if (result.rows.length === 0) {
      throw new Error('Listing not found');
    }

    return this.formatListingResponse(result.rows[0]);
  }

  /**
   * Add photos to listing
   */
  async addListingPhotos(listingId: string, photoUrls: string[]): Promise<void> {
    // Get current max display order
    const maxOrderQuery = `
      SELECT COALESCE(MAX(display_order), -1) as max_order
      FROM listing_photos
      WHERE listing_id = $1
    `;
    const maxOrderResult = await pool.query(maxOrderQuery, [listingId]);
    let displayOrder = maxOrderResult.rows[0].max_order + 1;

    // Insert photos
    for (const photoUrl of photoUrls) {
      const query = `
        INSERT INTO listing_photos (listing_id, photo_url, display_order)
        VALUES ($1, $2, $3)
      `;
      await pool.query(query, [listingId, photoUrl, displayOrder++]);
    }
  }

  /**
   * Get listing photos
   */
  async getListingPhotos(listingId: string): Promise<{ photo_id: string; photo_url: string; display_order: number }[]> {
    const query = `
      SELECT photo_id, photo_url, display_order
      FROM listing_photos
      WHERE listing_id = $1
      ORDER BY display_order ASC
    `;
    const result = await pool.query(query, [listingId]);
    return result.rows;
  }

  /**
   * Search listings with filters
   */
  async searchListings(filters: ListingSearchFilters): Promise<{ listings: ListingSearchResult[]; total: number; page: number; limit: number }> {
    const {
      latitude,
      longitude,
      radius = 5, // default 5 miles
      minPrice = 0,
      maxPrice = 999999,
      leaseTerms,
      amenities,
      includeUtilities = true,
      cityHubId,
      transitStationId,
      coworkingSpaceId,
      nearTransit = false,
      page = 1,
      limit = 20
    } = filters;

    const offset = (page - 1) * limit;
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;
    let searchLocation: { lat: number; lng: number } | null = null;

    // Only show approved listings
    conditions.push(`l.status = 'approved'`);

    // Determine search location based on filters
    // Priority: cityHubId > transitStationId > coworkingSpaceId > latitude/longitude
    if (cityHubId) {
      // Get city hub location
      const hubQuery = `SELECT latitude as lat, longitude as lng FROM city_hubs WHERE hub_id = $1`;
      const hubResult = await pool.query(hubQuery, [cityHubId]);
      if (hubResult.rows.length > 0) {
        searchLocation = { lat: parseFloat(hubResult.rows[0].lat), lng: parseFloat(hubResult.rows[0].lng) };
      }
    } else if (transitStationId) {
      // Get transit station location
      const stationQuery = `SELECT latitude as lat, longitude as lng FROM transit_stations WHERE station_id = $1`;
      const stationResult = await pool.query(stationQuery, [transitStationId]);
      if (stationResult.rows.length > 0) {
        searchLocation = { lat: parseFloat(stationResult.rows[0].lat), lng: parseFloat(stationResult.rows[0].lng) };
      }
    } else if (coworkingSpaceId) {
      // Get coworking space location
      const spaceQuery = `SELECT latitude as lat, longitude as lng FROM coworking_spaces WHERE space_id = $1`;
      const spaceResult = await pool.query(spaceQuery, [coworkingSpaceId]);
      if (spaceResult.rows.length > 0) {
        searchLocation = { lat: parseFloat(spaceResult.rows[0].lat), lng: parseFloat(spaceResult.rows[0].lng) };
      }
    } else if (latitude !== undefined && longitude !== undefined) {
      searchLocation = { lat: latitude, lng: longitude };
    }

    // Location-based search using PostGIS
    if (searchLocation) {
      conditions.push(`ST_DWithin(
        l.location,
        ST_SetSRID(ST_MakePoint($${paramCount++}, $${paramCount++}), 4326)::geography,
        $${paramCount++} * 1609.34
      )`);
      values.push(searchLocation.lng, searchLocation.lat, radius);
    }

    // Filter by proximity to transit stations if requested
    if (nearTransit) {
      conditions.push(`EXISTS (
        SELECT 1 FROM transit_stations ts
        WHERE ST_DWithin(
          l.location,
          ts.location,
          1609.34
        )
      )`);
    }

    // Price range filtering (including utilities if specified)
    if (includeUtilities) {
      conditions.push(`(l.rent + l.utilities) BETWEEN $${paramCount++} AND $${paramCount++}`);
      values.push(minPrice, maxPrice);
    } else {
      conditions.push(`l.rent BETWEEN $${paramCount++} AND $${paramCount++}`);
      values.push(minPrice, maxPrice);
    }

    // Lease terms filtering
    if (leaseTerms && leaseTerms.length > 0) {
      const placeholders = leaseTerms.map(() => `$${paramCount++}`).join(', ');
      conditions.push(`l.lease_terms IN (${placeholders})`);
      values.push(...leaseTerms);
    }

    // Amenities filtering (listing must have all specified amenities)
    if (amenities && amenities.length > 0) {
      conditions.push(`l.amenities @> $${paramCount++}::jsonb`);
      values.push(JSON.stringify(amenities));
    }

    // Build the main query
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Calculate distance if location is provided
    const distanceSelect = searchLocation
      ? `, ST_Distance(
          l.location,
          ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
        ) / 1609.34 AS distance_miles`
      : ', NULL AS distance_miles';

    // Add nearest transit station info
    const transitSelect = `, (
      SELECT json_build_object(
        'name', ts.name,
        'distance_miles', ST_Distance(l.location, ts.location) / 1609.34,
        'station_type', ts.station_type
      )
      FROM transit_stations ts
      WHERE ST_DWithin(l.location, ts.location, 8046.72)
      ORDER BY ST_Distance(l.location, ts.location) ASC
      LIMIT 1
    ) as nearest_transit_station`;

    // Add nearest coworking space info
    const coworkingSelect = `, (
      SELECT json_build_object(
        'name', cs.name,
        'brand', cs.brand,
        'distance_miles', ST_Distance(l.location, cs.location) / 1609.34
      )
      FROM coworking_spaces cs
      WHERE ST_DWithin(l.location, cs.location, 8046.72)
      ORDER BY ST_Distance(l.location, cs.location) ASC
      LIMIT 1
    ) as nearest_coworking_space`;

    const query = `
      SELECT 
        l.listing_id,
        l.user_id,
        l.rent,
        l.utilities,
        l.deposit,
        l.lease_terms,
        l.move_in_date,
        l.latitude,`n        l.longitude,
        l.address,
        l.amenities,
        l.is_sudo_agent,
        l.reason_leaving,
        l.lease_transferable,
        l.description,
        l.video_url,
        l.status,
        l.flagged,
        l.flag_reason,
        l.created_at,
        l.updated_at
        ${distanceSelect},
        (l.rent + l.utilities) as total_cost
        ${transitSelect}
        ${coworkingSelect},
        COALESCE(
          json_agg(
            json_build_object('photo_url', lp.photo_url, 'display_order', lp.display_order)
            ORDER BY lp.display_order
          ) FILTER (WHERE lp.photo_id IS NOT NULL),
          '[]'::json
        ) as photos
      FROM listings l
      LEFT JOIN listing_photos lp ON l.listing_id = lp.listing_id
      ${whereClause}
      GROUP BY l.listing_id
      ORDER BY ${searchLocation ? 'distance_miles ASC' : '(l.rent + l.utilities) ASC'}
      LIMIT $${paramCount++} OFFSET $${paramCount++}
    `;

    values.push(limit, offset);

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(DISTINCT l.listing_id) as total
      FROM listings l
      ${whereClause}
    `;

    const [listingsResult, countResult] = await Promise.all([
      pool.query(query, values),
      pool.query(countQuery, values.slice(0, values.length - 2)) // exclude limit and offset
    ]);

    const listings: ListingSearchResult[] = listingsResult.rows.map((row: any) => ({
      ...this.formatListingResponse(row),
      distance_miles: row.distance_miles ? parseFloat(row.distance_miles) : undefined,
      total_cost: row.total_cost,
      photos: row.photos,
      nearest_transit_station: row.nearest_transit_station,
      nearest_coworking_space: row.nearest_coworking_space
    }));

    return {
      listings,
      total: parseInt(countResult.rows[0].total),
      page,
      limit
    };
  }

  /**
   * Format listing response
   */
  private formatListingResponse(listing: any): ListingResponse {
    return {
      listing_id: listing.listing_id,
      user_id: listing.user_id,
      rent: listing.rent,
      utilities: listing.utilities,
      deposit: listing.deposit,
      lease_terms: listing.lease_terms,
      move_in_date: listing.move_in_date,
      location: {
        latitude: parseFloat(listing.latitude),
        longitude: parseFloat(listing.longitude)
      },
      address: listing.address,
      amenities: typeof listing.amenities === 'string' ? JSON.parse(listing.amenities) : listing.amenities,
      is_sudo_agent: listing.is_sudo_agent,
      reason_leaving: listing.reason_leaving,
      lease_transferable: listing.lease_transferable,
      description: listing.description,
      video_url: listing.video_url,
      status: listing.status,
      flagged: listing.flagged,
      flag_reason: listing.flag_reason,
      created_at: listing.created_at,
      updated_at: listing.updated_at,
      photos: listing.photos || []
    };
  }
}

// Export listing service instance
export default new ListingService();


