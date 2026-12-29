
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const Student = require("../models/Student");
const { uploadImage } = require("../config/cloudinary");
const {
    sendVerificationEmail,
    sendResetEmail
} = require("../config/mailer");


function createAccessToken(student) {
    return jwt.sign(
        {
            userId: student._id,
            role: student.role,
            type: "access"
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" }
    );
}


function makeToken() {
    const token = crypto.randomBytes(32).toString("hex");

    return {
        token,
        hash: crypto.createHash("sha256").update(token).digest("hex")
    };
}


async function registerStudent(req, res) {
    try {
        const { name, email, password, course } = req.body;

        if (!req.file) {
            return res.status(400).json({
                message: "Profile image is required"
            });
        }

        if (!name || !email || !password || !course) {
            return res.status(400).json({
                message: "Name, email, password and course are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (await Student.findOne({ email: normalizedEmail })) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const image = await uploadImage(req.file.buffer);
        const verification = makeToken();

        const student = await Student.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
            course: course.trim(),
            profileImage: image.secure_url,
            role: "student",
            isVerified: false,
            verificationToken: verification.hash,
            verificationTokenExpiry: new Date(Date.now() + 15 * 60 * 1000)
        });

        let emailSent = true;

        try {
            await sendVerificationEmail(student, verification.token);
        } catch (error) {
            emailSent = false;
            console.error("Verification email error:", error.message);
        }

        return res.status(201).json({
            message: "Registration successful. Please verify your email before login.",
            emailSent,
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                course: student.course,
                profileImage: student.profileImage,
                isVerified: student.isVerified
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Unable to register student"
        });
    }
}


async function verifyEmail(req, res) {
    try {
        const tokenHash = crypto
            .createHash("sha256")
            .update(req.params.token)
            .digest("hex");

        const student = await Student.findOne({
            verificationToken: tokenHash,
            verificationTokenExpiry: { $gt: new Date() },
            isVerified: false
        }).select("+verificationToken +verificationTokenExpiry");

        if (!student) {
            return res.status(400).json({
                message: "Invalid or expired verification token"
            });
        }

        student.isVerified = true;
        student.verificationToken = undefined;
        student.verificationTokenExpiry = undefined;

        await student.save();

        return res.status(200).json({
            message: "Email verified successfully. You can now log in."
        });

    } catch (error) {
        console.error("Verification error:", error.message);

        return res.status(500).json({
            message: "Unable to verify email"
        });
    }
}


async function loginStudent(req, res) {
    try {
        const { email, password } = req.body;

        const student = await Student.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!student || !(await student.comparePassword(password))) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (student.role !== "admin" && !student.isVerified) {
            return res.status(403).json({
                message: "Please verify your email before logging in"
            });
        }

        const accessToken = createAccessToken(student);

        return res.status(200).json({
            message: "Login successful",
            accessToken,
            tokenType: "Bearer",
            expiresIn: "15m",
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                course: student.course,
                profileImage: student.profileImage,
                role: student.role,
                isVerified: student.isVerified
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Unable to log in"
        });
    }
}


async function forgotPassword(req, res) {
    const genericMessage =
        "If an account with that email exists, a password reset link has been sent.";

    try {
        const email = String(req.body.email || "").trim().toLowerCase();

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const student = await Student.findOne({ email });

        if (student) {
            const reset = makeToken();

            student.resetPasswordToken = reset.hash;
            student.resetPasswordExpiry = new Date(Date.now() + 15 * 60 * 1000);

            await student.save();

            try {
                await sendResetEmail(student, reset.token);
            } catch (error) {
                console.error("Reset email error:", error.message);
            }
        }

        return res.status(200).json({
            message: genericMessage
        });

    } catch (error) {
        console.error("Forgot password error:", error.message);

        return res.status(200).json({
            message: genericMessage
        });
    }
}


async function resetPassword(req, res) {
    try {
        const { newPassword } = req.body;

        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must be at least 8 characters"
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(req.params.token)
            .digest("hex");

        const student = await Student.findOne({
            resetPasswordToken: tokenHash,
            resetPasswordExpiry: { $gt: new Date() }
        }).select("+resetPasswordToken +resetPasswordExpiry +password");

        if (!student) {
            return res.status(400).json({
                message: "Invalid or expired reset token"
            });
        }

        student.password = newPassword;
        student.resetPasswordToken = undefined;
        student.resetPasswordExpiry = undefined;

        await student.save();

        return res.status(200).json({
            message: "Password reset successfully"
        });

    } catch (error) {
        console.error("Reset password error:", error.message);

        return res.status(500).json({
            message: "Unable to reset password"
        });
    }
}


module.exports = {
    registerStudent,
    verifyEmail,
    loginStudent,
    forgotPassword,
    resetPassword
};
