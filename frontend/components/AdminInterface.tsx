import React, { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { 
  Home, 
  Users, 
  FileText, 
  Send, 
  BookOpen, 
  Settings, 
  LogOut,
  MapPin,
  Clock,
  AlertTriangle,
  TrendingUp,
  Shield,
  Edit,
  UserPlus,
  Upload,
  MessageSquare,
  Phone,
  UserCheck,
  UserX,
  Eye,
  CheckCircle,
  XCircle,
  UserCog,
  Lock,
  Unlock,
  Trash2
} from 'lucide-react';
import { MapComponent } from './MapComponent';
import * as api from '../lib/api';


interface AdminInterfaceProps {
  user: import('../App').User;
  onLogout: () => void;
}

export function AdminInterface({ user, onLogout }: AdminInterfaceProps) {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [recentReports, setRecentReports] = useState<any[]>([]);
  const [loadingRecentReports, setLoadingRecentReports] = useState(true);

  const [incidents, setIncidents] = useState<any[]>([]);
  const [hasToken, setHasToken] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard'); // 👈 moved up
  const [selectedUser, setSelectedUser] = useState<number | null>(null); // 👈 moved up
  const [pendingUsers, setPendingUsers] = useState<any[]>([]); // 👈 moved up
  const [uploadedContent, setUploadedContent] = useState<any[]>([]);

  // At top of AdminInterface
const [users, setUsers] = useState<any[]>([]);
//const [selectedUser, setSelectedUser] = useState<number | null>(null);
const [search, setSearch] = useState('');
const [roleFilter, setRoleFilter] = useState('');
const [statusFilter, setStatusFilter] = useState('');
const [loadingUsers, setLoadingUsers] = useState(false);

const [showAddTechModal, setShowAddTechModal] = useState(false);
const [selectedCitizen, setSelectedCitizen] = useState<number | null>(null);

const [reports, setReports] = useState<any[]>([]);
const [loadingReports, setLoadingReports] = useState(false);

const [alertType, setAlertType] = useState('');
const [targetAreas, setTargetAreas] = useState('');
const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | ''>('');
const [alertMessage, setAlertMessage] = useState('');
const [deliveryMethods, setDeliveryMethods] = useState({
  sms: true,
  voice: true,
  app: true,
});
const [sendingAlert, setSendingAlert] = useState(false);

const [platformName, setPlatformName] = useState('Negarit Disaster Management Platform');
const [emergencyContact, setEmergencyContact] = useState('');
const [defaultLanguage, setDefaultLanguage] = useState('en');
const [systemNotifications, setSystemNotifications] = useState({
  dailySummary: true,
  highPriorityAlerts: true,
  weeklyAnalytics: false,
});
const [autoAlertThresholds, setAutoAlertThresholds] = useState({
  high: 85,
  medium: 60,
});
const [savingSettings, setSavingSettings] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchDashboard = async () => {
    if (!token) {
        setHasToken(false);
        setLoading(false);
      return;
    }

    setHasToken(true);
      try {
        setLoading(true);
        const data = await api.fetchMainAdminDashboard(token);
        setOverview(data.overview);
        setRecentReports(data.recentReports);
        setIncidents([]); // keep map mock
      } catch (err: any) {
        console.error(err);
        alert(err.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [token]);


// Fetch users
useEffect(() => {
  if (!token) return;

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const users = await api.fetchAllUsers(token, {
        role: roleFilter,
        status: statusFilter,
        search,
      });

      // Normalize users
      const normalized = users.map(u => ({
        ...u,
        permissions: u.permissions || [], // <== ensures it's always an array
        location: typeof u.location === 'string' ? u.location : u.location?.city || 'N/A',
        joinDate: u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A',
        lastActive: u.last_active ? new Date(u.last_active).toLocaleString() : 'N/A',
      }));

      setUsers(normalized);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to fetch users');
    } finally {
      setLoadingUsers(false);
    }
  };

  loadUsers();
}, [token, roleFilter, statusFilter, search]);

const handleOpenAddTech = () => {
  setShowAddTechModal(true);
};

// Handler when clicking a citizen in the list
const handleSelectCitizen = (userId: number, userName: string) => {
  if (confirm(`Are you sure you want to promote ${userName} to Technical Admin?`)) {
    promoteCitizen(userId);
  }
};

// Promote citizen
const promoteCitizen = async (userId: number) => {
  try {
    await api.promoteToTechAdmin(token!, userId);
    alert('User promoted to Technical Admin');
    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, role: 'technical_admin' } : u))
    );
  } catch (err: any) {
    alert(err.message || 'Failed to promote user');
  }
};

