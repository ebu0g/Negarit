import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { toast } from "sonner";
import {fetchTechAdminDashboard, fetchAssignedReports, patchReportStatus, fetchTechnicalAdminSettings, updateTechnicalAdminSettings, startInvestigation } from '../lib/api';
import { 
  Home, 
  Inbox, 
  FileText, 
  CheckCircle, 
  Settings, 
  LogOut,
  MapPin,
  Clock,
  User,
  AlertCircle,
  Camera,
  Phone,
  Navigation,
  Upload,
  Download,
  Share,
  MessageSquare,
  Volume2,
  Play,
  Pause,
  Star,
  Eye,
  Edit,
  Trash2,
  Send,
  Flag,
  CheckCircle2,
  XCircle,
  AlertTriangle
} from 'lucide-react';

interface TechAdminInterfaceProps {
  user: import('../App').User;
  onLogout: () => void;
}

export function TechAdminInterface({ user, onLogout }: TechAdminInterfaceProps) {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedReport, setSelectedReport] = useState<number | null>(null);
  
  // Field report form state for Tech Admin submissions
  const [relatedAlertId, setRelatedAlertId] = useState<string>('');
  const [assessmentStatus, setAssessmentStatus] = useState<'Verified'|'Partial'|'Confirmed'|''>('');
  const [fieldObservations, setFieldObservations] = useState('');
  const [recommendedActions, setRecommendedActions] = useState('');
  const [riskLevel, setRiskLevel] = useState('');
  const [weatherConditions, setWeatherConditions] = useState('');
  const [estimatedAffected, setEstimatedAffected] = useState<string>('');
  const [areaAffected, setAreaAffected] = useState<string>('');
  const [photos, setPhotos] = useState<Array<{name:string; dataUrl:string}>>([]);
  const photoInputRef = React.useRef<HTMLInputElement | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const fileToDataUrl = (file: File) => new Promise<string>((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(String(reader.result));
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });

  const handleChoosePhoto = () => photoInputRef.current?.click();
  const handleChooseFile = () => fileInputRef.current?.click();

  const handlePhotoChange: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const dataUrl = await fileToDataUrl(f);
      setPhotos(prev => [...prev, { name: f.name, dataUrl }]);
    } catch (err) {
      console.error('Failed to read photo', err);
      alert('Failed to read photo');
    }
  };

  const handleFileUploadChange: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const dataUrl = await fileToDataUrl(f);
      setPhotos(prev => [...prev, { name: f.name, dataUrl }]);
    } catch (err) {
      console.error('Failed to read file', err);
      alert('Failed to read file');
    }
  };

  const saveFieldReport = (draft = false) => {
    if (!relatedAlertId) {
      alert('Please select a related alert ID');
      return false;
    }
    try {
      const raw = localStorage.getItem('app.fieldReports') || '[]';
      const arr = JSON.parse(raw || '[]');
      const newReport = {
        id: Date.now(),
        relatedAlertId,
        assessmentStatus: assessmentStatus || 'Partial',
        fieldObservations,
        recommendedActions,
        riskLevel,
        weatherConditions,
        estimatedAffected: Number(estimatedAffected) || 0,
        areaAffected: Number(areaAffected) || 0,
        photos: photos.map(p => ({ name: p.name })),
        photoData: photos,
        submittedBy: user.name,
        time: new Date().toLocaleString(),
        draft: !!draft
      };
      arr.unshift(newReport);
      localStorage.setItem('app.fieldReports', JSON.stringify(arr));
      window.dispatchEvent(new Event('fieldReports:updated'));
      return true;
    } catch (e) {
      console.error('Failed to save field report', e);
      alert('Failed to save field report');
      return false;
    }
  };

  // const handleSubmitFieldReport = () => {
  //   const ok = saveFieldReport(false);
  //   if (ok) {
  //     alert('Field report submitted');
  //     // clear form
  //     setRelatedAlertId(''); setAssessmentStatus(''); setFieldObservations(''); setRecommendedActions(''); setRiskLevel(''); setWeatherConditions(''); setEstimatedAffected(''); setAreaAffected(''); setPhotos([]);
  //   }
  // };

  // const handleSaveDraftFieldReport = () => {
  //   const ok = saveFieldReport(true);
  //   if (ok) {
  //     alert('Saved as draft');
  //     setRelatedAlertId(''); setAssessmentStatus(''); setFieldObservations(''); setRecommendedActions(''); setRiskLevel(''); setWeatherConditions(''); setEstimatedAffected(''); setAreaAffected(''); setPhotos([]);
  //   }
  // };

