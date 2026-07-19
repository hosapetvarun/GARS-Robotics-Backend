const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // Use STARTTLS
    requireTLS: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
    tls: {
        rejectUnauthorized: false,
    },
});

// Verify SMTP connection when the server starts
transporter.verify((error) => {
    if (error) {
        console.error("❌ Mail Error:", error);
    } else {
        console.log("✅ Gmail SMTP Connected");
    }
});

module.exports = transporter;