useEffect(() => {
  if (!token) return;

  const loadReports = async () => {
    try {
      setLoadingReports(true);
      const data = await api.fetchAllReports(token);
      setReports(data);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to fetch reports');
    } finally {
      setLoadingReports(false);
    }
  };

  loadReports();
}, [token]);

function getToken(): string | null {
  return localStorage.getItem('token'); // or your storage location
}

useEffect(() => {
  async function loadRecentReports() {
    try {
      const token = getToken(); // now it exists
      if (!token) return;
      const reports = await api.fetchAllReports(token);
      setRecentReports(reports);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRecentReports(false);
    }
  }
  loadRecentReports();
}, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Field reports submitted by admins (field assessments)
  const [fieldReports, setFieldReports] = useState<any[]>([]);

  // Form state for Submit Field Report
  const [photos, setPhotos] = useState<Array<{name:string; dataUrl:string}>>([]);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  // Learning content upload state
  const uploadContentInputRef = useRef<HTMLInputElement | null>(null);
  const uploadSectionRef = useRef<HTMLDivElement | null>(null);
  const [uploadTitle, setUploadTitle] = useState<string>('');
  const [uploadLanguage, setUploadLanguage] = useState<string>('English');
  const [uploadType, setUploadType] = useState<string>('Document');
  const [uploadDescription, setUploadDescription] = useState<string>('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string | null>(null);
  // const [uploadedContent, setUploadedContent] = useState<any[]>([]);
  const [editingContentId, setEditingContentId] = useState<number | null>(null);

  // Filters for learning list
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterLanguage, setFilterLanguage] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem('app.fieldReports') || '[]';
        const parsed = JSON.parse(raw || '[]');
        setFieldReports(parsed || []);
      } catch (e) {
        console.warn('Failed to load field reports', e);
      }
    };

    load();
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === 'app.fieldReports') load();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('fieldReports:updated', load);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('fieldReports:updated', load);
    };
  }, []);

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

  // Learning upload helpers
  const handleUploadContentButton = () => {
    setActiveTab('content');
    setTimeout(() => {
      uploadSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      uploadContentInputRef.current?.focus();
    }, 0);
  };

  const handleUploadContentChange: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    setUploadFile(f);
    try {
      const preview = await fileToDataUrl(f);
      setUploadPreviewUrl(preview);
    } catch {
      setUploadPreviewUrl(null);
    }
  };

  const persistUploads = (items: any[]) => {
    setUploadedContent(items);
    localStorage.setItem('app.learningContent', JSON.stringify(items));
    try { window.dispatchEvent(new Event('learningContent:updated')); } catch {}
  };

  const validateUploadForm = () => {
    if (!uploadTitle.trim()) { alert('Please enter a content title'); return false; }
    if (!uploadFile) { alert('Please choose a file to upload'); return false; }
    return true;
  };

  const buildContentItem = (status: 'draft' | 'published') => {
    const extType = uploadFile ? (uploadFile.type.startsWith('video') ? 'video' : uploadFile.type.startsWith('image') ? 'image' : 'document') : uploadType.toLowerCase();
    return {
      id: Date.now(),
      title: uploadTitle || (uploadFile ? uploadFile.name : 'Untitled'),
      language: uploadLanguage,
      status,
      views: 0,
      type: extType,
      duration: '—',
      category: 'preparedness',
      rating: 0,
      lastUpdated: new Date().toLocaleDateString(),
      tags: [],
      previewUrl: uploadPreviewUrl || null,
      fileName: uploadFile ? uploadFile.name : null,
      description: uploadDescription,
    };
  };

  const resetUploadForm = () => {
    setUploadTitle('');
    setUploadLanguage('English');
    setUploadType('Document');
    setUploadDescription('');
    setUploadFile(null);
    setUploadPreviewUrl(null);
  };

const handleUpload = async (status: 'draft' | 'published') => {
  if (!validateUploadForm()) return;

  const formData = new FormData();
  formData.append('title', uploadTitle);
  formData.append('language', uploadLanguage);
  formData.append('type', uploadType);
  formData.append('description', uploadDescription);
  formData.append('status', status);
  if (uploadFile) formData.append('file', uploadFile);

  try {
    if (editingContentId) {
      await api.updateLearningContent(token!, String(editingContentId), formData);
      alert('Updated successfully!');
      setEditingContentId(null);
    } else {
      await api.uploadLearningContent(token!, formData);
      alert(status === 'published' ? 'Published successfully!' : 'Saved as draft');
    }

    // Reload from backend
    const updated = await api.getLearningContent(token!);
    setUploadedContent(updated.guides || []);
    localStorage.setItem('app.learningContent', JSON.stringify(updated));
    resetUploadForm();
  } catch (err: any) {
    console.error(err);
    alert(err.message || 'Failed to upload content');
  }
};

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'suspended': return 'bg-red-100 text-red-800 border-red-200';
      case 'inactive': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'tech-admin': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'citizen': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'admin': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };


