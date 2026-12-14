# 🌐 Negarit - Ethiopia's Disaster Management Platform

A comprehensive disaster management platform connecting citizens, field workers, and emergency responders across Ethiopia.

## 🚀 Quick Start

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn

### Installation & Running

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:5173`

## 🎯 Testing the Platform

### Demo User Accounts

The platform includes demo accounts for testing different roles:

#### 👤 Citizen Account
- **Phone:** `+251 911 123 456`
- **Role:** Citizen
- **Features:** Receive alerts, report hazards, access learning content, AI chatbot

#### 🛠️ Technical Admin Account
- **Phone:** `+251 922 234 567`
- **Role:** Technical Admin
- **Features:** Field verification, professional reporting, status tracking

#### 👑 Main Admin Account
- **Phone:** `+251 933 345 678`
- **Role:** Main Admin
- **Features:** User management, mass alerts, content management, analytics

### Testing Flow

1. **Start at Homepage**
   - View platform overview
   - Click "Get Started" to register

2. **Test Registration**
   - Register with any phone number
   - Complete OTP verification
   - Get "citizen" role by default

3. **Test User Interface**
   - View alerts and reports
   - Try the AI chatbot (click message icon in header)
   - Access learning content
   - Test hazard reporting

4. **Test Admin Interface**
   - Login as Main Admin (`+251 933 345 678`)
   - Review pending users in "Approvals" tab
   - Promote users to Technical Admin
   - Send manual alerts
   - Manage learning content

5. **Test Technical Admin Interface**
   - Login as Tech Admin (`+251 922 234 567`)
   - Review assigned reports
   - Submit field assessments
   - Track investigation status

## 🤖 AI Chatbot Features

The AI assistant can help with:
- **Emergency Procedures:** Earthquake, flood, fire safety
- **Hazard Reporting:** How to report dangers
- **Emergency Kits:** What to include
- **Current Alerts:** Local hazard information
- **General Safety:** Preparedness tips

### Test the Chatbot:
1. Login as a citizen
2. Click the message icon in the header
3. Try these questions:
   - "What should I do during an earthquake?"
   - "How do I report a hazard?"
   - "What's in an emergency kit?"
   - "I have an emergency!" (tests emergency detection)

## 🌍 Multi-Language Support

The platform supports:
- 🇬🇧 English
- 🇪🇹 አማርኛ (Amharic)
- 🇪🇹 Afaan Oromoo (Oromo)
- 🇪🇹 ትግርኛ (Tigrinya)

## 🎨 Key Features

### For Citizens:
- Real-time disaster alerts
- Hazard reporting with photos
- AI-powered safety assistant
- Multi-language learning content
- Emergency contact integration

### For Technical Admins:
- Field verification tools
- Professional assessment reports
- Photo documentation
- Status tracking and timelines
- Weather condition monitoring

### For Main Admins:
- User approval and management
- Mass alert system
- Learning content management
- Analytics and reporting
- Risk zone mapping

## 🚨 Color-Coded Alert System

- 🔴 **Red Alert:** Immediate danger - evacuate or take shelter
- 🟡 **Yellow Alert:** Potential hazard - stay alert and prepare
- 🟢 **Green Zone:** Safe area - normal activities can continue

## 📱 Responsive Design

The platform works on:
- Desktop computers
- Tablets
- Mobile phones
- All screen sizes

## 🔧 Development

### Available Scripts:
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Project Structure:
```
├── components/
│   ├── ui/           # Reusable UI components
│   ├── HomePage.tsx  # Landing page
│   ├── AuthPage.tsx  # Login/Register
│   ├── UserInterface.tsx      # Citizen interface
│   ├── TechAdminInterface.tsx # Field worker interface
│   ├── AdminInterface.tsx     # Main admin interface
│   ├── ChatBot.tsx   # AI assistant
│   └── MapComponent.tsx # Interactive map
├── App.tsx           # Main application
└── main.tsx          # Entry point
```

## 🌟 Ready for Production

The Negarit platform is fully functional and ready to help protect Ethiopian communities through:
- Real-time disaster alerts
- Community hazard reporting
- Professional field verification
- Multi-language support
- AI-powered assistance
- Comprehensive user management

**🇪🇹 Protecting Ethiopia, One Community at a Time!**


