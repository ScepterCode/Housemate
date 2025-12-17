export interface University {
  university_id: string;
  name: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
}

export interface CoworkingSpace {
  space_id: string;
  name: string;
  brand?: string;
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state: string;
}

export interface Location {
  latitude: number;
  longitude: number;
}

export interface CityHub {
  hub_id: string;
  name: string;
  hub_type: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  description?: string;
}

export interface TransitStation {
  station_id: string;
  name: string;
  station_type: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  lines: string[];
}
