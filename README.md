# SwarCare — Your Voice. Your Care. Your Clarity.

A multilingual, voice-accessible, post-discharge healthcare companion designed to help patients manage the transition from hospital to home.

## 🏥 Overview

SwarCare is a full-stack web application with **26 modules** covering every aspect of post-discharge patient care:
- Daily care task management
- Document upload and care plan extraction
- Medication scheduling and reminders
- Home monitoring (BP, glucose)
- Care guides with audio support
- Medical records organizer
- Appointment and investigation tracking
- Voice assistant (English, Hindi, Telugu)
- Multilingual interface

## 🚀 Quick Start

### One-click start (Windows):
```
Double-click: start.bat
```

### Manual start:
```bash
# Terminal 1 — Backend
cd backend
npm install
node server.js

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

### Open in browser:
```
http://localhost:5173
```

## 🗂️ Project Structure

```
SwarCare/
├── backend/                  # Node.js + Express API
│   ├── server.js             # Main server
│   ├── database/
│   │   ├── init.js           # DB initialization + demo data
│   │   └── swarcare.json     # JSON database (auto-created)
│   ├── routes/               # API routes (all 26 modules)
│   │   ├── tasks.js
│   │   ├── documents.js
│   │   ├── carePlan.js
│   │   ├── medications.js
│   │   ├── monitoring.js
│   │   ├── appointments.js
│   │   ├── investigations.js
│   │   ├── notifications.js
│   │   ├── settings.js
│   │   └── records.js
│   ├── middleware/
│   │   └── upload.js         # Multer file upload
│   ├── uploads/              # Uploaded files
│   └── .env                  # Environment variables
│
├── frontend/                 # React + Vite
│   └── src/
│       ├── App.jsx           # Routes
│       ├── index.css         # Design system
│       ├── pages/
│       │   ├── Dashboard.jsx        # Module 1 — Today's Care
│       │   ├── Documents.jsx        # Module 2 — Document Upload
│       │   ├── CarePlan.jsx         # Module 3 — My Care Plan
│       │   ├── Medicines.jsx        # Module 5 — My Medicines
│       │   ├── Monitoring.jsx       # Module 6 — My Monitoring
│       │   ├── CareGuides.jsx       # Module 7 — Care Guides
│       │   ├── Records.jsx          # Module 8 — My Records
│       │   ├── PrescriptionCompare.jsx # Module 9 — Rx Compare
│       │   ├── FollowUp.jsx         # Module 10-12 — My Follow-up
│       │   ├── VoiceAssistant.jsx   # Module 13 — Voice
│       │   ├── Notifications.jsx    # Module 15 — Notifications
│       │   └── Settings.jsx         # Module 16 — Settings
│       ├── components/
│       │   └── Layout.jsx           # App shell + navigation
│       └── context/
│           └── AppContext.jsx        # Global state
│
└── start.bat                 # Windows quick-start script
```

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Server health check |
| GET/POST/PATCH | /api/tasks | Care task management |
| GET | /api/tasks/summary | Today's task summary |
| POST | /api/documents/upload | Upload medical document |
| GET/PATCH/DELETE | /api/documents | Document management |
| GET/POST/PATCH | /api/care-plan | Care plan items |
| GET/POST/PATCH | /api/medications | Medications |
| GET/POST | /api/monitoring | Monitoring records |
| GET/POST/PATCH | /api/appointments | Appointments |
| GET | /api/appointments/readiness | Follow-up readiness summary |
| GET/POST | /api/investigations | Investigations |
| GET/PATCH | /api/notifications | Notifications |
| GET/PATCH | /api/settings | User preferences |
| GET | /api/records | Medical records search |

## 📱 Navigation Structure (Final Spec)

**Main:**
- Today's Care — Daily tasks, reminders and timeline
- My Care Plan — Discharge instructions and care routines
- My Medicines — Medication schedules and reminders
- My Monitoring — Home measurements and history
- Care Guides — Procedures, devices, diet and rehabilitation
- My Records — Documents and prescriptions
- My Follow-up — Appointments and investigations
- Voice Assistant — Voice support throughout the application

**Tools:**
- Upload Documents
- Rx Compare
- Notifications
- Settings

## 🔒 Privacy & Security

- All data stored locally on device
- No external API calls
- Patient data isolated per session
- File validation and size limits
- No hardcoded API keys
- Environment variables for configuration

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Routing | React Router DOM |
| Charts | Recharts |
| Icons | Lucide React |
| HTTP | Axios |
| Backend | Node.js + Express |
| Database | JSON (SQLite-ready) |
| File Upload | Multer |
| Auth-ready | JWT + bcryptjs |

## 🌍 Languages Supported

- English ✅ (Full)
- हिंदी Hindi 🔄 (Coming — module in place)
- తెలుగు Telugu 🔄 (Coming — module in place)

## 📦 Deployment (Module 25)

```bash
# Build frontend for production
cd frontend
npm run build
# Output: frontend/dist/

# Start backend in production
cd backend
NODE_ENV=production node server.js

# Or use PM2
npm install -g pm2
pm2 start backend/server.js --name swarcare-backend
```

## 🎥 Demo (Module 26)

Demo patient pre-loaded: **Hai Signon**
- Discharge summary with 12 care plan items
- 4 active medications
- 7 days of BP and glucose readings
- 2 upcoming appointments
- 3 investigations scheduled
- 11 care tasks for today
- 4 notifications

---

Built for patients. By SwarCare.
