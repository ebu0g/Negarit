import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  MapPin, 
  AlertTriangle, 
  Shield, 
  Navigation, 
  ZoomIn, 
  ZoomOut,
  Layers,
  Filter,
  Info
} from 'lucide-react';

interface MapComponentProps {
  alerts?: Array<{
    id: number;
    type: string;
    severity: 'high' | 'medium' | 'low';
    location: string;
    coordinates: { lat: number; lng: number };
    time: string;
  }>;
  riskZones?: Array<{
    id: number;
    name: string;
    level: 'high' | 'medium' | 'low';
    coordinates: { lat: number; lng: number }[];
    affected: number;
  }>;
  onAlertClick?: (alert: any) => void;
  onZoneClick?: (zone: any) => void;
}

export function MapComponent({ 
  alerts = [], 
  riskZones = [], 
  onAlertClick, 
  onZoneClick 
}: MapComponentProps) {
  const [selectedLayer, setSelectedLayer] = useState<'alerts' | 'zones' | 'both'>('both');
  const [zoomLevel, setZoomLevel] = useState(10);

  // Mock data for demonstration
  const mockAlerts = [
    {
      id: 1,
      type: 'Flood Warning',
      severity: 'high' as const,
      location: 'Addis Ababa, Zone 3',
      coordinates: { lat: 9.0192, lng: 38.7525 },
      time: '2 hours ago'
    },
    {
      id: 2,
      type: 'Landslide Risk',
      severity: 'medium' as const,
      location: 'Jimma, Oromia',
      coordinates: { lat: 7.6734, lng: 36.8344 },
      time: '4 hours ago'
    },
    {
      id: 3,
      type: 'Road Damage',
      severity: 'low' as const,
      location: 'Hawassa, SNNPR',
      coordinates: { lat: 7.0621, lng: 38.4768 },
      time: '6 hours ago'
    }
  ];

  const mockRiskZones = [
    {
      id: 1,
      name: 'Addis Ababa Flood Zone',
      level: 'high' as const,
      coordinates: [
        { lat: 9.0192, lng: 38.7525 },
        { lat: 9.0292, lng: 38.7625 },
        { lat: 9.0092, lng: 38.7425 }
      ],
      affected: 150
    },
    {
      id: 2,
      name: 'Jimma Landslide Area',
      level: 'medium' as const,
      coordinates: [
        { lat: 7.6734, lng: 36.8344 },
        { lat: 7.6834, lng: 36.8444 },
        { lat: 7.6634, lng: 36.8244 }
      ],
      affected: 25
    }
  ];

  const displayAlerts = alerts.length > 0 ? alerts : mockAlerts;
  const displayZones = riskZones.length > 0 ? riskZones : mockRiskZones;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getZoneColor = (level: string) => {
    switch (level) {
      case 'high': return 'border-red-500 bg-red-100';
      case 'medium': return 'border-yellow-500 bg-yellow-100';
      case 'low': return 'border-green-500 bg-green-100';
      default: return 'border-gray-500 bg-gray-100';
    }
  };

  return (
    <div className="space-y-4">
      {/* Map Controls */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Interactive Risk Map</CardTitle>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline">
                <Layers className="w-4 h-4 mr-1" />
                Layers
              </Button>
              <Button size="sm" variant="outline">
                <Filter className="w-4 h-4 mr-1" />
                Filter
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Map Placeholder */}
          <div className="relative h-96 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg border-2 border-dashed border-gray-300 overflow-hidden">
            {/* Map Background Pattern */}
            <div className="absolute inset-0 opacity-20">
              <div className="grid grid-cols-8 grid-rows-6 h-full">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div key={i} className="border border-gray-200"></div>
                ))}
              </div>
            </div>
            
            {/* Map Content */}
            <div className="relative h-full p-4">
              {/* Legend */}
              <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-3 border">
                <h4 className="font-medium text-sm mb-2">Legend</h4>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span>High Risk</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span>Medium Risk</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>Low Risk</span>
                  </div>
                </div>
              </div>

              {/* Zoom Controls */}
              <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg border">
                <div className="flex flex-col">
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Alert Markers */}
              {selectedLayer === 'alerts' || selectedLayer === 'both' ? (
                <div className="absolute inset-0">
                  {displayAlerts.map((alert, index) => (
                    <div
                      key={alert.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                      style={{
                        left: `${20 + (index * 25)}%`,
                        top: `${30 + (index * 20)}%`
                      }}
                      onClick={() => onAlertClick?.(alert)}
                    >
                      <div className={`w-6 h-6 ${getSeverityColor(alert.severity)} rounded-full border-2 border-white shadow-lg flex items-center justify-center group-hover:scale-125 transition-transform`}>
                        <AlertTriangle className="w-3 h-3 text-white" />
                      </div>
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-black text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {alert.type} - {alert.location}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Risk Zone Areas */}
              {selectedLayer === 'zones' || selectedLayer === 'both' ? (
                <div className="absolute inset-0">
                  {displayZones.map((zone, index) => (
                    <div
                      key={zone.id}
                      className="absolute cursor-pointer group"
                      style={{
                        left: `${15 + (index * 30)}%`,
                        top: `${25 + (index * 25)}%`,
                        width: '60px',
                        height: '60px'
                      }}
                      onClick={() => onZoneClick?.(zone)}
                    >
                      <div className={`w-full h-full ${getZoneColor(zone.level)} rounded-full border-2 opacity-60 group-hover:opacity-80 transition-opacity flex items-center justify-center`}>
                        <Shield className="w-6 h-6 text-gray-600" />
                      </div>
                      {/* Zone Label */}
                      <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-700 whitespace-nowrap">
                        {zone.name}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Center Info */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-3 border">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-sm">Ethiopia</span>
                  </div>
                  <p className="text-xs text-gray-600">
                    {displayAlerts.length} active alerts • {displayZones.length} risk zones
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Layer Controls */}
          <div className="mt-4 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Show:</span>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant={selectedLayer === 'alerts' ? 'default' : 'outline'}
                  onClick={() => setSelectedLayer('alerts')}
                  className="text-xs"
                >
                  Alerts Only
                </Button>
                <Button
                  size="sm"
                  variant={selectedLayer === 'zones' ? 'default' : 'outline'}
                  onClick={() => setSelectedLayer('zones')}
                  className="text-xs"
                >
                  Zones Only
                </Button>
                <Button
                  size="sm"
                  variant={selectedLayer === 'both' ? 'default' : 'outline'}
                  onClick={() => setSelectedLayer('both')}
                  className="text-xs"
                >
                  Both
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Map Statistics */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">
              {displayAlerts.filter(a => a.severity === 'high').length}
            </div>
            <p className="text-sm text-gray-600">High Risk Alerts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {displayAlerts.filter(a => a.severity === 'medium').length}
            </div>
            <p className="text-sm text-gray-600">Medium Risk Alerts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {displayZones.filter(z => z.level === 'low').length}
            </div>
            <p className="text-sm text-gray-600">Safe Zones</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

