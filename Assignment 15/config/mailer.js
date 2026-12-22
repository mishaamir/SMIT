const nodemailer = require("nodemailer");

async function sendWelcomeEmail(student) {
    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT || 587),
        secure: Number(process.env.EMAIL_PORT) === 465,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: student.email,
        subject: "Welcome to Student Portal",
        text: `Hello ${student.name},

Your Student Portal account has been created successfully.
Course: ${student.course}

Welcome to the Student Portal!

Regards,
Student Portal Team`
    });
}

module.exports = sendWelcomeEmail;
