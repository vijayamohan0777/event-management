// src/db.js - JSON flat-file database using in-memory store with file persistence
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'db.json');

// Default initial data
const defaultData = {
  users: [
    {
      id: 'user-admin-1',
      name: 'Admin User',
      email: 'admin@college.com',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
      role: 'admin',
      mobile: '9000000000'
    },
    {
      id: 'user-student-1',
      name: 'Student User',
      email: 'student@college.com',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
      role: 'student',
      mobile: '9000000001'
    }
  ],
  events: [
    {
      id: 'evt-001',
      title: 'National Hackathon 2026',
      category: 'technical',
      collegeName: 'NIT Trichy',
      venue: 'Main Auditorium, NIT Trichy Campus',
      date: '2026-03-15',
      time: '09:00',
      endTime: '18:00',
      description: 'A 24-hour hackathon focused on AI and ML solutions for social problems. Open for all engineering students.',
      maxParticipants: 200,
      status: 'upcoming',
      alertSent1Day: false,
      alertSent3Hour: false,
      ratingOpen: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 'evt-002',
      title: 'Cultural Fest - Kaleidoscope',
      category: 'non-technical',
      collegeName: 'Anna University',
      venue: 'Open Air Theatre, Anna University',
      date: '2026-03-20',
      time: '10:00',
      endTime: '20:00',
      description: 'Annual cultural fest featuring dance, music, drama, and art competitions. Prizes worth ₹2 lakhs.',
      maxParticipants: 500,
      status: 'upcoming',
      alertSent1Day: false,
      alertSent3Hour: false,
      ratingOpen: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 'evt-003',
      title: 'IEEE Tech Symposium',
      category: 'technical',
      collegeName: 'PSG College of Technology',
      venue: 'Conference Hall, PSG Tech',
      date: '2026-03-25',
      time: '09:30',
      endTime: '17:00',
      description: 'Paper presentation and project expo on topics like IoT, Blockchain, and Cybersecurity.',
      maxParticipants: 150,
      status: 'upcoming',
      alertSent1Day: false,
      alertSent3Hour: false,
      ratingOpen: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 'evt-004',
      title: 'Entrepreneurship Summit',
      category: 'other-college',
      collegeName: 'IIM Bangalore',
      venue: 'Business School, IIM Bangalore',
      date: '2026-04-05',
      time: '10:00',
      endTime: '18:00',
      description: 'Interact with top entrepreneurs and VCs. Pitch your startup ideas and win seed funding.',
      maxParticipants: 300,
      status: 'upcoming',
      alertSent1Day: false,
      alertSent3Hour: false,
      ratingOpen: false,
      createdAt: new Date().toISOString()
    }
  ],
  registrations: [],
  ratings: []
};

// Load DB from file or initialize with defaults
function loadDB() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.log('DB file not found or corrupt, initializing fresh DB');
  }
  saveDB(defaultData);
  return JSON.parse(JSON.stringify(defaultData));
}

// Save DB to file
function saveDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// In-memory store
let db = loadDB();

module.exports = {
  getDB: () => db,
  saveDB: () => saveDB(db),
  resetDB: () => {
    db = JSON.parse(JSON.stringify(defaultData));
    saveDB(db);
  }
};
