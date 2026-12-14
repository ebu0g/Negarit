import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { fetchDashboard, fetchAlerts, submitCitizenReport, fetchLearningContent } from '../lib/api';
//import { fetchAlerts } from '../lib/api'; // We'll create this function

import { 
  Home, 
  AlertTriangle, 
  Plus, 
  BookOpen, 
  Settings, 
  LogOut,
  MapPin,
  Clock,
  Phone,
  MessageSquare,
  Camera,
  Shield,
  Volume2,
  Play,
  Pause,
  Download,
  Share,
  Globe,
  Star,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { ChatBot } from './ChatBot';

interface UserInterfaceProps {
  user: import('../App').User;
  onLogout: () => void;
}

export function UserInterface({ user, onLogout }: UserInterfaceProps) {
  const [activeTab, setActiveTab] = useState('home');
  const [isChatBotOpen, setIsChatBotOpen] = useState(false);
  // Report form state
  const [hazardType, setHazardType] = useState('');
  const [reportLocation, setReportLocation] = useState('');
  // Add at the top with other useState hooks
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [woreda, setWoreda] = useState('');
  const [kebele, setKebele] = useState('');
  
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState<'high' | 'medium' | 'low' | ''>('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [dashboard, setDashboard] = useState<{
  user: { location: any; areaStatus: string };
  stats: { activeAlerts: number; reportsSent: number };
  recentAlerts: any[];
} | null>(null);

const [loadingDashboard, setLoadingDashboard] = useState(true);

useEffect(() => {
  const loadDashboard = async () => {
    try {

      setLoadingDashboard(true);
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const data = await fetchDashboard(token);
      console.log('Dashboard fetched from API:', data);
      setDashboard(data); // this is the object inside "dashboard"
    } catch (err: any) {
      console.error('Failed to fetch dashboard:', err.message);
    } finally {
      setLoadingDashboard(false);
    }
  };

  loadDashboard();
}, []);

const [alerts, setAlerts] = useState<any[]>([]);
const [alertsLoading, setAlertsLoading] = useState(true);
const [alertsError, setAlertsError] = useState<string | null>(null);

useEffect(() => {
  const loadAlerts = async () => {
    try {
      setAlertsLoading(true);
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const data = await fetchAlerts(token); // call your API
      setAlerts(data.alerts || []);
    } catch (err: any) {
      console.error('Failed to fetch alerts:', err);
      setAlertsError(err.message || 'Failed to fetch alerts');
    } finally {
      setAlertsLoading(false);
    }
  };

  loadAlerts();
}, []);

const [learningContent, setLearningContent] = useState<any[]>([]);
const [learningLoading, setLearningLoading] = useState(true);

// ----- Fetch learning content -----
useEffect(() => {
  const loadLearningContent = async () => {
    try {
      setLearningLoading(true);

      // Make sure to use the correct token key
      const token = localStorage.getItem('token'); 
      if (!token) throw new Error('No token found in localStorage');

      // Fetch content
      const contentsArray = await fetchLearningContent(token);

      console.log('Fetched learning content:', contentsArray);

      // Set state
      setLearningContent(contentsArray || []);
    } catch (err: any) {
      console.error('Error loading learning content:', err.message || err);
      setLearningContent([]);
    } finally {
      setLearningLoading(false);
    }
  };

  loadLearningContent();
}, []);


  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  const handleChoosePhoto = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) setPhotoFile(f);
  };

