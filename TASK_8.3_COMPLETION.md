# Task 8.3: Workplace-Centric Search Implementation

## Overview
Implemented workplace-centric search functionality for the Housemate platform, allowing young professionals to search for listings near their workplace, city hubs, and transit stations.

## Implementation Details

### 1. Database Schema
Created new tables for workplace-centric search:

**City Hubs Table** (`city_hubs`):
- Stores major job centers and business districts
- Fields: hub_id, name, hub_type, location (geography), city, state, description
- Indexed for geospatial queries

**Transit Stations Table** (`transit_stations`):
- Stores major transit hubs (subway, train, bus, light rail)
- Fields: station_id, name, station_type, location (geography), city, state, lines[]
- Indexed for geospatial queries and city lookups

**Migration File**: `backend/database/migrations/010_create_city_hubs_and_transit_stations_tables.sql`

### 2. Seed Data
Added comprehensive seed data for Boston, Austin, and San Francisco:

**City Hubs** (12 locations):
- Boston: Financial District, Seaport District, Kendall Square, Back Bay
- Austin: Downtown Austin, Domain, East Austin Tech Hub
- San Francisco: Financial District SF, SOMA, Silicon Valley, Palo Alto Downtown, San Jose Downtown

**Transit Stations** (18 locations):
- Boston MBTA: South Station, Park Street, Downtown Crossing, Back Bay, Kendall/MIT, Harvard Square
- Austin CapMetro: Downtown Station, MLK Jr. Station, Plaza Saltillo, Lakeline Station
- San Francisco BART/Muni/Caltrain: Embarcadero, Montgomery St, Powell St, Civic Center, Caltrain SF, Millbrae, Palo Alto, Mountain View

### 3. Backend Services

#### GeoService (`backend/src/services/geo.service.ts`)
Added methods for workplace-centric search:
- `getCityHubs()` - Get all city hubs
- `getCityHubById(hubId)` - Get specific city hub
- `getCityHubsByCity(city)` - Get city hubs by city
- `getTransitStations()` - Get all transit stations
- `getTransitStationById(stationId)` - Get specific transit station
- `getTransitStationsByCity(city)` - Get transit stations by city
- `getTransitStationsNearLocation(lat, lng, radius)` - Find nearby transit stations

#### ListingService (`backend/src/services/listing.service.ts`)
Enhanced `searchListings()` method with:
- **City Hub Search**: Search listings near a specific city hub by ID
- **Transit Station Search**: Search listings near a specific transit station by ID
- **Transit Proximity Filter**: Filter listings within 1 mile of any transit station
- **Workplace Coordinates**: Support for text input and map pin coordinates
- **Nearest Transit Info**: Returns nearest transit station for each listing with distance

Search priority: cityHubId > transitStationId > latitude/longitude

### 4. API Endpoints

#### Geo Endpoints (`backend/src/routes/geo.routes.ts`)
```
GET /api/v1/geo/city-hubs
  Query params: city (optional)
  Returns: List of city hubs

GET /api/v1/geo/transit-stations
  Query params: city, latitude, longitude, radius (optional)
  Returns: List of transit stations

GET /api/v1/geo/universities
  Returns: List of universities (existing)

GET /api/v1/geo/coworking-spaces
  Query params: city (optional)
  Returns: List of coworking spaces (existing)
```

#### Enhanced Listing Search (`/api/v1/listings/search`)
New query parameters:
- `cityHubId` - Search near a specific city hub
- `transitStationId` - Search near a specific transit station
- `nearTransit` - Filter listings within 1 mile of any transit station

### 5. Type Definitions

Updated `backend/src/types/geo.types.ts`:
```typescript
interface CityHub {
  hub_id: string;
  name: string;
  hub_type: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  description?: string;
}

interface TransitStation {
  station_id: string;
  name: string;
  station_type: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  lines: string[];
}
```

Updated `backend/src/types/listing.types.ts`:
```typescript
interface ListingSearchFilters {
  // ... existing fields
  cityHubId?: string;
  transitStationId?: string;
  nearTransit?: boolean;
}

interface ListingSearchResult {
  // ... existing fields
  nearest_transit_station?: {
    name: string;
    distance_miles: number;
    station_type: string;
  };
}
```

## Usage Examples

### 1. Search near a city hub
```
GET /api/v1/listings/search?cityHubId=<hub_id>&radius=3
```

### 2. Search near a transit station
```
GET /api/v1/listings/search?transitStationId=<station_id>&radius=2
```

### 3. Search near custom workplace coordinates
```
GET /api/v1/listings/search?latitude=42.3601&longitude=-71.0942&radius=5
```

### 4. Filter listings near any transit
```
GET /api/v1/listings/search?nearTransit=true&latitude=37.7749&longitude=-122.4194
```

### 5. Get city hubs for a city
```
GET /api/v1/geo/city-hubs?city=Boston
```

### 6. Get transit stations near a location
```
GET /api/v1/geo/transit-stations?latitude=42.3519&longitude=-71.0552&radius=1
```

## Requirements Satisfied

✅ **Requirement 16**: Workplace-Centric Search
- Support text input and map pin for workplace location coordinates
- Implement search near major city hubs using static table
- Add transit station proximity filtering
- Return listings within specified radius (1-5 miles)
- Sort results by proximity to workplace
- Use geolocation coordinates for major city hubs and transit stations

## Database Setup

To apply the changes:

1. Run migration:
```bash
npm run migrate:up
```

2. Seed the database:
```bash
npm run seed
```

## Testing

The implementation can be tested by:
1. Starting the backend server
2. Making GET requests to the new geo endpoints
3. Searching listings with workplace-centric filters
4. Verifying nearest transit station information in results

## Notes

- All geospatial queries use PostGIS with proper indexing for performance
- Distance calculations are in miles (converted from meters)
- Transit proximity filter uses 1 mile (1609.34 meters) as default
- Search results include nearest transit station within 5 miles
- City hubs and transit stations are seeded for Boston, Austin, and San Francisco
