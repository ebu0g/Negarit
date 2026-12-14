export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Hazard {
  id: number;
  type: string;
  severity: 'high' | 'medium' | 'low';
  location: string;
  coordinates: Coordinates;
  time: string;
  description?: string;
}

export interface Resource {
  id: number;
  type: 'tech-admin' | 'police' | 'hospital' | 'volunteer';
  name: string;
  coordinates: Coordinates;
  phone?: string;
  contactPerson?: string;
  distance?: number; // Added for distance calculation
}

export interface RiskZone {
  id: number;
  name: string;
  level: 'high' | 'medium' | 'low';
  coordinates: Coordinates[];
  affected: number;
}