const handleRoleChange = async (userId: number, newRole: string) => {
  try {
    if (newRole === 'approve') {
      await api.promoteToTechAdmin(token!, userId);
      alert('User promoted to Technical Admin');
      setUsers(prev =>
        prev.map(u => u.id === userId ? { ...u, role: 'technical_admin' } : u)
      );
    } else if (newRole === 'reject') {
      await api.toggleUserStatus(token!, userId);
      alert('User rejected');
      setUsers(prev =>
        prev.map(u => u.id === userId ? { ...u, status: 'suspended' } : u)
      );
    }
  } catch (err: any) {
    alert(err.message || 'Failed to update user');
  }
};


const handleUserStatusChange = async (userId: number, newStatus: string) => {
  try {
    await api.toggleUserStatus(token!, userId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: newStatus === 'active' ? 'active' : 'suspended' }
          : u
      )
    );
  } catch (err: any) {
    alert(err.message || 'Failed to change user status');
  }
};

  // Content actions (placeholders for backend integration)
  const handlePreview = (contentId: number) => {
    alert('Preview content ' + contentId)
  }

  const handleEdit = (contentId: number) => {
    alert('Open editor for content ' + contentId)
  }

  const handleUpdate = (contentId: number) => {
    alert('Update content ' + contentId)
  }

  const handlePublish = (contentId: number) => {
    alert('Publish content ' + contentId)
  }

  const handleDelete = (contentId: number) => {
    if (confirm('Delete content?')) {
      alert('Deleted ' + contentId)
    }
  }

  const handleSendAlert = async () => {
  if (!alertType || !targetAreas || !severity || !alertMessage) {
    alert('Please fill in all required fields.');
    return;
  }

  try {
    setSendingAlert(true);

    await api.sendManualAlert(token!, {
      type: alertType,
      severity,
      message: alertMessage,
      targets: targetAreas.split(',').map(t => t.trim()), // <-- convert string to array
      deliveryMethods,
    });

    alert('Alert sent successfully!');
    // Reset form
    setAlertType('');
    setTargetAreas('');
    setSeverity('');
    setAlertMessage('');
    setDeliveryMethods({ sms: true, voice: true, app: true });
  } catch (err: any) {
    console.error(err);
    alert(err.message || 'Failed to send alert');
  } finally {
    setSendingAlert(false);
  }
};

useEffect(() => {
  const loadContent = async () => {
    try {
      const data = await api.getLearningContent(token!);
      setUploadedContent(data.guides || []);
      localStorage.setItem('app.learningContent', JSON.stringify(data.guides || []));
    } catch (err) {
      console.error('Failed to load content', err);
    }
  };
  loadContent();
}, [token]);

const handleSaveSettings = async () => {
  if (!token) return alert('Not authorized');

  try {
    setSavingSettings(true);

    const updatedUser = await api.updateMainAdminSettings(token, {
      platform_name: platformName,
      emergency_contact_number: emergencyContact,
      default_language: defaultLanguage,
      system_notifications: systemNotifications,
      auto_alert_thresholds: autoAlertThresholds,
    });

    alert('Settings updated successfully!');
    console.log('Updated settings:', updatedUser);
  } catch (err: any) {
    console.error(err);
    alert(err.message || 'Failed to save settings');
  } finally {
    setSavingSettings(false);
  }
};

const [settings, setSettings] = useState({
  platform_name: '',
  emergency_contact_number: '',
  default_language: 'en',
  system_notifications: {
    dailySummary: true,
    highPriorityAlerts: true,
    weeklyAnalytics: false,
  },
  auto_alert_thresholds: { high: 85, medium: 60 },
});

