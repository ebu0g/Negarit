# 📢 Negarit – Ethiopian Community Alert & Learning System

Negarit is a **community alert web application** designed to help Ethiopian communities stay informed during emergencies, hazards, or important updates. It also provides a **learning hub** to teach safety measures in local languages.

---

## 🌍 What Negarit Can Do

### 👥 User Side (Community Members)

* ✅ **Sign Up & Login** – Secure account creation with OTP verification via **SMS**.
* ✅ **Receive Alerts via SMS** – Emergency alerts sent directly to users’ phones using **Africa’s Talking API**.
* ✅ **Voice Alerts for Illiterate Users** – Text-to-speech alerts via Africa’s Talking.
* ✅ **Filter Alerts** – Sort by category (Flood, Earthquake, Fire, Community Info).
* ✅ **Interactive Map** – Shows **safe, caution, and danger zones** dynamically using Google Maps.
* ✅ **Learning & Safety Hub** – Access guides on disaster preparedness and safety tips.
* ✅ **Multi-Language Support** – Content available in **Amharic, Afan Oromo, Tigrinya, and English**.
* ✅ **Offline Access** – Learning hub content can be cached for offline viewing (PWA support).

---

### 🛠️ Technical Side (Features & APIs)

* 🔑 **Authentication API** – Handles secure signup/login with OTP verification.
* 📡 **Alerts API** – Create, update, and broadcast alerts via **SMS and voice calls**.
* 🗺 **Map API** – Google Maps integration to show hazard zones with Red/Yellow/Green indicators.
* 📂 **Category & Filtering API** – Organizes alerts into categories.
* 📖 **Learning Hub API** – Serves disaster safety content in multiple languages.
* 🔔 **Notification API** – Push updates to users via **SMS & voice**, in addition to web alerts.
* 🗄 **Database** – PostgreSQL stores users, alerts, reports, OTPs, and learning content.

---

### 🧑‍💻 Admin Side (Main Control)

Admins manage the alert system and learning content:

* 📝 **Post & Manage Alerts** – Emergency or community announcements.
* ✏️ **Edit & Delete Alerts** – Keep information accurate and relevant.
* 📌 **Categorize Alerts** – Assign hazard types (Flood, Earthquake, Fire).
* 🗺 **Manage Hazard Zones** – Define Red/Yellow/Green zones on maps.
* 📖 **Learning Content Management** – Upload and update guides for users in **Amharic, Afan Oromo, Tigrinya, and English**.
* 📊 **System Overview** – Track alerts, learning engagement, and system logs.

---

## 🏗️ Tech Stack

* **Frontend**: React + Tailwind CSS + PWA support
* **Backend**: Node.js + Express.js
* **Database**: PostgreSQL
* **Maps**: Google Maps API
* **SMS & Voice**: Africa’s Talking API (SMS, USSD, Voice)


---

## 🚀 Project Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-org/negarit.git
cd negarit
```

### 2️⃣ Install Dependencies

Frontend:

```bash
cd client
npm install
```

Backend:

```bash
cd server
npm install
```

### 3️⃣ Setup Database

* Install PostgreSQL
* Create a database called `negarit_db`
* Update your DB credentials in `server/config/config.json`

### 4️⃣ Run the App

Start backend:

```bash
cd server
npm run dev
```

Start frontend:

```bash
cd client
npm start
```

---

## 🌱 Branching Strategy

* **main** → Stable production-ready code
* **feature/\[feature-name]** → One feature per branch (e.g., `feature/signup`, `feature/alerts`, `feature/learning-hub`)
* Each team member handles **backend + frontend** for their assigned feature to avoid conflicts.

---

## 👩‍💻 Team Members & Assigned Features

* **Ebawak Gebisa** – User Registration & OTP Verification, Alerts System, Risk Prediction Engine
* **Hawi Sebsibe** – Learning & Education Hub, Notifications & Scheduled Tips
* **Ruth Shibeshi** – Hazard Reporting, Database Integration, Admin Dashboard Visibility
* **Mahanayem Teshale** – Admin Dashboard, Technical Admin Tools, Logging & Reporting

Each feature includes **both backend and frontend** tasks, including integration with APIs and PostgreSQL.

---

## 📌 Roadmap & Future Enhancements

* ✅ Authentication (Signup/Login with OTP via SMS)
* ✅ Alerts Posting & Viewing (SMS & Voice)
* ✅ Learning Hub with multi-language support and offline caching
* ✅ Interactive hazard map
* [ ] Notifications & Scheduled Tips
* [ ] Analytics & Engagement Tracking

---

🔥 **Negarit** empowers Ethiopian communities to **stay informed, learn, and stay safe** through **SMS/Voice alerts**, **interactive maps**, and **multi-language learning content**.


