const transporter = require("../utils/mailer");

exports.submitContactForm = async (req, res) => {
    try {
        const body = req.body;

        // Normalise field names – contact form + career form
        const name = body.name || body.Name || body["Full Name"];
        const email = body.email || body.Email;
        const phone = body.phone || body.Phone;
        const subject = body._subject || body.subject || body.Subject;
        
        // Message can come from 'message', 'Message', or 'Cover Note'
        const message = body.message || body.Message || body["Cover Note"];

        // Career-specific fields
        const location = body["Current Location"];
        const experience = body.Experience;
        const resumeLink = body["Resume Link"];

        // Log what we received
        console.log("📩 Received:", { name, email, phone, subject, message, location, experience, resumeLink });

        // Validate – name, email, and message are required for both forms
        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields (name, email, message)."
            });
        }

        // Determine recipient based on subject
        let recipient = process.env.CLIENT_EMAIL || "hosapetv@gmail.com";
        let emailSubject = `New Contact Form - ${subject || "Website Inquiry"}`;
        
        if (subject && subject.includes("Application for")) {
            recipient = process.env.HIRING_EMAIL || "hosapetv@gmail.com";
            emailSubject = subject;
        }

        // Build the email body
        let htmlContent = `
            <h2>${emailSubject}</h2>
            <hr>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone || "Not Provided"}</p>
            <p><strong>Subject:</strong> ${subject || "Not Provided"}</p>
        `;

        // Add career-specific fields if they exist
        if (location) htmlContent += `<p><strong>Current Location:</strong> ${location}</p>`;
        if (experience) htmlContent += `<p><strong>Experience:</strong> ${experience}</p>`;
        if (resumeLink) htmlContent += `<p><strong>Resume Link:</strong> <a href="${resumeLink}">${resumeLink}</a></p>`;

        htmlContent += `
            <hr>
            <p><strong>Message:</strong></p>
            <p>${message}</p>
        `;

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: recipient,
            subject: emailSubject,
            html: htmlContent
        });

        res.status(200).json({
            success: true,
            message: "Email sent successfully."
        });

    } catch (error) {
        console.error("❌ Email error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to send email.",
            error: error.message
        });
    }
};