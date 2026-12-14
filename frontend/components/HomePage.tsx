import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Shield, AlertTriangle, Users, Phone, MessageSquare, BookOpen, MapPin, Clock } from 'lucide-react';

interface HomePageProps {
  onGetStarted: () => void;
}

export function HomePage({ onGetStarted }: HomePageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center mr-3">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Negarit</h1>
            </div>
            <Button onClick={onGetStarted} className="bg-red-600 hover:bg-red-700">
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-red-50/30 to-orange-50/30"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            <div className="mb-6">
              <Badge className="bg-red-100 text-red-800 border-red-200 text-sm px-4 py-2">
                🇪🇹 Ethiopia's Premier Disaster Management Platform
              </Badge>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Stay Safe with Ethiopia's
              <span className="text-red-600 block bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                Disaster Management Platform
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
              Negarit connects <span className="font-semibold text-blue-600">citizens</span>, <span className="font-semibold text-yellow-600">field workers</span>, and <span className="font-semibold text-red-600">emergency responders</span> to prevent disasters and protect communities across Ethiopia through real-time alerts, hazard reporting, and emergency response coordination.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button 
                size="lg" 
                onClick={onGetStarted}
                className="bg-red-600 hover:bg-red-700 text-lg px-10 py-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <Shield className="w-6 h-6 mr-3" />
                Join Negarit Today - It's Free
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="text-lg px-10 py-6 border-2 border-gray-300 hover:border-red-300 hover:bg-red-50 transition-all duration-300"
              >
                <BookOpen className="w-6 h-6 mr-3" />
                Learn More
              </Button>
            </div>
            
            {/* Trust Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">12,547+</div>
                <p className="text-gray-600">Active Citizens</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600 mb-2">45+</div>
                <p className="text-gray-600">Field Workers</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">99.8%</div>
                <p className="text-gray-600">Alert Accuracy</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Protecting Communities Together
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our platform serves three essential roles in disaster management - from everyday citizens to emergency responders.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Citizens */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
                <CardTitle className="text-xl text-blue-600">For Citizens</CardTitle>
                <CardDescription className="text-base">
                  Stay informed and help keep your community safe
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Receive Real-time Alerts</p>
                    <p className="text-sm text-gray-600">Get SMS, voice calls, and app notifications for disasters in your area</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Report Hazards</p>
                    <p className="text-sm text-gray-600">Submit reports via SMS, phone calls, or mobile app</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BookOpen className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Learn & Prepare</p>
                    <p className="text-sm text-gray-600">Access disaster preparedness guides and safety tips</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Technical Admins */}
            <Card className="hover:shadow-lg transition-shadow border-yellow-200">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                  <AlertTriangle className="w-8 h-8 text-yellow-600" />
                </div>
                <CardTitle className="text-xl text-yellow-600">For Field Workers</CardTitle>
                <CardDescription className="text-base">
                  Verify reports and assess field conditions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Field Verification</p>
                    <p className="text-sm text-gray-600">Investigate and verify citizen-reported hazards</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageSquare className="w-5 h-5 text-purple-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Professional Reports</p>
                    <p className="text-sm text-gray-600">Submit detailed assessment reports with photos</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Real-time Coordination</p>
                    <p className="text-sm text-gray-600">Coordinate with emergency response teams</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Administrators */}
            <Card className="hover:shadow-lg transition-shadow border-red-200">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <Shield className="w-8 h-8 text-red-600" />
                </div>
                <CardTitle className="text-xl text-red-600">For Administrators</CardTitle>
                <CardDescription className="text-base">
                  Manage platform and coordinate response
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">User Management</p>
                    <p className="text-sm text-gray-600">Approve users and manage role-based permissions</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Mass Alerts</p>
                    <p className="text-sm text-gray-600">Send emergency alerts to specific regions</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <BookOpen className="w-5 h-5 text-cyan-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Content Management</p>
                    <p className="text-sm text-gray-600">Manage learning resources and platform content</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Alert System Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-sm px-4 py-2 mb-4">
              🚨 Universal Alert System
            </Badge>
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Color-Coded Alert System
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our simple, universal alert system keeps everyone informed about risk levels across Ethiopia. 
              Easy to understand, easy to act upon.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
                  <AlertTriangle className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-red-800 text-xl">High Risk - Red Alert</CardTitle>
                <Badge className="bg-red-200 text-red-800 w-fit mx-auto">IMMEDIATE ACTION</Badge>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-red-700 font-medium mb-4">
                  Immediate danger requiring urgent action. Evacuate or take shelter immediately.
                </p>
                <div className="bg-white/50 rounded-lg p-3">
                  <p className="text-sm text-red-600 font-semibold">Examples:</p>
                  <p className="text-xs text-red-600">• Active flooding • Earthquake • Fire • Landslide</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-200 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto w-16 h-16 bg-yellow-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
                  <AlertTriangle className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-yellow-800 text-xl">Medium Risk - Yellow Alert</CardTitle>
                <Badge className="bg-yellow-200 text-yellow-800 w-fit mx-auto">STAY ALERT</Badge>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-yellow-700 font-medium mb-4">
                  Potential hazard detected. Stay alert and prepare for possible action.
                </p>
                <div className="bg-white/50 rounded-lg p-3">
                  <p className="text-sm text-yellow-600 font-semibold">Examples:</p>
                  <p className="text-xs text-yellow-600">• Heavy rain • Road damage • Building cracks</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-green-800 text-xl">Safe Zone - Green</CardTitle>
                <Badge className="bg-green-200 text-green-800 w-fit mx-auto">ALL CLEAR</Badge>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-green-700 font-medium mb-4">
                  Area is currently safe from known hazards. Normal activities can continue.
                </p>
                <div className="bg-white/50 rounded-lg p-3">
                  <p className="text-sm text-green-600 font-semibold">Status:</p>
                  <p className="text-xs text-green-600">• No active threats • Regular monitoring • Safe to proceed</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Alert Delivery Methods */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border">
            <h3 className="text-2xl font-bold text-center mb-8">How You'll Receive Alerts</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="w-8 h-8 text-blue-600" />
                </div>
                <h4 className="font-semibold text-lg mb-2">SMS Text Messages</h4>
                <p className="text-gray-600 text-sm">Instant text alerts sent directly to your phone</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-8 h-8 text-green-600" />
                </div>
                <h4 className="font-semibold text-lg mb-2">Voice Calls</h4>
                <p className="text-gray-600 text-sm">Automated voice calls for critical emergencies</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-purple-600" />
                </div>
                <h4 className="font-semibold text-lg mb-2">App Notifications</h4>
                <p className="text-gray-600 text-sm">Push notifications through the Negarit app</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Language Support Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="bg-green-100 text-green-800 border-green-200 text-sm px-4 py-2 mb-4">
              🌍 Multi-Language Support
            </Badge>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Available in Your Language
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Negarit speaks your language. Access alerts, reports, and learning materials in the languages of Ethiopia.
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-2xl mb-2">🇬🇧</div>
              <h3 className="font-semibold text-blue-800">English</h3>
              <p className="text-sm text-blue-600">Full platform access</p>
            </div>
            <div className="text-center p-6 bg-green-50 rounded-lg border border-green-200">
              <div className="text-2xl mb-2">🇪🇹</div>
              <h3 className="font-semibold text-green-800">አማርኛ</h3>
              <p className="text-sm text-green-600">Amharic support</p>
            </div>
            <div className="text-center p-6 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="text-2xl mb-2">🇪🇹</div>
              <h3 className="font-semibold text-yellow-800">Afaan Oromoo</h3>
              <p className="text-sm text-yellow-600">Oromo language</p>
            </div>
            <div className="text-center p-6 bg-red-50 rounded-lg border border-red-200">
              <div className="text-2xl mb-2">🇪🇹</div>
              <h3 className="font-semibold text-red-800">ትግርኛ</h3>
              <p className="text-sm text-red-600">Tigrinya support</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-red-600 to-orange-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 relative">
          <div className="mb-8">
            <Badge className="bg-white/20 text-white border-white/30 text-sm px-4 py-2 mb-4">
              🚀 Join the Movement
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Help Protect Your Community?
            </h2>
            <p className="text-xl md:text-2xl text-red-100 mb-8 max-w-3xl mx-auto">
              Join thousands of Ethiopians working together to prevent disasters and save lives. 
              Your participation makes a difference.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button 
              size="lg" 
              onClick={onGetStarted}
              className="bg-white text-red-600 hover:bg-gray-100 text-lg px-10 py-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
            >
              <Shield className="w-6 h-6 mr-3" />
              Register Now - It's Free
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-white border-2 border-white hover:bg-white hover:text-red-600 text-lg px-10 py-6 transition-all duration-300"
            >
              <BookOpen className="w-6 h-6 mr-3" />
              View Demo
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-white/90">
            <div className="text-center">
              <div className="text-2xl font-bold mb-1">2 Minutes</div>
              <p className="text-sm">Quick registration</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold mb-1">100% Free</div>
              <p className="text-sm">No hidden costs</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold mb-1">24/7</div>
              <p className="text-sm">Always protected</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center mr-3">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold">Negarit</h3>
              </div>
              <p className="text-gray-400">
                Ethiopia's comprehensive disaster management platform protecting communities nationwide.
              </p>
            </div>

            <div>
              <h4 className="font-medium mb-4">For Citizens</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Receive Alerts</li>
                <li>Report Hazards</li>
                <li>Safety Guides</li>
                <li>Emergency Contacts</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-4">For Professionals</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Field Assessment</li>
                <li>Professional Reports</li>
                <li>Coordination Tools</li>
                <li>Training Resources</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Emergency: 911</li>
                <li>Help Center</li>
                <li>Contact Support</li>
                <li>System Status</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Negarit Disaster Management Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}