# 🎓 College Event Management System

A premium, full-stack application for managing and participating in college events. Built with a stunning dark theme, glassmorphism aesthetics, and automated notification systems.

## 🚀 Features

### For Admins
- **Secure Management Dashboard**: Full CRUD (Create, Read, Update, Delete) operations for events.
- **Category Organization**: Categorize events as Technical, Non-Technical, or Other College events.
- **Participation Tracking**: Monitor registrations and attendee counts.

### For Students
- **Event Discovery**: Browse upcoming events across colleges with a searchable, filtered interface.
- **Seamless Registration**: One-click registration with pre-filled profile information.
- **Personal Dashboard**: View all registered events and access post-event rating features.
- **Rating System**: Provide feedback on both the event quality and college infrastructure.

### Smart Notifications & Automation
- **Multi-Channel Alerts**: Automated confirmation and reminders via **Email** and **WhatsApp**.
- **Scheduled Alerts**: Intelligent background jobs send notifications **24 hours** and **3 hours** before an event starts.
- **Auto-Status Management**: Events automatically transition to "Completed" status upon finish, triggering feedback requests.
- **Storage Cleanup**: Automatic periodic removal of expired event data.

## 🛠️ Technology Stack

- **Frontend**: React.js, React Router, Axios, CSS3 (Glassmorphism & Dark Mode)
- **Backend**: Node.js, Express.js
- **Database**: JSON-based persistent storage (LowDB)
- **Utilities**: Node-cron (Scheduling), Nodemailer (Email), Twilio (WhatsApp pulse), Bcrypt (Security), JWT (Auth)

## 📦 Installation & Setup

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables in `.env`:
   ```env
   PORT=5000
   JWT_SECRET=your_secret_key
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   ```
4. Start the server:
   ```bash
   npm start
   ```

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the application:
   ```bash
   npm start
   ```

## 🔐 Credentials (Demo)

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@college.com` | `password` |
| **Student** | `student@college.com` | `password` |

---
*Built with ❤️ for College Communities.*