const [dashboardData, setDashboardData] = useState<any>(null);
const [loadingDashboard, setLoadingDashboard] = useState(false);

const [reports, setReports] = useState<any[]>([]);

const assignedReportsCount = dashboardData?.assignedReportsCount ?? 0;
const pendingCount = reports.filter(r => r.status?.toLowerCase() === "pending").length;
const inProgressCount = reports.filter(r =>
  r.status?.toLowerCase() === "in progress" || 
  r.status?.toLowerCase() === "assigned"
).length;
const completedCount = dashboardData?.completedCount ?? 0;
const highPriorityReports = dashboardData?.highPriorityReports ?? [];

useEffect(() => {
  const token = localStorage.getItem("token");
  if (!token) return;

  const loadDashboard = async () => {
    setLoadingDashboard(true);
    try {
      const data = await fetchTechAdminDashboard(token);
      setDashboardData(data);
    } catch (err) {
      console.error("Error loading dashboard:", err);
    } finally {
      setLoadingDashboard(false);
    }
  };

  loadDashboard();
}, []);

const [inboxReports, setInboxReports] = useState<any[]>([]);
const [loadingInbox, setLoadingInbox] = useState(false);

useEffect(() => {
  async function loadInbox() {
    setLoadingInbox(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.warn("No token found");
        return;
      }

      // ✅ Use your helper function from api.ts
      const reports = await fetchAssignedReports(token);

      // ✅ Optional: map to display-friendly structure
      const mapped = reports.map((r: any) => ({
        id: r.id,
        type: r.type,
        status: r.status,
        location: r.location,
        reporter: r.assignedTo || "Citizen",
        reporterPhone: "",
        time: r.reportedAt
          ? new Date(r.reportedAt).toLocaleString()
          : "Just now",
        photos: r.photos || [],
        coordinates: r.coordinates || { lat: 0, lng: 0 },
        estimatedAffected: r.estimatedAffected || 0,
        weatherConditions: r.weatherConditions || "",
        priority: r.urgency || "medium",
        description: r.description || "",
      }));

      setInboxReports(mapped);
    } catch (err) {
      console.error("Failed to load inbox reports:", err);
    } finally {
      setLoadingInbox(false);
    }
  }

  loadInbox();
}, []);
const fetchReports = async () => {
  try {
    const data = await fetchAssignedReports(token!); // use your API
    setReports(data.reports);
  } catch (err) {
    console.error("Failed to reload reports:", err);
  }
};

const token = localStorage.getItem("token");

const handleStartInvestigation = async (reportId: number) => {
  try {
    await startInvestigation(reportId, token);
    alert("Investigation started successfully");
    fetchReports(); // refresh list if you already have this
  } catch (err: any) {
    alert(err.message || "Failed to start investigation");
  }
};

const handleSubmitFieldReport = async () => {
  if (!relatedAlertId) return alert("Please select a related alert");

  const token = localStorage.getItem("token");
  if (!token) return alert("No token found, please login again");

  // Find the report assigned to this alert
const selectedReport = inboxReports.find(r => r.id === Number(relatedAlertId));
if (!selectedReport) return alert("No report found for the selected alert");

  // Map frontend status to backend enum
  let backendStatus: string = "Pending";
  if (assessmentStatus === "Verified") backendStatus = "Verified";
  else if (assessmentStatus === "Partial") backendStatus = "Partial";
  else if (assessmentStatus === "Confirmed") backendStatus = "Resolved"; // map to existing enum
  else backendStatus = "Pending";

  const payload = {
    status: backendStatus,
    notes: fieldObservations,
    recommendedActions,
    riskLevel,
    weatherConditions,
    estimatedImpact: estimatedAffected,
    photos: photos.map(p => p.dataUrl),
    alertId: selectedReport.alert_id || null,
  };

  try {
    const updatedReport = await patchReportStatus(selectedReport.id, token, payload);
    alert("Report submitted successfully!");
    console.log("Updated report:", updatedReport);
    resetForm();
  } catch (err: any) {
    console.error("startInvestigation error:", err);
    alert("Failed to submit report");
  }
};


