import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  MessageCircle, 
  Send, 
  Bot, 
  User, 
  Minimize2, 
  Maximize2,
  X,
  Loader2,
  AlertCircle,
  Shield,
  Phone,
  MapPin,
  Clock
} from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  type?: 'emergency' | 'info' | 'warning';
}

interface ChatBotProps {
  isOpen: boolean;
  onToggle: () => void;
  userLocation?: string;
}

export function ChatBot({ isOpen, onToggle, userLocation = "Addis Ababa, Zone 3" }: ChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m your Negarit AI assistant. I can help you with disaster safety information, emergency procedures, and answer questions about hazards in your area. How can I help you today?',
      sender: 'bot',
      timestamp: new Date(),
      type: 'info'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickQuestions = [
    "What should I do during an earthquake?",
    "How do I prepare for flooding?",
    "What's in an emergency kit?",
    "How do I report a hazard?",
    "What are the current alerts in my area?"
  ];

  const emergencyKeywords = ['emergency', 'urgent', 'help', 'danger', 'fire', 'flood', 'earthquake', 'dangerous'];
  const isEmergency = (text: string) => emergencyKeywords.some(keyword => text.toLowerCase().includes(keyword));

  const generateBotResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase();
    
    // Emergency responses
    if (isEmergency(userMessage)) {
      return `🚨 EMERGENCY DETECTED! For immediate help, please call 911 or your local emergency services. I can provide safety guidance, but for life-threatening situations, contact emergency services immediately. What specific emergency are you facing?`;
    }
    
    // Earthquake responses
    if (message.includes('earthquake')) {
      return `For earthquake safety: 1) Drop to the ground, 2) Take cover under a sturdy table or desk, 3) Hold on until shaking stops. Stay indoors if you're inside, move to an open area if outside. Avoid doorways and windows. After shaking stops, check for injuries and gas leaks.`;
    }
    
    // Flood responses
    if (message.includes('flood')) {
      return `For flood safety: Move to higher ground immediately. Avoid walking or driving through floodwaters - just 6 inches of moving water can knock you down. Turn off electricity and gas if safe to do so. Keep emergency supplies ready and listen to local alerts.`;
    }
    
    // Emergency kit responses
    if (message.includes('emergency kit') || message.includes('emergency supplies')) {
      return `Essential emergency kit items: Water (1 gallon per person per day), non-perishable food (3-day supply), flashlight with extra batteries, first aid kit, medications, important documents, cash, phone charger, and a battery-powered radio. Store in an easily accessible location.`;
    }
    
    // Hazard reporting
    if (message.includes('report') || message.includes('hazard')) {
      return `To report a hazard: 1) Use the "Report" tab in the app, 2) Select the hazard type, 3) Add your location, 4) Describe what you see, 5) Add photos if possible, 6) Submit the report. For life-threatening emergencies, call 911 immediately.`;
    }
    
    // Current alerts
    if (message.includes('alert') || message.includes('current')) {
      return `Current alerts in ${userLocation}: There are 2 active alerts - 1 medium risk flood warning and 1 low risk road damage report. Check the "Alerts" tab for detailed information. Stay safe and follow official guidance.`;
    }
    
    // General safety
    if (message.includes('safe') || message.includes('safety')) {
      return `General safety tips: Stay informed about weather conditions, have an emergency plan, keep emergency supplies ready, know your evacuation routes, and stay connected with family and neighbors. The Negarit app provides real-time alerts and safety information.`;
    }
    
    // Default response
    return `I understand you're asking about "${userMessage}". I can help with disaster preparedness, emergency procedures, hazard reporting, and safety information. Could you be more specific about what you need help with? I can assist with earthquake safety, flood preparedness, emergency kits, and more.`;
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

    const botResponse: Message = {
      id: (Date.now() + 1).toString(),
      text: generateBotResponse(inputText),
      sender: 'bot',
      timestamp: new Date(),
      type: isEmergency(inputText) ? 'emergency' : 'info'
    };

    setMessages(prev => [...prev, botResponse]);
    setIsLoading(false);
  };

  const handleQuickQuestion = (question: string) => {
    setInputText(question);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={onToggle}
          className="w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 shadow-lg"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold">Negarit AI Assistant</h3>
            <p className="text-xs text-blue-100">Always here to help</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20 h-8 w-8 p-0"
            onClick={onToggle}
          >
            <Minimize2 className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-white hover:bg-white/20 h-8 w-8 p-0"
            onClick={onToggle}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex items-start gap-2 max-w-[80%] ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.sender === 'user' 
                  ? 'bg-blue-600 text-white' 
                  : message.type === 'emergency' 
                    ? 'bg-red-600 text-white' 
                    : 'bg-gray-100 text-gray-600'
              }`}>
                {message.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`rounded-lg p-3 ${
                message.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : message.type === 'emergency'
                    ? 'bg-red-50 border border-red-200 text-red-800'
                    : 'bg-gray-100 text-gray-800'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                <div className={`flex items-center gap-1 mt-2 text-xs ${
                  message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  <Clock className="w-3 h-3" />
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <Bot className="w-4 h-4 text-gray-600" />
              </div>
              <div className="bg-gray-100 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm text-gray-600">AI is thinking...</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Questions */}
      {messages.length === 1 && (
        <div className="p-4 border-t bg-gray-50">
          <p className="text-xs font-medium text-gray-600 mb-2">Quick questions:</p>
          <div className="space-y-1">
            {quickQuestions.slice(0, 3).map((question, index) => (
              <Button
                key={index}
                size="sm"
                variant="outline"
                className="w-full text-left justify-start text-xs h-auto p-2"
                onClick={() => handleQuickQuestion(question)}
              >
                {question}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about safety, emergencies, or hazards..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Emergency Notice */}
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
          <div className="flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            <span className="font-medium">Emergency?</span>
            <span>Call 911 immediately for life-threatening situations.</span>
          </div>
        </div>
      </div>
    </div>
  );
}


