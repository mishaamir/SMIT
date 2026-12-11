const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const sendWelcomeEmail = require("../config/mailer");

function createAccessToken(student) {
    return jwt.sign(
        { userId: student._id, role: student.role, type: "access" },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" }
    );
}

async function registerStudent(req, res) {
    try {
        const { name, email, password, course } = req.body;
        const normalizedEmail = email.toLowerCase();

        const existingStudent = await Student.findOne({ email: normalizedEmail });
        if (existingStudent) {
            return res.status(409).json({ message: "Email is already registered" });
        }

        const student = await Student.create({
            name,
            email: normalizedEmail,
            password,
            course,
            role: "student"
        });

        // Email failure should not remove a successfully created account.
        let emailSent = true;
        try {
            await sendWelcomeEmail(student);
        } catch (error) {
            emailSent = false;
            console.error("Welcome email could not be sent:", error.message);
        }

        res.status(201).json({
            message: "Registration successful",
            emailSent,
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                course: student.course,
                profileImage: student.profileImage,
                role: student.role
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "Email is already registered" });
        }
        console.error("Registration error:", error.message);
        res.status(500).json({ message: "Unable to register student" });
    }
}

async function loginStudent(req, res) {
    try {
        const { email, password } = req.body;
        const student = await Student.findOne({
            email: email.toLowerCase()
        }).select("+password");

        if (!student || !(await student.comparePassword(password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const accessToken = createAccessToken(student);

        res.status(200).json({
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
                role: student.role
            }
        });
    } catch (error) {
        console.error("Login error:", error.message);
        res.status(500).json({ message: "Unable to log in" });
    }
}

module.exports = { registerStudent, loginStudent };
