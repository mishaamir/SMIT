
require("dotenv").config();

const connectDB = require("./config/db");
const Student = require("./models/Student");


async function seedAdmin() {
    try {
        await connectDB();

        const email = process.env.ADMIN_EMAIL.toLowerCase();

        const existingAdmin = await Student.findOne({ email });


        if (existingAdmin) {

            existingAdmin.password = process.env.ADMIN_PASSWORD;
            existingAdmin.isVerified = true;

            await existingAdmin.save();

            console.log("Admin password updated successfully");

        } else {

            await Student.create({
                name: process.env.ADMIN_NAME,
                email,
                password: process.env.ADMIN_PASSWORD,
                course: "Administration",
                role: "admin",
                isVerified: true
            });

            console.log("Admin account created");
        }

    } catch (error) {

        console.error("Admin seed failed:", error.message);

    } finally {

        const mongoose = require("mongoose");

        await mongoose.disconnect();
    }
}


seedAdmin();
