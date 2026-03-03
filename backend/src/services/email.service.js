// src/services/email.service.js
const nodemailer = require('nodemailer');

// Create transporter - uses Gmail SMTP when credentials are provided
function createTransporter() {
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS &&
        process.env.EMAIL_USER !== 'your_gmail@gmail.com') {
        return nodemailer.createTransporter({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }
    // If no credentials, return null (will log instead of send)
    return null;
}

function formatDate(date, time) {
    const dt = new Date(`${date}T${time}:00`);
    return dt.toLocaleString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

async function sendEmail(to, subject, htmlContent) {
    const transporter = createTransporter();

    if (!transporter) {
        console.log('📧 [EMAIL MOCK] To:', to);
        console.log('📧 [EMAIL MOCK] Subject:', subject);
        console.log('📧 [EMAIL MOCK] (Add EMAIL_USER and EMAIL_PASS to .env to send real emails)');
        return;
    }

    await transporter.sendMail({
        from: `"College Events Portal" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html: htmlContent
    });
    console.log(`📧 Email sent to: ${to} — Subject: ${subject}`);
}

// ─────────────────────────────────────────────
//  Email Templates
// ─────────────────────────────────────────────

async function sendRegistrationConfirmation(email, name, event) {
    const subject = `✅ Registration Confirmed: ${event.title}`;
    const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#f9f9f9;border-radius:12px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#667eea,#764ba2);padding:30px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:24px;">🎉 Registration Confirmed!</h1>
      </div>
      <div style="padding:30px;">
        <p style="font-size:16px;">Hi <strong>${name}</strong>,</p>
        <p>You have successfully registered for the following event:</p>
        <div style="background:#fff;border-left:4px solid #667eea;padding:20px;border-radius:8px;margin:20px 0;">
          <h2 style="color:#333;margin:0 0 10px;">${event.title}</h2>
          <p style="margin:5px 0;"><strong>📅 Date & Time:</strong> ${formatDate(event.date, event.time)}</p>
          <p style="margin:5px 0;"><strong>📍 Venue:</strong> ${event.venue}</p>
          <p style="margin:5px 0;"><strong>🏫 College:</strong> ${event.collegeName}</p>
          <p style="margin:5px 0;"><strong>🏷️ Category:</strong> ${event.category}</p>
          ${event.description ? `<p style="margin:10px 0;color:#555;">${event.description}</p>` : ''}
        </div>
        <p style="color:#555;">You will receive a reminder <strong>1 day before</strong> and <strong>3 hours before</strong> the event starts.</p>
        <p style="color:#888;font-size:13px;">If you did not register for this event, please ignore this email.</p>
      </div>
      <div style="background:#333;color:#aaa;text-align:center;padding:15px;font-size:12px;">
        College Events Portal · Sent automatically · Do not reply
      </div>
    </div>
  `;
    await sendEmail(email, subject, html);
}

async function sendOneDayAlert(email, name, event) {
    const subject = `⏰ Event Tomorrow: ${event.title}`;
    const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#f9f9f9;border-radius:12px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#f7971e,#ffd200);padding:30px;text-align:center;">
        <h1 style="color:#333;margin:0;font-size:24px;">⏰ Event Tomorrow!</h1>
      </div>
      <div style="padding:30px;">
        <p style="font-size:16px;">Hi <strong>${name}</strong>,</p>
        <p>This is a reminder that your registered event is <strong>tomorrow</strong>!</p>
        <div style="background:#fff;border-left:4px solid #f7971e;padding:20px;border-radius:8px;margin:20px 0;">
          <h2 style="color:#333;margin:0 0 10px;">${event.title}</h2>
          <p style="margin:5px 0;"><strong>📅 Date & Time:</strong> ${formatDate(event.date, event.time)}</p>
          <p style="margin:5px 0;"><strong>📍 Venue:</strong> ${event.venue}</p>
          <p style="margin:5px 0;"><strong>🏫 College:</strong> ${event.collegeName}</p>
        </div>
        <p style="color:#555;">Don't forget to carry your college ID card. Be there on time!</p>
      </div>
      <div style="background:#333;color:#aaa;text-align:center;padding:15px;font-size:12px;">
        College Events Portal · Reminder sent automatically
      </div>
    </div>
  `;
    await sendEmail(email, subject, html);
}

async function sendThreeHourAlert(email, name, event) {
    const subject = `🚀 Event in 3 Hours: ${event.title}`;
    const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#f9f9f9;border-radius:12px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#11998e,#38ef7d);padding:30px;text-align:center;">
        <h1 style="color:#fff;margin:0;font-size:24px;">🚀 Starting in 3 Hours!</h1>
      </div>
      <div style="padding:30px;">
        <p style="font-size:16px;">Hi <strong>${name}</strong>,</p>
        <p>Your event starts in <strong>3 hours</strong>. Get ready!</p>
        <div style="background:#fff;border-left:4px solid #11998e;padding:20px;border-radius:8px;margin:20px 0;">
          <h2 style="color:#333;margin:0 0 10px;">${event.title}</h2>
          <p style="margin:5px 0;"><strong>📅 Date & Time:</strong> ${formatDate(event.date, event.time)}</p>
          <p style="margin:5px 0;"><strong>📍 Venue:</strong> ${event.venue}</p>
          <p style="margin:5px 0;"><strong>🏫 College:</strong> ${event.collegeName}</p>
        </div>
        <p style="color:#d32f2f;font-weight:bold;">⚡ Head to the venue now to avoid missing out!</p>
      </div>
      <div style="background:#333;color:#aaa;text-align:center;padding:15px;font-size:12px;">
        College Events Portal · Reminder sent automatically
      </div>
    </div>
  `;
    await sendEmail(email, subject, html);
}

async function sendRatingRequest(email, name, event) {
    const subject = `⭐ Rate "${event.title}" - Share Your Feedback`;
    const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#f9f9f9;border-radius:12px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#a18cd1,#fbc2eb);padding:30px;text-align:center;">
        <h1 style="color:#333;margin:0;font-size:24px;">⭐ Share Your Experience!</h1>
      </div>
      <div style="padding:30px;">
        <p style="font-size:16px;">Hi <strong>${name}</strong>,</p>
        <p>Thank you for attending <strong>${event.title}</strong>!</p>
        <p>Please take a moment to rate the event and college infrastructure. Your feedback helps improve future events.</p>
        <div style="background:#fff;border-left:4px solid #a18cd1;padding:20px;border-radius:8px;margin:20px 0;">
          <p><strong>🏫 College:</strong> ${event.collegeName}</p>
          <p><strong>📅 Event Date:</strong> ${formatDate(event.date, event.time)}</p>
        </div>
        <p style="color:#555;">Log in to the <strong>College Events Portal</strong> and go to <em>My Registrations</em> to submit your rating.</p>
      </div>
      <div style="background:#333;color:#aaa;text-align:center;padding:15px;font-size:12px;">
        College Events Portal · Thank you for participating!
      </div>
    </div>
  `;
    await sendEmail(email, subject, html);
}

module.exports = {
    sendRegistrationConfirmation,
    sendOneDayAlert,
    sendThreeHourAlert,
    sendRatingRequest
};
