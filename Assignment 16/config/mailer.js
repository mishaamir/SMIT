const nodemailer = require("nodemailer");

function getTransporter() {
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT || 587),
        secure: Number(process.env.EMAIL_PORT) === 465,
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
}

async function sendVerificationEmail(student, token) {
    const link = `${process.env.APP_URL || "http://localhost:5000"}/api/auth/verify/${token}`;
    await getTransporter().sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: student.email,
        subject: "Verify your CampusFlow account",
        html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>Hello ${student.name},</h2><p>Please verify your CampusFlow account by clicking the button below. This link expires in 15 minutes.</p><p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#4f46e5;color:white;text-decoration:none;border-radius:6px">Verify email</a></p><p>If you did not create this account, ignore this email.</p></div>`
    });
}

async function sendResetEmail(student, token) {
    const link = `${process.env.APP_URL || "http://localhost:5000"}/?resetToken=${token}`;
    await getTransporter().sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: student.email,
        subject: "Reset your CampusFlow password",
        html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>Hello ${student.name},</h2><p>Use the button below to open the password reset page. This link expires in 15 minutes.</p><p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#4f46e5;color:white;text-decoration:none;border-radius:6px">Reset password</a></p><p>If you did not request this, ignore this email.</p></div>`
    });
}

module.exports = { sendVerificationEmail, sendResetEmail };