useEffect(() => {
  const loadSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const data = await api.fetchMainAdminSettings(token);
      setSettings({
        platform_name: data.platform_name || '',
        emergency_contact_number: data.emergency_contact_number || '',
        default_language: data.default_language || 'en',
        system_notifications: {
          dailySummary: data.system_notifications?.dailySummary ?? true,
          highPriorityAlerts: data.system_notifications?.highPriorityAlerts ?? true,
          weeklyAnalytics: data.system_notifications?.weeklyAnalytics ?? false,
        },
        auto_alert_thresholds: {
          high: data.auto_alert_thresholds?.high ?? 85,
          medium: data.auto_alert_thresholds?.medium ?? 60,
        },
      });
    } catch (err) {
      console.error('Failed to load main admin settings', err);
    }
  };

  loadSettings();
}, []);


  // 🔹 Conditional rendering happens only AFTER all hooks
  if (!hasToken) return <div>Please login to access the dashboard</div>;
  if (loading || !overview) return <div>Loading dashboard...</div>;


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
                <span className="text-xs text-gray-500">Main Admin - {user.name}</span>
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
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Users</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Reports</span>
            </TabsTrigger>
            <TabsTrigger value="alerts" className="flex items-center gap-2">
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Alerts</span>
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Learning</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{overview.total_users.toLocaleString()}</div>
            <div className="flex items-center text-sm text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              +5.2% this month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Active Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{overview.active_alerts}</div>
            <p className="text-sm text-gray-600">Across all regions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Tech Admins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{overview.tech_admins}</div>
            <p className="text-sm text-gray-600">Field operatives</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Today's Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{overview.todays_reports}</div>
            <p className="text-sm text-gray-600">Citizen submissions</p>
          </CardContent>
        </Card>
      </div>

      {/* Risk Zone Map */}
      <MapComponent 
        incidents={incidents}
        zoneRestriction={user.role !== 'super_admin' ? (user as any).zone || 'Bole' : undefined}
        onAlertClick={(alert) => console.log('Alert clicked:', alert)}
        onZoneClick={(zone) => console.log('Zone clicked:', zone)}
      />

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
            <CardDescription>Latest citizen and tech admin reports</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentReports.slice(0, 3).map((report) => (
                <div key={report.id} className="border rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium">{report.type}</h4>
                    <Badge className={getSeverityColor(report.urgency || 'low')}>
                      {(report.urgency || 'Low').toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">{report.city}, {report.region}</p>
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(report.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* AI Predictions (kept as-is) */}
        <Card>
          <CardHeader>
            <CardTitle>AI Predictions</CardTitle>
            <CardDescription>Machine learning risk assessments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {overview.aiPredictions.map((pred: any, idx: number) => (
                <div key={idx} className={`border rounded-lg p-3 ${pred.probability ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'}`}>
                  <div className="flex items-center mb-2">
                    <AlertTriangle className={`w-4 h-4 mr-2 ${pred.probability ? 'text-yellow-600' : 'text-red-600'}`} />
                    <h4 className="font-medium">{pred.type}</h4>
                  </div>
                  <p className="text-sm text-gray-600">{pred.message}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
          </TabsContent>

          {/* User Management Tab */}
          <TabsContent value="users">
                        <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>User Management</CardTitle>
                      <CardDescription>Manage user roles, and account status</CardDescription>
                    </div>
<Button onClick={handleOpenAddTech}>
  <UserPlus className="w-4 h-4 mr-2" />
  Add Tech Admin
</Button>

{showAddTechModal && (
  <div className="absolute bg-white border p-4 rounded shadow-lg z-50">
    <h3 className="font-medium mb-2">Select a citizen to promote</h3>
    <ul className="space-y-1 max-h-60 overflow-y-auto">
      {users.filter(u => u.role === 'citizen').map(citizen => (
        <li key={citizen.id}>
          <button
            className="w-full text-left p-2 hover:bg-gray-100 rounded"
            onClick={() => handleSelectCitizen(citizen.id, citizen.full_name)}
          >
            {citizen.full_name} ({citizen.email})
          </button>
        </li>
      ))}
    </ul>
    <Button className="mt-2 w-full" onClick={() => setShowAddTechModal(false)}>
      Cancel
    </Button>
  </div>
)}

                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-4 flex gap-4">
                    <Input placeholder="Search users..." className="max-w-sm" />
                    <select className="p-2 border rounded-md">
                      <option value="">All Roles</option>
                      <option value="citizen">Citizens</option>
                      <option value="tech-admin">Tech Admins</option>
                    </select>
                    <select className="p-2 border rounded-md">
                      <option value="">All Status</option>
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>

<div className="space-y-4">
  {loadingUsers ? (
    <div>Loading users...</div>
  ) : users.length === 0 ? (
    <div className="text-gray-500 text-sm">No users found</div>
  ) : (
    <>
      {users.map((user) => (
        <div key={user.id} className="border rounded-lg p-4">
          <div className="flex justify-between items-start mb-3">
            <div>
<h3 className="font-medium">{user.full_name}</h3>
<p className="text-sm text-gray-600">{user.phone_number}</p>
<p className="text-sm text-gray-600">{typeof user.location === 'string' ? user.location : user.location?.city}</p>

              <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                <span>Joined: {user.joinDate}</span>
                <span>Last active: {user.lastActive}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getRoleColor(user.role)}>
                {user.role.replace('-', ' ')}
              </Badge>
              <Badge className={getStatusColor(user.status)}>
                {user.status}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {user.status === 'active' ? (
              <Button
                size="sm"
                variant="outline"
                className="text-red-600 border-red-200"
                onClick={() => handleUserStatusChange(user.id, 'suspended')}
              >
                <Lock className="w-4 h-4 mr-1" />
                Suspend
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="text-green-600 border-green-200"
                onClick={() => handleUserStatusChange(user.id, 'active')}
              >
                <Unlock className="w-4 h-4 mr-1" />
                Reactivate
              </Button>
            )}

            <Button size="sm" variant="outline">
              <Eye className="w-4 h-4 mr-1" />
              View History
            </Button>
          </div>

          {selectedUser === user.id && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border-t">
              <h4 className="font-medium mb-3">Permission Management</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  'receive_alerts',
                  'submit_reports',
                  'access_learning',
                  'verify_reports',
                  'field_assessment',
                  'manage_users',
                ].map((permission) => (
                  <label key={permission} className="flex items-center text-sm">
                    <input
                      type="checkbox"
                      className="mr-2"
                      defaultChecked={user.permissions.includes(permission)}
                    />
                    {permission.replace('_', ' ')}
                  </label>
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm">Save Changes</Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedUser(null)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      ))}
    </>
  )}
</div>
</CardContent>
</Card>
</div>
          </TabsContent>

          {/* Reports Tab */}
<TabsContent value="reports">
  <Card>
    <CardHeader>
      <CardTitle>All Reports</CardTitle>
      <CardDescription>View and manage all hazard reports</CardDescription>
    </CardHeader>
    <CardContent>
      {loadingReports ? (
        <div>Loading reports...</div>
      ) : reports.length === 0 ? (
        <div className="text-gray-500 text-sm">No reports found</div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-medium">Report #{report.id} - {report.type}</h3>
                  <p className="text-sm text-gray-600">{report.location}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className={getSeverityColor(report.severity)}>
                    {report.severity.toUpperCase()}
                  </Badge>
                  <Badge className={getStatusColor(report.status)}>
                    {report.status.toUpperCase()}
                  </Badge>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Reporter:</span>
                  <div>{report.reporter}</div>
                </div>
                <div>
                  <span className="text-gray-500">Verified By:</span>
                  <div>{report.verifiedBy || 'Pending'}</div>
                </div>
                <div>
                  <span className="text-gray-500">Time:</span>
                  <div>{report.time}</div>
                </div>
                <div>
                  <span className="text-gray-500">Status:</span>
                  <div>{report.status}</div>
                </div>
              </div>
              
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline">
                  View Details
                </Button>
                {report.status === 'verified' && (
                  <Button size="sm" className="bg-red-600 hover:bg-red-700">
                    Send Alert
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </CardContent>
  </Card>
</TabsContent>


          {/* Manual Alerts Tab */}
          <TabsContent value="alerts">
            <Card>
              <CardHeader>
                <CardTitle>Send Manual Alerts</CardTitle>
                <CardDescription>Trigger SMS and voice alerts to citizens</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Alert Type</label>
<select
  className="w-full p-2 border rounded-md"
  value={alertType}
  onChange={(e) => setAlertType(e.target.value)}
>
  <option value="">Select alert type</option>
  <option value="flood">Flood Warning</option>
  <option value="earthquake">Earthquake Alert</option>
  <option value="landslide">Landslide Warning</option>
  <option value="drought">Drought Alert</option>
  <option value="general">General Emergency</option>
</select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Target Areas</label>
 <Input
  placeholder="Enter regions/zones separated by commas"
  value={targetAreas}
  onChange={(e) => setTargetAreas(e.target.value)}
/>

                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Severity Level</label>
                  <div className="grid grid-cols-3 gap-2">
<Button
  variant="outline"
  className={severity === 'low' ? 'text-green-600 border-green-200' : ''}
  onClick={() => setSeverity('low')}
>
  Low
</Button>
<Button
  variant="outline"
  className={severity === 'medium' ? 'text-yellow-600 border-yellow-200' : ''}
  onClick={() => setSeverity('medium')}
>
  Medium
</Button>
<Button
  variant="outline"
  className={severity === 'high' ? 'text-red-600 border-red-200' : ''}
  onClick={() => setSeverity('high')}
>
  High
</Button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Alert Message</label>
                  <Textarea
  placeholder="Enter the alert message"
  rows={4}
  value={alertMessage}
  onChange={(e) => setAlertMessage(e.target.value)}
/>
                </div>
                
                <div>
<label className="flex items-center">
  <input
    type="checkbox"
    checked={deliveryMethods.sms}
    onChange={(e) => setDeliveryMethods({ ...deliveryMethods, sms: e.target.checked })}
    className="mr-2"
  />
  SMS (Text Message)
</label>
<label className="flex items-center">
  <input
    type="checkbox"
    checked={deliveryMethods.voice}
    onChange={(e) => setDeliveryMethods({ ...deliveryMethods, voice: e.target.checked })}
    className="mr-2"
  />
  Voice Call
</label>
<label className="flex items-center">
  <input
    type="checkbox"
    checked={deliveryMethods.app}
    onChange={(e) => setDeliveryMethods({ ...deliveryMethods, app: e.target.checked })}
    className="mr-2"
  />
  App Notification
</label>
                  </div>

                
                <div className="flex gap-2">
<Button
  className="flex-1 bg-red-600 hover:bg-red-700"
  onClick={handleSendAlert}
  disabled={sendingAlert}
>
  <Send className="w-4 h-4 mr-2" />
  {sendingAlert ? 'Sending...' : 'Send Alert Now'}
</Button>

                  <Button variant="outline" className="flex-1">
                    Schedule for Later
                  </Button>
                </div>
                
                <div className="mt-6 space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-medium mb-3">Alert Preview</h3>
                    <div className="space-y-3">
                      <div className="p-3 bg-white rounded border">
                        <div className="flex items-center mb-2">
                          <MessageSquare className="w-4 h-4 mr-2 text-blue-600" />
                          <span className="font-medium text-sm">SMS Preview</span>
                        </div>
                        <p className="text-sm text-gray-700">
                          🚨 NEGARIT ALERT: [Alert Type] detected in [Location]. 
                          Severity: [Level]. Take immediate action. Stay safe. 
                          Reply STOP to unsubscribe.
                        </p>
                      </div>
                      <div className="p-3 bg-white rounded border">
                        <div className="flex items-center mb-2">
                          <Phone className="w-4 h-4 mr-2 text-green-600" />
                          <span className="font-medium text-sm">Voice Call Preview</span>
                        </div>
                        <p className="text-sm text-gray-700">
                          "This is an emergency alert from Negarit. [Alert details]. 
                          Please take immediate action. This message will repeat once."
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h3 className="font-medium mb-2 text-blue-800">Delivery Estimate</h3>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-600">2,847</div>
                        <p className="text-blue-700">SMS Recipients</p>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-600">1,234</div>
                        <p className="text-blue-700">Voice Calls</p>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-600">~5 min</div>
                        <p className="text-blue-700">Delivery Time</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Learning Content Tab */}
          <TabsContent value="content">
            <div className="space-y-6">
              {/* Content Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{uploadedContent.length}</div>
                    <p className="text-sm text-gray-600">Total Content</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {uploadedContent.filter(c => c.status === 'published').length}
                    </div>
                    <p className="text-sm text-gray-600">Published</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-600">
                      {uploadedContent.filter(c => c.status === 'draft').length}
                    </div>
                    <p className="text-sm text-gray-600">Drafts</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {(
  uploadedContent?.reduce((sum, c) => sum + (Number(c.views) || 0), 0) ?? 0
).toLocaleString()}

                    </div>
                    <p className="text-sm text-gray-600">Total Views</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>Learning Content Management</CardTitle>
                      <CardDescription>Upload and manage disaster preparedness content</CardDescription>
                    </div>
                    <Button onClick={handleUploadContentButton}>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Content
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Content Filters */}
                  <div className="mb-6 flex flex-wrap gap-4">
                    <select className="p-2 border rounded-md" value={filterCategory} onChange={(e)=>setFilterCategory(e.target.value)}>
                      <option value="">All Categories</option>
                      <option value="flood">Flood</option>
                      <option value="earthquake">Earthquake</option>
                      <option value="fire">Fire</option>
                      <option value="preparedness">Preparedness</option>
                    </select>
                    <select className="p-2 border rounded-md" value={filterLanguage} onChange={(e)=>setFilterLanguage(e.target.value)}>
                      <option value="">All Languages</option>
                      <option value="English">English</option>
                      <option value="Amharic">Amharic</option>
                      <option value="Oromo">Oromo</option>
                      <option value="Tigrinya">Tigrinya</option>
                    </select>
                    <select className="p-2 border rounded-md" value={filterType} onChange={(e)=>setFilterType(e.target.value)}>
                      <option value="">All Types</option>
                      <option value="video">Video</option>
                      <option value="article">Article</option>
                      <option value="checklist">Checklist</option>
                      <option value="document">Document</option>
                      <option value="image">Image</option>
                    </select>
                    <select className="p-2 border rounded-md" value={filterStatus} onChange={(e)=>setFilterStatus(e.target.value)}>
                      <option value="">All Status</option>
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>

                  {(() => {
const full = uploadedContent || [];
const filtered = full.filter((c: any) =>
  (filterCategory ? c.category === filterCategory : true) &&
  (filterLanguage ? c.language === filterLanguage : true) &&
  (filterType ? c.type === filterType : true) &&
  (filterStatus ? c.status === filterStatus : true)
);

                    return (
                  <div className="space-y-4">
                    {filtered.map((content) => (
                      <div key={content.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-medium">{content.title}</h3>
                              <Badge variant="outline" className="text-xs">
                                {content.type}
                              </Badge>
                              <Badge className={content.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                                {content.status}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                              <div>
                                <span className="font-medium">Language:</span> {content.language}
                              </div>
                              <div>
                                <span className="font-medium">Category:</span> {content.category}
                              </div>
                              <div>
                                <span className="font-medium">Duration:</span> {content.duration}
                              </div>
                              <div>
  <span className="font-medium">Views:</span> {content.views != null ? Number(content.views).toLocaleString() : '0'}
</div>

                            </div>
                            <div className="mt-2">
                              <span className="font-medium text-sm">Tags:</span>
                              <div className="flex gap-1 mt-1">
                                {(content.tags || []).map((tag, index) => (
  <Badge key={index} variant="outline" className="text-xs">{tag}</Badge>
))}

                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => alert('Preview: ' + content.title)}>
                            <Eye className="w-4 h-4 mr-1" />
                            Preview
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => {
                            setEditingContentId(content.id);
                            setUploadTitle(content.title || '');
                            setUploadLanguage(content.language || 'English');
                            setUploadType((content.type || 'document'));
                            setUploadDescription(content.description || '');
                            setActiveTab('content');
                            uploadSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                          }}>
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => {
                            alert('Update file for: ' + content.title + '\nUse the file chooser below to select a new file and save.');
                            setEditingContentId(content.id);
                            setActiveTab('content');
                            uploadContentInputRef.current?.click();
                          }}>
                            <Upload className="w-4 h-4 mr-1" />
                            Update
                          </Button>
                          {content.status === 'draft' && (
                            <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => {
                              const next = [...uploadedContent].map(it => it.id === content.id ? { ...it, status: 'published' } : it);
                              localStorage.setItem('app.learningContent', JSON.stringify(next));
                              setUploadedContent(next);
                            }}>
                              <Send className="w-4 h-4 mr-1" />
                              Publish
                            </Button>
                          )}
<Button
  size="sm"
  variant="outline"
  className="text-red-600 border-red-200"
  onClick={async () => {
    if (!confirm('Delete content?')) return;
    try {
      await api.deleteLearningContent(token!, content.id);
      alert('Deleted successfully');
      const updated = await api.getLearningContent(token!);
      setUploadedContent(updated);
    } catch (err) {
      alert('Failed to delete');
    }
  }}
>
  <Trash2 className="w-4 h-4 mr-1" /> Delete
</Button>

                        </div>
                      </div>
                    ))}
                  </div>
                  ); })()}
                </CardContent>
              </Card>

              <Card ref={uploadSectionRef as any}>
                <CardHeader>
                  <CardTitle>Upload New Content</CardTitle>
                  <CardDescription>Add new learning materials for citizens</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Content Title</label>
                    <Input placeholder="Enter content title" value={uploadTitle} onChange={(e)=>setUploadTitle(e.target.value)} />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Language</label>
                    <select className="w-full p-2 border rounded-md" value={uploadLanguage} onChange={(e)=>setUploadLanguage(e.target.value)}>
                      <option value="English">English</option>
                      <option value="Amharic">Amharic</option>
                      <option value="Oromo">Oromo</option>
                      <option value="Tigrinya">Tigrinya</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Content Type</label>
                    <select className="w-full p-2 border rounded-md" value={uploadType} onChange={(e)=>setUploadType(e.target.value)}>
                      <option value="video">Video</option>
                      <option value="audio">Audio</option>
                      <option value="document">Document</option>
                      <option value="infographic">Infographic</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <Textarea placeholder="Brief description of the content" rows={3} value={uploadDescription} onChange={(e)=>setUploadDescription(e.target.value)} />
                  </div>
                  
                  <div>
                    <input ref={uploadContentInputRef} id="upload-file-input" type="file" className="hidden" onChange={handleUploadContentChange} />
                    <label htmlFor="upload-file-input" className="w-full block">
                      <Button className="w-full" asChild>
                        <span>
                          <Upload className="w-4 h-4 mr-2" />
                          Choose File to Upload
                        </span>
                      </Button>
                    </label>
                    {uploadPreviewUrl && (
                      <div className="mt-2 text-xs text-gray-600">Selected: {uploadFile?.name}</div>
                    )}
                  </div>
                  
<div className="flex gap-2">
  <Button className="flex-1" onClick={() => handleUpload('draft')}>Save as Draft</Button>
  <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleUpload('published')}>Publish Now</Button>
</div>

                </CardContent>
              </Card>
            </div>
          </TabsContent>

{/* Settings Tab */}
<TabsContent value="settings">
  <Card>
    <CardHeader>
      <CardTitle>Main Admin Settings</CardTitle>
      <CardDescription>Manage platform-wide settings and preferences</CardDescription>
    </CardHeader>
    <CardContent className="space-y-6">
      {/* Platform Name */}
      <div>
        <label className="block text-sm font-medium mb-2">Platform Name</label>
        <Input value="Negarit Disaster Management Platform" />
      </div>

      {/* Emergency Contact */}
      <div>
        <label className="block text-sm font-medium mb-2">Emergency Contact Number</label>
        <Input
          placeholder="+251 xxx xxx xxx"
          value={settings.emergency_contact_number}
          onChange={(e) =>
            setSettings((prev) => ({ ...prev, emergency_contact_number: e.target.value }))
          }
        />
      </div>

      {/* Default Language */}
      <div>
        <label className="block text-sm font-medium mb-2">Default Language</label>
        <select
          className="w-full p-2 border rounded-md"
          value={settings.default_language}
          onChange={(e) =>
            setSettings((prev) => ({ ...prev, default_language: e.target.value }))
          }
        >
          <option value="en">English</option>
          <option value="am">Amharic</option>
        </select>
      </div>

      {/* System Notifications */}
      <div>
        <label className="block text-sm font-medium mb-2">System Notifications</label>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              className="mr-2"
              checked={settings.system_notifications.dailySummary}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  system_notifications: { ...prev.system_notifications, dailySummary: e.target.checked }
                }))
              }
            />
            Daily summary reports
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              className="mr-2"
              checked={settings.system_notifications.highPriorityAlerts}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  system_notifications: { ...prev.system_notifications, highPriorityAlerts: e.target.checked }
                }))
              }
            />
            High-priority alert notifications
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              className="mr-2"
              checked={settings.system_notifications.weeklyAnalytics}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  system_notifications: { ...prev.system_notifications, weeklyAnalytics: e.target.checked }
                }))
              }
            />
            Weekly analytics reports
          </label>
        </div>
      </div>

      {/* Auto-Alert Thresholds */}
      <div>
        <label className="block text-sm font-medium mb-2">Auto-Alert Thresholds</label>
        <div className="space-y-2">
          <div>
            <label className="text-sm">High Risk (Auto-alert citizens):</label>
            <Input
              type="number"
              placeholder="85"
              className="mt-1"
              value={settings.auto_alert_thresholds.high}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  auto_alert_thresholds: { ...prev.auto_alert_thresholds, high: Number(e.target.value) }
                }))
              }
            />
          </div>
          <div>
            <label className="text-sm">Medium Risk (Notify tech admins):</label>
            <Input
              type="number"
              placeholder="60"
              className="mt-1"
              value={settings.auto_alert_thresholds.medium}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  auto_alert_thresholds: { ...prev.auto_alert_thresholds, medium: Number(e.target.value) }
                }))
              }
            />
          </div>
        </div>
      </div>

      <Button
        className="w-full"
        onClick={async () => {
          try {
            const token = localStorage.getItem('token');
            if (!token) return alert('Token missing');
            
            await api.updateMainAdminSettings(token, settings);
            alert('Settings updated successfully!');
          } catch (err: any) {
            console.error(err);
            alert(err.message || 'Failed to update settings');
          }
        }}
      >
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