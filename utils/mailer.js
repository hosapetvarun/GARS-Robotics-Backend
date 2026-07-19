const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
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