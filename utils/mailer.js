const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "smtp-relay.brevo.com",
    port: 587,
    secure: false,
    auth: {
        user: "b28126001@smtp-brevo.com",
        pass: "7LB0Xv5j1tRNTZpQ"
    },
    tls: {
        rejectUnauthorized: false
    }
});

// Verify SMTP connection when the server starts
transporter.verify((error, success) => {
    if (error) {
        console.error("❌ Brevo SMTP Error:", error);
    } else {
        console.log("✅ Brevo SMTP Connected");
    }
});

module.exports = transporter;