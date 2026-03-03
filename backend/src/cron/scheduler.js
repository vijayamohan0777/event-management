// src/cron/scheduler.js
// Scheduled jobs for event alerts and auto-management

const cron = require('node-cron');
const { getDB, saveDB } = require('../db');
const emailService = require('../services/email.service');
const whatsappService = require('../services/whatsapp.service');

function getEventDateTime(event) {
    return new Date(`${event.date}T${event.time}:00`);
}

function getEventEndTime(event) {
    if (event.endTime) {
        return new Date(`${event.date}T${event.endTime}:00`);
    }
    // Default: assume 3 hours after start
    const start = getEventDateTime(event);
    return new Date(start.getTime() + 3 * 60 * 60 * 1000);
}

function getRegistrantsForEvent(db, eventId) {
    return db.registrations.filter(r => r.eventId === eventId);
}

// ─── Job 1: Send 1-day before alerts ─────────────────────────────────────────
// Runs every hour
function scheduleOneDayAlerts() {
    cron.schedule('0 * * * *', async () => {
        console.log('⏰ [CRON] Checking for 1-day alerts...');
        const db = getDB();
        const now = new Date();

        for (const event of db.events) {
            if (event.status !== 'upcoming' || event.alertSent1Day) continue;

            const eventTime = getEventDateTime(event);
            const hoursUntil = (eventTime - now) / (1000 * 60 * 60);

            if (hoursUntil <= 24 && hoursUntil > 0) {
                console.log(`📢 Sending 1-day alerts for: "${event.title}"`);

                const registrants = getRegistrantsForEvent(db, event.id);
                for (const reg of registrants) {
                    await emailService.sendOneDayAlert(reg.email, reg.name, event).catch(e =>
                        console.log(`Email 1-day alert failed for ${reg.email}:`, e.message)
                    );
                    await whatsappService.sendOneDayAlert(reg.mobile, reg.name, event).catch(e =>
                        console.log(`WhatsApp 1-day alert failed for ${reg.mobile}:`, e.message)
                    );
                }

                event.alertSent1Day = true;
                saveDB();
                console.log(`✅ 1-day alerts sent for "${event.title}" to ${registrants.length} students`);
            }
        }
    });
    console.log('✅ Cron: 1-day alert checker scheduled (every hour)');
}

// ─── Job 2: Send 3-hour before alerts ────────────────────────────────────────
// Runs every 15 minutes
function scheduleThreeHourAlerts() {
    cron.schedule('*/15 * * * *', async () => {
        console.log('⏰ [CRON] Checking for 3-hour alerts...');
        const db = getDB();
        const now = new Date();

        for (const event of db.events) {
            if (event.status !== 'upcoming' || event.alertSent3Hour) continue;

            const eventTime = getEventDateTime(event);
            const hoursUntil = (eventTime - now) / (1000 * 60 * 60);

            if (hoursUntil <= 3 && hoursUntil > 0) {
                console.log(`📢 Sending 3-hour alerts for: "${event.title}"`);

                const registrants = getRegistrantsForEvent(db, event.id);
                for (const reg of registrants) {
                    await emailService.sendThreeHourAlert(reg.email, reg.name, event).catch(e =>
                        console.log(`Email 3-hour alert failed for ${reg.email}:`, e.message)
                    );
                    await whatsappService.sendThreeHourAlert(reg.mobile, reg.name, event).catch(e =>
                        console.log(`WhatsApp 3-hour alert failed for ${reg.mobile}:`, e.message)
                    );
                }

                event.alertSent3Hour = true;
                saveDB();
                console.log(`✅ 3-hour alerts sent for "${event.title}" to ${registrants.length} students`);
            }
        }
    });
    console.log('✅ Cron: 3-hour alert checker scheduled (every 15 minutes)');
}

// ─── Job 3: Mark events as completed and open rating ─────────────────────────
// Runs every 10 minutes
function scheduleEventCompletion() {
    cron.schedule('*/10 * * * *', async () => {
        const db = getDB();
        const now = new Date();
        let changed = false;

        for (const event of db.events) {
            if (event.status !== 'upcoming') continue;

            const endTime = getEventEndTime(event);

            if (now > endTime) {
                event.status = 'completed';
                event.ratingOpen = true;
                event.completedAt = new Date().toISOString();
                changed = true;

                console.log(`🎯 Event completed: "${event.title}" — Rating window opened`);

                // Send rating request email to all registrants
                const registrants = getRegistrantsForEvent(db, event.id);
                for (const reg of registrants) {
                    await emailService.sendRatingRequest(reg.email, reg.name, event).catch(e =>
                        console.log(`Rating request email failed for ${reg.email}:`, e.message)
                    );
                }
                console.log(`⭐ Rating request sent to ${registrants.length} students for "${event.title}"`);
            }
        }

        if (changed) saveDB();
    });
    console.log('✅ Cron: Event completion checker scheduled (every 10 minutes)');
}

// ─── Job 4: Auto-remove events after 7-day rating window ─────────────────────
// Runs every day at midnight
function scheduleEventCleanup() {
    cron.schedule('0 0 * * *', () => {
        const db = getDB();
        const now = new Date();
        const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

        const initialCount = db.events.length;
        db.events = db.events.filter(event => {
            if (event.status === 'completed' && event.completedAt) {
                const completedAt = new Date(event.completedAt);
                const age = now - completedAt;
                if (age > sevenDaysMs) {
                    console.log(`🗑️ Auto-removing expired event: "${event.title}" (completed ${Math.floor(age / 86400000)} days ago)`);
                    return false;
                }
            }
            return true;
        });

        if (db.events.length < initialCount) {
            saveDB();
            console.log(`🗑️ Cleaned up ${initialCount - db.events.length} expired events`);
        }
    });
    console.log('✅ Cron: Auto-cleanup scheduled (daily at midnight)');
}

// ─── Start all cron jobs ──────────────────────────────────────────────────────
function startScheduler() {
    console.log('\n🕐 Starting event scheduler...');
    scheduleOneDayAlerts();
    scheduleThreeHourAlerts();
    scheduleEventCompletion();
    scheduleEventCleanup();
    console.log('🕐 All cron jobs active!\n');
}

module.exports = { startScheduler };