const handleSaveDraftFieldReport = async () => {
  const token = localStorage.getItem("token");
  if (!token) return alert("No token found");

  const payload = {
    status: "draft",
    notes: fieldObservations,
    recommendedActions,
    riskLevel,
    weatherConditions,
    estimatedImpact: estimatedAffected,
    photos: photos.map(p => p.dataUrl),
    alertId: Number(relatedAlertId),
  };

  try {
    const draftReport = await patchReportStatus(Number(relatedAlertId), token, payload);
    alert("Draft saved successfully!");
    console.log("Draft report:", draftReport);
  } catch (err) {
    console.error(err);
    alert("Failed to save draft");
  }
};

const resetForm = () => {
  setAssessmentStatus("");
  setFieldObservations("");
  setRecommendedActions("");
  setRiskLevel("");
  setWeatherConditions("");
  setEstimatedAffected("");
  setAreaAffected("");
  setPhotos([]);
  setRelatedAlertId("");
};

//const [reports, setReports] = useState<any[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      const data = await fetchAssignedReports(token!);
      setReports(data);
    } catch (err) {
      console.error("Failed to load reports:", err);
    } finally {
      setLoading(false);
    }
  };
  fetchReports();
}, []);

const [settings, setSettings] = useState<TechnicalAdminSettings>({});
interface TechnicalAdminSettings {
  full_name?: string;
  location?: string | { city?: string; zone?: string };
  phone_number?: string;
  emergency_contact?: string;
  notification_settings?: {
    highPriorityAlerts?: boolean;
    dailySummary?: boolean;
    weekendDuty?: boolean;
  };
}

useEffect(() => {
  const loadSettings = async () => {
    try {
      const token = localStorage.getItem("token")!;
      const user = await fetchTechnicalAdminSettings(token);
      setSettings(user);
    } catch (err) {
      console.error(err);
    }
  };
  loadSettings();
}, []);