const handleSubmitReport = async () => {
  const token = localStorage.getItem('token'); // Make sure this matches login storage key
  if (!token) {
    alert('You are not logged in. Please log in first.');
    return;
  }

  if (!hazardType) {
    alert('Please select a hazard type');
    return;
  }

  if (!region || !city) {
    alert('Please enter both region and city');
    return;
  }

  // Format the hazard type to match enum in DB
  const typeFormatted = hazardType.charAt(0).toUpperCase() + hazardType.slice(1).toLowerCase();

  // Build report object
const reportData = {
  type: typeFormatted,
  description,
  urgency: urgency || 'Low',
  region: region || 'Unknown',       // or parse from reportLocation
  city: reportLocation || 'Unknown', // <- this is important
  woreda,
  kebele,
  photo_url: photoFile ? URL.createObjectURL(photoFile) : null,
};

  try {
    const res = await submitCitizenReport(token, reportData);
    console.log('Report submitted successfully:', res);
    alert('Report submitted successfully!');

    // Reset form
    setHazardType('');
    setReportLocation('');
    setDescription('');
    setUrgency('');
    setPhotoFile(null);
  } catch (err: any) {
    console.error('Failed to submit report:', err);
    alert(err.message || 'Failed to submit report. Check console for details.');
  }
};

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center mr-3">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Negarit</h1>
                <span className="text-xs text-gray-500">Welcome, {user.name}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setIsChatBotOpen(!isChatBotOpen)}
                className="text-gray-600 hover:text-gray-900"
                title="AI Assistant"
              >
                <MessageSquare className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                className="text-gray-600 hover:text-gray-900"
              >
                <Settings className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onLogout}
                className="text-gray-600 hover:text-gray-900"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Navigation */}
          <TabsList className="grid w-full grid-cols-4 bg-white shadow-sm">
            <TabsTrigger value="home" className="flex flex-col items-center gap-1 py-3">
              <Home className="w-5 h-5" />
              <span className="text-xs">Home</span>
            </TabsTrigger>
            <TabsTrigger value="alerts" className="flex flex-col items-center gap-1 py-3">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-xs">Alerts</span>
            </TabsTrigger>
            <TabsTrigger value="report" className="flex flex-col items-center gap-1 py-3">
              <Plus className="w-5 h-5" />
              <span className="text-xs">Report</span>
            </TabsTrigger>
            <TabsTrigger value="learning" className="flex flex-col items-center gap-1 py-3">
              <BookOpen className="w-5 h-5" />
              <span className="text-xs">Learn</span>
            </TabsTrigger>
          </TabsList>

          {/* Home Tab */}
          <TabsContent value="home">
            <div className="space-y-6">
              {/* Emergency Actions - Most Prominent */}
              <Card className="bg-gradient-to-r from-red-50 to-orange-50 border-red-200">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold text-red-800 mb-4">Emergency Actions</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Button 
                      size="lg" 
                      className="bg-red-600 hover:bg-red-700 h-16 text-lg"
                      onClick={() => setActiveTab('report')}
                    >
                      <AlertTriangle className="w-6 h-6 mr-3" />
                      Report Emergency
                    </Button>
                    <Button 
                      size="lg" 
                      variant="outline" 
                      className="h-16 text-lg border-red-300 text-red-700 hover:bg-red-50"
                    >
                      <Phone className="w-6 h-6 mr-3" />
                      Call 911
                    </Button>
                  </div>
                </CardContent>
              </Card>

{/* Current Status */}
<Card>
  <CardContent className="p-6">
    {loadingDashboard ? (
      <p>Loading area status...</p>
    ) : (
      <>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium">Your Area Status</h3>
          <div className="flex items-center">
            <div
              className={`w-3 h-3 rounded-full mr-2 ${
                dashboard?.user?.areaStatus === 'High'
                  ? 'bg-red-500'
                  : dashboard?.user?.areaStatus === 'Medium'
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
              }`}
            ></div>
            <span className="font-medium">{dashboard?.user?.areaStatus}</span>
          </div>
        </div>
        <div className="flex items-center text-gray-600">
          <MapPin className="w-4 h-4 mr-2" />
          <span>{dashboard?.user?.location?.full || 'Unknown location'}</span>
        </div>
      </>
    )}
  </CardContent>
</Card>

{/* Quick Stats */}
<div className="grid grid-cols-2 gap-4">
  <Card>
    <CardContent className="p-4 text-center">
      <div className="text-2xl font-bold text-red-600">
        {loadingDashboard ? '...' : dashboard?.stats?.activeAlerts ?? 0}
      </div>
      <p className="text-sm text-gray-600">Active Alerts</p>
    </CardContent>
  </Card>

  <Card>
    <CardContent className="p-4 text-center">
      <div className="text-2xl font-bold text-blue-600">
        {loadingDashboard ? '...' : dashboard?.stats?.reportsSent ?? 0}
      </div>
      <p className="text-sm text-gray-600">Reports Sent</p>
    </CardContent>
  </Card>
</div>

