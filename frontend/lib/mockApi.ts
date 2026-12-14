import { Hazard, Resource, RiskZone, Coordinates } from '../src/types/map';

// Haversine formula to calculate distance between two sets of coordinates in kilometers
function haversineDistance(coords1: Coordinates, coords2: Coordinates): number {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = (coords2.lat - coords1.lat) * Math.PI / 180;
  const dLon = (coords2.lng - coords1.lng) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(coords1.lat * Math.PI / 180) * Math.cos(coords2.lat * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

export async function fetchHazards(): Promise<Hazard[]> {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 500));

  return [
    {
      id: 1,
      type: 'Flood Warning',
      severity: 'high',
      location: 'Kaliti, Addis Ababa',
      coordinates: { lat: 8.9637, lng: 38.7903 },
      time: '2025-10-16T08:00:00Z',
      description: 'Heavy rainfall causing street flooding near the market area.'
    },
    {
      id: 2,
      type: 'Landslide Risk',
      severity: 'medium',
      location: 'Jimma, Oromia',
      coordinates: { lat: 7.6734, lng: 36.8344 },
      time: '2025-10-16T06:00:00Z',
      description: 'Cracks observed on hillside after recent rains.'
    },
    {
      id: 3,
      type: 'Road Damage',
      severity: 'low',
      location: 'Hawassa, SNNPR',
      coordinates: { lat: 7.0621, lng: 38.4768 },
      time: '2025-10-15T22:00:00Z',
      description: 'Potholes making road dangerous for vehicles.'
    },
    {
      id: 4,
      type: 'Fire Incident',
      severity: 'high',
      location: 'Bole, Addis Ababa',
      coordinates: { lat: 9.0054, lng: 38.7979 },
      time: '2025-10-16T09:30:00Z',
      description: 'Building fire reported near Bole International Airport.'
    },
    {
      id: 5,
      type: 'Drought Conditions',
      severity: 'medium',
      location: 'Afar Region',
      coordinates: { lat: 11.75, lng: 40.95 },
      time: '2025-10-14T10:00:00Z',
      description: 'Severe drought affecting livestock and agriculture.'
    }
  ];
}

export async function fetchResources(): Promise<Resource[]> {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 300));

  return [
    { id: 101, type: 'tech-admin', name: 'Tech Admin A', coordinates: { lat: 8.97, lng: 38.78 }, phone: '+251911000001', contactPerson: 'Abebe Kebede' },
    { id: 102, type: 'police', name: 'Police Station 1', coordinates: { lat: 8.95, lng: 38.80 }, phone: '+251111000002' },
    { id: 103, type: 'hospital', name: 'General Hospital', coordinates: { lat: 8.98, lng: 38.77 }, phone: '+251112000003' },
    { id: 104, type: 'volunteer', name: 'Volunteer Group X', coordinates: { lat: 8.96, lng: 38.795 }, contactPerson: 'Selamawit Tesfaye' },
    { id: 105, type: 'tech-admin', name: 'Tech Admin B', coordinates: { lat: 7.68, lng: 36.82 }, phone: '+251911000004', contactPerson: 'Birhanu Lemma' },
    { id: 106, type: 'police', name: 'Jimma Police', coordinates: { lat: 7.66, lng: 36.84 }, phone: '+251471000005' },
    { id: 107, type: 'hospital', name: 'Jimma Medical Center', coordinates: { lat: 7.69, lng: 36.83 }, phone: '+251472000006' },
    { id: 108, type: 'volunteer', name: 'Hawassa Volunteers', coordinates: { lat: 7.05, lng: 38.48 }, contactPerson: 'Fatuma Ali' },
    { id: 109, type: 'tech-admin', name: 'Tech Admin C', coordinates: { lat: 9.01, lng: 38.81 }, phone: '+251911000007', contactPerson: 'Chala Gudina' },
    { id: 110, type: 'hospital', name: 'Bole Clinic', coordinates: { lat: 9.00, lng: 38.79 }, phone: '+251113000008' },
  ];
}

export async function fetchRiskZones(): Promise<RiskZone[]> {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 400));

  return [
    {
      id: 1,
      name: 'Kaliti Flood Zone',
      level: 'high',
      coordinates: [
        { lat: 8.9637, lng: 38.7903 },
        { lat: 8.9700, lng: 38.7950 },
        { lat: 8.9600, lng: 38.7850 }
      ],
      affected: 150
    },
    {
      id: 2,
      name: 'Jimma Landslide Area',
      level: 'medium',
      coordinates: [
        { lat: 7.6734, lng: 36.8344 },
        { lat: 7.6800, lng: 36.8400 },
        { lat: 7.6650, lng: 36.8300 }
      ],
      affected: 25
    }
  ];
}

export function getNearestResources(hazardCoords: Coordinates, allResources: Resource[], count: number = 3): Resource[] {
  return allResources
    .map(resource => ({
      ...resource,
      distance: haversineDistance(hazardCoords, resource.coordinates)
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, count);
}
