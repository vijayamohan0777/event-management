// src/services/whatsapp.service.js
// Uses Twilio WhatsApp API (sandbox). If credentials not configured, logs to console.

function createTwilioClient() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;

    if (accountSid && authToken && accountSid.trim() !== '') {
        try {
            const twilio = require('twilio');
            return twilio(accountSid, authToken);
        } catch (err) {
            console.log('⚠️ Twilio not available:', err.message);
            return null;
        }
    }
    return null;
}

function formatIndianMobile(mobile) {
    // Ensure it has country code +91 for India
    const cleaned = mobile.replace(/\D/g, '');
    if (cleaned.length === 10) return `+91${cleaned}`;
    if (cleaned.length === 12 && cleaned.startsWith('91')) return `+${cleaned}`;
    return `+91${cleaned}`;
}

async function sendWhatsApp(mobile, message) {
    const client = createTwilioClient();
    const from = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';

    if (!client) {
        // Log message when Twilio not configured
        console.log(`📱 [WHATSAPP MOCK] To: ${mobile}`);
        console.log(`📱 [WHATSAPP MOCK] Message: ${message}`);
        console.log('📱 [WHATSAPP MOCK] (Add Twilio credentials to .env to send real WhatsApp messages)');
        return;
    }

    const formattedMobile = formatIndianMobile(mobile);

    await client.messages.create({
        from,
        to: `whatsapp:${formattedMobile}`,
        body: message
    });
    console.log(`📱 WhatsApp sent to: ${formattedMobile}`);
}

// ─────────────────────────────────────────────
//  WhatsApp Message Templates
// ─────────────────────────────────────────────

async function sendRegistrationConfirmation(mobile, name, event) {
    const message =
        `✅ *Registration Confirmed!*\n\n` +
        `Hi ${name}! 👋\n\n` +
        `You've successfully registered for:\n` +
        `*${event.title}*\n\n` +
        `📅 *Date:* ${event.date} at ${event.time}\n` +
        `📍 *Venue:* ${event.venue}\n` +
        `🏫 *College:* ${event.collegeName}\n\n` +
        `You'll receive reminders 1 day before and 3 hours before the event. See you there! 🎉\n\n` +
        `_College Events Portal_`;

    await sendWhatsApp(mobile, message);
}

async function sendOneDayAlert(mobile, name, event) {
    const message =
        `⏰ *Event Tomorrow Alert!*\n\n` +
        `Hi ${name}! Your event is tomorrow!\n\n` +
        `*${event.title}*\n\n` +
        `📅 *Date:* ${event.date} at ${event.time}\n` +
        `📍 *Venue:* ${event.venue}\n` +
        `🏫 *College:* ${event.collegeName}\n\n` +
        `Don't forget your college ID! Be there on time. 💪\n\n` +
        `_College Events Portal_`;

    await sendWhatsApp(mobile, message);
}

async function sendThreeHourAlert(mobile, name, event) {
    const message =
        `🚀 *Event Starts in 3 Hours!*\n\n` +
        `Hi ${name}! Get ready - it's almost time!\n\n` +
        `*${event.title}*\n\n` +
        `📅 *Time:* ${event.time} today\n` +
        `📍 *Venue:* ${event.venue}\n` +
        `🏫 *College:* ${event.collegeName}\n\n` +
        `⚡ Head to the venue now! See you there!\n\n` +
        `_College Events Portal_`;

    await sendWhatsApp(mobile, message);
}

module.exports = {
    sendRegistrationConfirmation,
    sendOneDayAlert,
    sendThreeHourAlert
};