{/* Recent Alerts */}
<Card>
  <CardHeader>
    <div className="flex justify-between items-center">
      <CardTitle>Recent Alerts</CardTitle>
    </div>
  </CardHeader>
  <CardContent>
    {loadingDashboard ? (
      <p>Loading alerts...</p>
    ) : dashboard?.recentAlerts?.length ? (
      dashboard.recentAlerts.map((alert) => (
        <div key={alert.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
          <div
            className={`w-3 h-3 rounded-full mt-1.5 ${
              alert.severity === 'High'
                ? 'bg-red-500'
                : alert.severity === 'Medium'
                ? 'bg-yellow-500'
                : 'bg-green-500'
            }`}
          ></div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm">{alert.type}</p>
            <p className="text-xs text-gray-600 truncate">{alert.location}</p>
            <p className="text-xs text-gray-500">
              {new Date(alert.created_at).toLocaleString()}
            </p>
          </div>
        </div>
      ))
    ) : (
      <p>No recent alerts</p>
    )}
  </CardContent>
</Card>
</div>
</TabsContent>

{/* Alerts Tab */}
<TabsContent value="alerts">
  <Card>
    <CardHeader>
      <CardTitle>All Alerts</CardTitle>
      <CardDescription>Complete list of disaster alerts</CardDescription>
    </CardHeader>
    <CardContent>
      {alertsLoading ? (
        <p>Loading alerts...</p>
      ) : alertsError ? (
        <p className="text-red-500">{alertsError}</p>
      ) : !alerts.length ? (
        <p>No alerts available</p>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div key={alert.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-medium">{alert.type}</h3>
                <Badge className={getSeverityColor(alert.severity)}>
                  {alert.severity.toUpperCase()}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center text-xs text-gray-500">
                  <MapPin className="w-3 h-3 mr-1" />
                  {alert.location}
                  <Clock className="w-3 h-3 ml-4 mr-1" />
                  {new Date(alert.created_at).toLocaleString()}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="hover:bg-blue-50">
                    <MessageSquare className="w-4 h-4 mr-1" />
                    View SMS
                  </Button>
                  <Button size="sm" variant="outline" className="hover:bg-green-50">
                    <Volume2 className="w-4 h-4 mr-1" />
                    Play Voice
                  </Button>
                  <Button size="sm" variant="outline" className="hover:bg-gray-50">
                    <Share className="w-4 h-4 mr-1" />
                    Share
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </CardContent>
  </Card>
</TabsContent>


          {/* Report Tab */}
          <TabsContent value="report">
            <div className="space-y-6">
              {/* Emergency Contact */}
              <Card className="bg-red-50 border-red-200">
                <CardContent className="p-4">
                  <div className="text-center">
                    <h3 className="font-bold text-red-800 mb-2">Life-Threatening Emergency?</h3>
                    <Button 
                      size="lg" 
                      className="bg-red-600 hover:bg-red-700 w-full"
                    >
                      <Phone className="w-5 h-5 mr-2" />
                      Call 911 Now
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Regular Report */}
              <Card>
                <CardHeader>
                  <CardTitle>Report a Hazard</CardTitle>
                  <CardDescription>Help your community by reporting potential dangers</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={(e) => { e.preventDefault(); handleSubmitReport(); }}>
                    <div>
                    <label className="block text-sm font-medium mb-2">What did you observe?</label>
                    <select
                      value={hazardType}
                      onChange={(e) => setHazardType(e.target.value)}
                      className="w-full p-3 border rounded-lg"
                    >
                      <option value="">Select hazard type</option>
                      <option value="Flood">Flooding or water damage</option>
                      <option value="earthquake">Ground shaking or cracks</option>
                      <option value="landslide">Falling rocks or soil</option>
                      <option value="fire">Fire or smoke</option>
                      <option value="road">Dangerous road conditions</option>
                      <option value="building">Damaged building or structure</option>
                      <option value="other">Other hazard</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Where is this happening?</label>
<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
  <div>
    <label className="block text-sm font-medium mb-2">Region</label>
    <Input
      placeholder="Enter region"
      value={region}
      onChange={(e) => setRegion(e.target.value)}
      className="w-full"
      required
    />
  </div>
  <div>
    <label className="block text-sm font-medium mb-2">City</label>
    <Input
      placeholder="Enter city"
      value={city}
      onChange={(e) => setCity(e.target.value)}
      className="w-full"
      required
    />
  </div>
</div>

                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Tell us more</label>
                    <Textarea
                      placeholder="Describe what you saw, heard, or experienced..."
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">How urgent is this?</label>
                    <div className="grid grid-cols-1 gap-2">
                      <Button
                        type="button"
                        variant={urgency === 'high' ? undefined : 'outline'}
                        className="justify-start h-auto p-4"
                        onClick={() => setUrgency(urgency === 'high' ? '' : 'high')}
                      >
                        <div className="flex items-center w-full">
                          <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                          <div className="text-left">
                            <p className="font-medium">High - Immediate danger</p>
                            <p className="text-sm text-gray-600">People could get hurt right now</p>
                          </div>
                        </div>
                      </Button>
                      <Button
                        type="button"
                        variant={urgency === 'medium' ? undefined : 'outline'}
                        className="justify-start h-auto p-4"
                        onClick={() => setUrgency(urgency === 'medium' ? '' : 'medium')}
                      >
                        <div className="flex items-center w-full">
                          <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                          <div className="text-left">
                            <p className="font-medium">Medium - Could become dangerous</p>
                            <p className="text-sm text-gray-600">Situation needs attention soon</p>
                          </div>
                        </div>
                      </Button>
                      <Button
                        type="button"
                        variant={urgency === 'low' ? undefined : 'outline'}
                        className="justify-start h-auto p-4"
                        onClick={() => setUrgency(urgency === 'low' ? '' : 'low')}
                      >
                        <div className="flex items-center w-full">
                          <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                          <div className="text-left">
                            <p className="font-medium">Low - For awareness</p>
                            <p className="text-sm text-gray-600">Something to keep an eye on</p>
                          </div>
                        </div>
                      </Button>
                    </div>
                  </div>
                  
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={handleFileChange}
                    />

                    <Button type="button" variant="outline" className="w-full mb-3" onClick={handleChoosePhoto}>
                      <Camera className="w-4 h-4 mr-2" />
                      Add Photo (Optional)
                    </Button>

                    {photoPreview && (
                      <div className="mt-2">
                        <img src={photoPreview} alt="preview" className="h-40 object-contain rounded" />
                        <div className="text-xs text-gray-500 mt-1">Selected: {photoFile?.name}</div>
                      </div>
                    )}
                  </div>
                  
                    <Button type="submit" size="lg" className="w-full bg-blue-600 hover:bg-blue-700">
                      Submit Report
                    </Button>
                  </form>
                  
                  <p className="text-xs text-gray-500 text-center">
                    Your report will be reviewed by trained field workers
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Learning Tab */}
          <TabsContent value="learning">
            <div className="space-y-6">
              {/* Language Filter */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <Globe className="w-5 h-5 text-gray-600" />
                    <span className="font-medium">Filter by Language:</span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="text-xs">🇬🇧 English</Button>
                      <Button size="sm" variant="outline" className="text-xs">🇪🇹 አማርኛ</Button>
                      <Button size="sm" variant="outline" className="text-xs">🇪🇹 Oromo</Button>
                      <Button size="sm" variant="outline" className="text-xs">🇪🇹 Tigrinya</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Featured Safety Tip */}
              <Card className="bg-gradient-to-r from-green-50 to-teal-50 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-green-800">Today's Safety Tip</h3>
                        <Badge className="bg-green-200 text-green-800 text-xs">NEW</Badge>
                      </div>
                      <p className="text-green-700 mb-3">
                        During heavy rains, avoid walking or driving through flooded areas. 
                        Just 6 inches of moving water can knock you down.
                      </p>
                      <div className="flex gap-2">
                        <Button size="sm" className="bg-green-600 hover:bg-green-700">
                          <Play className="w-4 h-4 mr-1" />
                          Watch Video
                        </Button>
                        <Button size="sm" variant="outline" className="border-green-300 text-green-700">
                          <Download className="w-4 h-4 mr-1" />
                          Download Guide
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>


{/* Learning Content Grid */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {learningLoading ? (
    <p>Loading learning content...</p>
  ) : learningContent.length > 0 ? (
    learningContent.map((content) => (
      <Card key={content.id} className="hover:shadow-lg transition-all duration-300 transform hover:scale-105 cursor-pointer group">
        <CardContent className="p-4">
          <div className="relative">
            <h3 className="font-semibold mb-2 text-gray-900">{content.title}</h3>
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{content.content}</p>
            <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
              <span>{content.language}</span>
              <span>{new Date(content.created_at).toLocaleDateString()}</span>
            </div>
            <Badge variant="outline" className="text-xs">{content.type}</Badge>
            {content.media_url && (
              <Button size="sm" variant="ghost" onClick={() => window.open(content.media_url, "_blank")}>
                <Play className="w-4 h-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    ))
  ) : (
    <p>No learning content available</p>
  )}
</div>

              {/* Quick Help & FAQ */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Help & FAQ</CardTitle>
                  <CardDescription>Common safety questions and answers</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3">
                    <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <AlertTriangle className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-blue-800 text-sm">What should I do during an earthquake?</p>
                          <p className="text-xs text-blue-700 mt-1">Drop, Cover, and Hold On. Get under a desk or table and hold on until shaking stops.</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border border-green-200">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Shield className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-green-800 text-sm">How do I prepare for flooding?</p>
                          <p className="text-xs text-green-700 mt-1">Move to higher ground immediately. Avoid walking or driving through moving water.</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-lg border border-yellow-200">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-yellow-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <BookOpen className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-yellow-800 text-sm">What's in an emergency kit?</p>
                          <p className="text-xs text-yellow-700 mt-1">Water, non-perishable food, flashlight, radio, first aid supplies, and important documents.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-3">Ask Your Own Question</h4>
                    <div className="space-y-3">
                      <Input placeholder="Type your safety question here..." className="mb-2" />
                      <div className="flex gap-2">
                        <Button size="sm" className="flex-1">
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Get AI Answer
                        </Button>
                        <Button size="sm" variant="outline">
                          <Phone className="w-4 h-4 mr-1" />
                          Call Expert
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>


        </Tabs>
      </div>

      {/* AI ChatBot */}
      <ChatBot 
        isOpen={isChatBotOpen} 
        onToggle={() => setIsChatBotOpen(!isChatBotOpen)}
        userLocation="Addis Ababa, Zone 3"
      />
    </div>
  );
}