const handleSaveSettings = async () => {
  try {
    const token = localStorage.getItem("token")!;
    const updated = await updateTechnicalAdminSettings(token, settings);
    setSettings(updated); // refresh view
    toast.success("Settings updated successfully");
  } catch (err) {
    console.error(err);
    toast.error("Failed to update settings");
  }
};


  
  // Load reports submitted by citizens from localStorage (saved by UserInterface)
  const [storedReports, setStoredReports] = useState<any[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('app.reports') || '[]';
      const parsed = JSON.parse(raw);
      const mapped = (parsed || []).map((r: any) => ({
        id: r.id || Date.now(),
        type: r.hazardType || 'Citizen Report',
        severity: r.urgency || 'low',
        location: r.location || '',
        reporter: r.reporter || 'Citizen',
        reporterPhone: r.reporterPhone || '',
        time: r.createdAt ? new Date(r.createdAt).toLocaleString() : 'Just now',
        status: 'pending',
        description: r.description || '',
        assignedTo: r.assignedTo || '',
        coordinates: r.coordinates || { lat: 0, lng: 0 },
        photos: r.photoName ? [r.photoName] : [],
        priority: r.urgency === 'high' ? 'urgent' : r.urgency === 'medium' ? 'high' : 'medium',
        estimatedAffected: r.estimatedAffected || 0,
        weatherConditions: r.weatherConditions || ''
      }));
      setStoredReports(mapped);
    } catch (e) {
      console.warn('Failed to parse stored reports', e);
    }
  }, []);

  // Listen for updates (storage events from other tabs and a custom event for same-tab updates)
  useEffect(() => {
    const reload = () => {
      try {
        const raw = localStorage.getItem('app.reports') || '[]';
        const parsed = JSON.parse(raw);
        const mapped = (parsed || []).map((r: any) => ({
          id: r.id || Date.now(),
          type: r.hazardType || 'Citizen Report',
          severity: r.urgency || 'low',
          location: r.location || '',
          reporter: r.reporter || 'Citizen',
          reporterPhone: r.reporterPhone || '',
          time: r.createdAt ? new Date(r.createdAt).toLocaleString() : 'Just now',
          status: 'pending',
          description: r.description || '',
          assignedTo: r.assignedTo || '',
          coordinates: r.coordinates || { lat: 0, lng: 0 },
          photos: r.photoName ? [r.photoName] : [],
          priority: r.urgency === 'high' ? 'urgent' : r.urgency === 'medium' ? 'high' : 'medium',
          estimatedAffected: r.estimatedAffected || 0,
          weatherConditions: r.weatherConditions || ''
        }));
        setStoredReports(mapped);
      } catch (e) {
        console.warn('Failed to parse stored reports', e);
      }
    };

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === 'app.reports') reload();
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener('reports:updated', reload);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('reports:updated', reload);
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Verified': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-yellow-600 rounded-lg flex items-center justify-center mr-3">
                <AlertTriangle className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Negarit</h1>
                <span className="text-xs text-gray-500">Tech Admin - {user.name}</span>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onLogout}
              className="text-gray-600 hover:text-gray-900"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Navigation */}
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="home" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="inbox" className="flex items-center gap-2">
              <Inbox className="w-4 h-4" />
              <span className="hidden sm:inline">Alert Inbox</span>
            </TabsTrigger>
            <TabsTrigger value="report" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Submit Report</span>
            </TabsTrigger>
            <TabsTrigger value="status" className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Track Status</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="home">
              {loadingDashboard ? (
    <div className="flex items-center justify-center min-h-64">
      <p className="text-gray-500">Loading dashboard...</p>
    </div>
  ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Assigned to Me</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-yellow-600">{assignedReportsCount}</div>
                    <p className="text-sm text-gray-600">Active assignments</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Pending</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-red-600">
                      {pendingCount}
                    </div>
                    <p className="text-sm text-gray-600">Need verification</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">In Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-blue-600">
                      {inProgressCount}
                    </div>
                    <p className="text-sm text-gray-600">Under investigation</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Completed</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600">
                      {completedCount}
                    </div>
                    <p className="text-sm text-gray-600">This week</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Priority Assignments</CardTitle>
                  <CardDescription>High priority reports requiring immediate attention</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {highPriorityReports.map((report: any) => (
                      <div key={report.id} className="border rounded-lg p-4 bg-red-50 border-red-200">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-medium text-red-900">{report.type}</h3>
                          <div className="flex gap-2">
                            <Badge className={getSeverityColor(report.urgency)}>
                              {report.urgency?.toUpperCase() || 'N/A'}
                            </Badge>
                            <Badge className={getStatusColor(report.status)}>
                              {report.status.replace('-', ' ').toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{report.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-xs text-gray-500">
                            <MapPin className="w-3 h-3 mr-1" />
                            {report.city || 'Unknown'}/{report.region || 'Unknown'}
                            <Clock className="w-3 h-3 ml-4 mr-1" />
                            {report.createdAt ? new Date(report.createdAt).toLocaleString() : 'N/A'}
                            <Clock className="w-3 h-3 ml-4 mr-1" />
                            {new Date(report.createdAt).toLocaleString()}
                          </div>
                            <Button
                              size="sm"
                              className="bg-red-600 hover:bg-red-700"
                              onClick={() => { setSelectedReport(report.id); setActiveTab('inbox'); }}
                            >
                              <AlertCircle className="w-4 h-4 mr-1" />
                              Investigate
                            </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
           )}
          </TabsContent>

          {/* Alert Inbox Tab */}
          <TabsContent value="inbox">
            <Card>
              <CardHeader>
                <CardTitle>Alert Inbox</CardTitle>
                <CardDescription>Citizen-submitted hazard reports assigned to you</CardDescription>
              </CardHeader>
              <CardContent>
                      {loadingInbox ? (
        <p className="text-gray-500">Loading reports...</p>
      ) : inboxReports.length === 0 ? (
        <p className="text-gray-500">No assigned reports.</p>
      ) : (

                <div className="space-y-4">
                  {inboxReports.map((report) => (
                    <div 
                      key={report.id} 
                      className="border rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => setSelectedReport(selectedReport === report.id ? null : report.id)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium">{report.type}</h3>
                        <div className="flex gap-2">
                          <Badge className={getSeverityColor(report.priority)}>
                            {report.priority.toUpperCase()}
                          </Badge>
                          <Badge className={getStatusColor(report.status)}>
                            {report.status.replace('-', ' ').toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{report.description}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center">
                          <User className="w-3 h-3 mr-1" />
                          {report.reporter}
                          <MapPin className="w-3 h-3 ml-4 mr-1" />
                          {report.location}
                          <Clock className="w-3 h-3 ml-4 mr-1" />
                          {report.time}
                        </div>
                      </div>
                      
                      {selectedReport === report.id && (
                        <div className="mt-4 pt-4 border-t">
                          {/* Report Details */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-sm">
                                <Phone className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">Reporter:</span>
                                <span>{report.reporterPhone}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <MapPin className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">Coordinates:</span>
                                <span>{report.coordinates.lat}, {report.coordinates.lng}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <AlertTriangle className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">Affected:</span>
                                <span>{report.estimatedAffected} people</span>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-sm">
                                <Clock className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">Weather:</span>
                                <span>{report.weatherConditions}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <Camera className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">Photos:</span>
                                <span>{report.photos.length} attached</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <Flag className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">Priority:</span>
                                <Badge className={report.priority === 'urgent' ? 'bg-red-100 text-red-800' : 
                                                  report.priority === 'high' ? 'bg-orange-100 text-orange-800' : 
                                                  'bg-yellow-100 text-yellow-800'}>
                                  {report.priority}
                                </Badge>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
                            <Button size="sm" variant="outline" className="hover:bg-green-50">
                              <Phone className="w-4 h-4 mr-1" />
                              Call Reporter
                            </Button>
                            <Button size="sm" variant="outline" className="hover:bg-blue-50">
                              <Navigation className="w-4 h-4 mr-1" />
                              Navigate 
                            </Button>
                            <Button
  size="sm"
  className="bg-blue-600 hover:bg-blue-700"
  onClick={() => handleStartInvestigation(report.id)}
>
  <Eye className="w-4 h-4 mr-1" />
  Start Investigation
</Button>

                            <Button size="sm" variant="outline" className="hover:bg-purple-50">
                              <MessageSquare className="w-4 h-4 mr-1" />
                              Request Info
                            </Button>
                          </div>

                          {/* Delete action: only show for reports that came from citizens (storedReports) */}
                          {storedReports.some((s) => s.id === report.id) && (
                            <div className="flex gap-2 mb-4">
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600 border-red-200"
                                onClick={() => {
                                  const idToDelete = report.id;
                                  if (!confirm('Delete this report? This cannot be undone.')) return;
                                  try {
                                    const raw = localStorage.getItem('app.reports') || '[]';
                                    const parsed = JSON.parse(raw) || [];
                                    const filtered = parsed.filter((r: any) => r.id !== idToDelete);
                                    localStorage.setItem('app.reports', JSON.stringify(filtered));
                                    // notify other listeners
                                    window.dispatchEvent(new Event('reports:updated'));
                                    setSelectedReport(null);
                                    // also update local state optimistically
                                    setStoredReports((prev) => prev.filter(p => p.id !== idToDelete));
                                  } catch (e) {
                                    console.error('Failed to delete report', e);
                                    alert('Failed to delete report');
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Delete
                              </Button>
                            </div>
                          )}

                          {/* Photo Gallery */}
                          {report.photos.length > 0 && (
                            <div className="mb-4">
                              <h4 className="font-medium mb-2">Attached Photos</h4>
                              <div className="grid grid-cols-3 gap-2">
                                {report.photos.map((photo, index) => (
                                  <div key={index} className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                                    <div className="text-center">
                                      <Camera className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                                      <p className="text-xs text-gray-500">{photo}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

{/* Submit Report Tab */}
<TabsContent value="report">
  <Card>
    <CardHeader>
      <CardTitle>Submit Field Report</CardTitle>
      <CardDescription>Submit your field verification and assessment</CardDescription>
    </CardHeader>
    <CardContent>
      <div className="space-y-4">
        {/* Related Alert */}
        <div>
          <label className="block text-sm font-medium mb-2">Related Alert ID</label>
          
          {loadingInbox ? (
            <p className="text-gray-500">Loading alerts...</p>
          ) : inboxReports.length === 0 ? (
            <p className="text-gray-500">No assigned alerts available.</p>
          ) : (
            <select
              className="w-full p-2 border rounded-md"
              value={relatedAlertId}
              onChange={(e) => setRelatedAlertId(e.target.value)}
            >
              <option value="">Select related alert</option>
              {inboxReports.map((r) => (
                <option key={r.id} value={r.id}>
                  Alert #{r.id} - {r.type} - {r.location}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Assessment Status */}
        <div>
          <label className="block text-sm font-medium mb-2">Assessment Status</label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              className={`p-3 rounded border ${
                assessmentStatus === "Verified" ? "border-green-600 bg-green-50" : "border-gray-200"
              }`}
              onClick={() => setAssessmentStatus("Verified")}
            >
              Verified Safe
            </button>
            <button
              type="button"
              className={`p-3 rounded border ${
                assessmentStatus === "Partial" ? "border-yellow-600 bg-yellow-50" : "border-gray-200"
              }`}
              onClick={() => setAssessmentStatus("Partial")}
            >
              Partially Verified
            </button>
            <button
              type="button"
              className={`p-3 rounded border ${
                assessmentStatus === "Confirmed" ? "border-red-600 bg-red-50" : "border-gray-200"
              }`}
              onClick={() => setAssessmentStatus("Confirmed")}
            >
              Confirmed Hazard
            </button>
          </div>
        </div>

        {/* Field Observations */}
        <div>
          <label className="block text-sm font-medium mb-2">Field Observations</label>
          <Textarea
            value={fieldObservations}
            onChange={(e) => setFieldObservations(e.target.value)}
            placeholder="Describe your field observations and assessment..."
            rows={4}
          />
        </div>

        {/* Recommended Actions */}
        <div>
          <label className="block text-sm font-medium mb-2">Recommended Actions</label>
          <Textarea
            value={recommendedActions}
            onChange={(e) => setRecommendedActions(e.target.value)}
            placeholder="Suggested immediate actions or mitigation steps"
            rows={3}
          />
        </div>

        {/* Risk Level */}
        <div>
          <label className="block text-sm font-medium mb-2">Risk Level Assessment</label>
          <select
            className="w-full p-2 border rounded-md"
            value={riskLevel}
            onChange={(e) => setRiskLevel(e.target.value)}
          >
            <option value="">Select risk level</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {/* Field Photos */}
        <div>
          <label className="block text-sm font-medium mb-2">Field Photos</label>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 border-dashed border rounded-lg text-center cursor-pointer" onClick={handleChoosePhoto}>
              <div className="text-2xl">📷</div>
              <div className="text-sm">Add Photo</div>
            </div>
            <div className="p-6 border-dashed border rounded-lg text-center cursor-pointer" onClick={handleChooseFile}>
              <div className="text-2xl">⬆️</div>
              <div className="text-sm">Upload File</div>
            </div>
          </div>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handlePhotoChange}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={handleFileUploadChange}
          />

          {photos.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-3">
              {photos.map((p, idx) => (
                <div key={idx} className="border rounded overflow-hidden">
                  <img src={p.dataUrl} alt={p.name} className="w-full h-28 object-cover" />
                  <div className="p-2 text-xs text-gray-600">{p.name}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weather Conditions */}
        <div>
          <label className="block text-sm font-medium mb-2">Weather Conditions</label>
          <Input placeholder="Current weather at site" value={weatherConditions} onChange={(e) => setWeatherConditions(e.target.value)} />
        </div>

        {/* Estimated Impact & Area */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Estimated Impact</label>
            <Input placeholder="People affected" value={estimatedAffected} onChange={(e) => setEstimatedAffected(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Area Affected (sq km)</label>
            <Input placeholder="Area affected (sq km)" value={areaAffected} onChange={(e) => setAreaAffected(e.target.value)} />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-4 mt-4">
          <Button className="flex-1 bg-yellow-700 hover:bg-yellow-800" onClick={handleSubmitFieldReport}>
            Submit Report
          </Button>
          <Button className="flex-1" onClick={handleSaveDraftFieldReport}>
            Save as Draft
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>
</TabsContent>


          {/* Track Status Tab */}
<TabsContent value="status">
  <Card>
    <CardHeader>
      <CardTitle>Status Tracking</CardTitle>
      <CardDescription>Track the status of all your assignments and reports</CardDescription>
    </CardHeader>
    <CardContent>
      {loading ? (
        <div className="text-center text-gray-500 py-6">Loading reports...</div>
      ) : reports.length === 0 ? (
        <div className="text-center text-gray-500 py-6">No reports assigned yet.</div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium">
                  Alert #{report.id} - {report.type}
                </h3>
                <Badge className={getStatusColor(report.status)}>
                  {report.status.replace("-", " ").toUpperCase()}
                </Badge>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Location:</span>
                  <span>{report.city || "Unknown"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Assigned To:</span>
                  <span>{report.assignedTo || "You"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Reported:</span>
                  <span>{new Date(report.createdAt).toLocaleString()}</span>
                </div>
              </div>

              <div className="mt-4 bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium mb-3">Investigation Timeline</h4>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Report Submitted</p>
                      <p className="text-xs text-gray-600">{new Date(report.createdAt).toLocaleString()}</p>
                      <p className="text-xs text-gray-500">Citizen reported hazard via app</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Assigned to Field Team</p>
                      <p className="text-xs text-gray-600">Recently</p>
                      <p className="text-xs text-gray-500">Assigned to {report.assignedTo || "Field Admin"}</p>
                    </div>
                  </div>

                  {report.status !== "Pending" && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Eye className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">Investigation Started</p>
                        <p className="text-xs text-gray-600">In progress</p>
                        <p className="text-xs text-gray-500">Field team en route to location</p>
                      </div>
                    </div>
                  )}

                  {report.status === "Resolved" && (
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">Verification Complete</p>
                        <p className="text-xs text-gray-600">Completed</p>
                        <p className="text-xs text-gray-500">Hazard confirmed and resolved</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </CardContent>
  </Card>
</TabsContent>

{/* Settings Tab */}
<TabsContent value="settings">
  <Card>
    <CardHeader>
      <CardTitle>Technical Admin Settings</CardTitle>
      <CardDescription>Manage your admin profile and preferences</CardDescription>
    </CardHeader>

    <CardContent className="space-y-6">
      {/* Admin Name */}
      <div>
        <label className="block text-sm font-medium mb-2">Admin Name</label>
        <Input
          placeholder="Enter your name"
          value={settings.full_name || ""}
          onChange={(e) =>
            setSettings({ ...settings, full_name: e.target.value })
          }
        />
      </div>

      {/* Coverage Area */}
      <div>
        <label className="block text-sm font-medium mb-2">Coverage Area</label>
        <Input
          placeholder="Addis Ababa, Zone 3"
          value={
            typeof settings.location === "string"
              ? settings.location
              : settings.location?.city
              ? `${settings.location.city}, Zone ${settings.location.zone}`
              : ""
          }
          onChange={(e) => setSettings({ ...settings, location: e.target.value })}
        />
      </div>

      {/* Contact Number */}
      <div>
        <label className="block text-sm font-medium mb-2">Contact Number</label>
        <Input
          placeholder="+251 9xx xxx xxx"
          value={settings.phone_number || ""}
          onChange={(e) =>
            setSettings({ ...settings, phone_number: e.target.value })
          }
        />
      </div>

      {/* Emergency Contact */}
      <div>
        <label className="block text-sm font-medium mb-2">Emergency Contact</label>
        <Input
          placeholder="Supervisor contact number"
          value={settings.emergency_contact || ""}
          onChange={(e) =>
            setSettings({ ...settings, emergency_contact: e.target.value })
          }
        />
      </div>

      {/* Notification Preferences */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Notification Preferences
        </label>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              className="mr-2"
              checked={
                settings.notification_settings?.highPriorityAlerts || false
              }
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notification_settings: {
                    ...settings.notification_settings,
                    highPriorityAlerts: e.target.checked,
                  },
                })
              }
            />
            Immediate alerts for high-priority reports
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              className="mr-2"
              checked={settings.notification_settings?.dailySummary || false}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notification_settings: {
                    ...settings.notification_settings,
                    dailySummary: e.target.checked,
                  },
                })
              }
            />
            Daily summary reports
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              className="mr-2"
              checked={settings.notification_settings?.weekendDuty || false}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notification_settings: {
                    ...settings.notification_settings,
                    weekendDuty: e.target.checked,
                  },
                })
              }
            />
            Weekend duty notifications
          </label>
        </div>
      </div>

      {/* Save Button */}
      <Button className="w-full" onClick={handleSaveSettings}>
        Save Settings
      </Button>
    </CardContent>
  </Card>
</TabsContent>

        </Tabs>
      </div>
    </div>
  );
}