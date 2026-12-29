
const Student = require("../models/Student");

const {
    uploadImage,
    deleteImage
} = require("../config/cloudinary");


// Get My Profile
async function getMyProfile(req, res) {
    try {
        const student = await Student.findById(req.user.id)
            .select("-password");

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            student
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to get profile"
        });
    }
}


// Update Profile Image
async function updateProfileImage(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image"
            });
        }

        const student = await Student.findById(req.user.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const result = await uploadImage(req.file.buffer);

        student.profileImage = result.secure_url;

        await student.save();

        res.json({
            message: "Profile picture updated successfully",
            profileImage: student.profileImage
        });

    } catch (error) {

        console.error("Image upload error:", error.message);

        res.status(500).json({
            message: "Unable to upload profile picture"
        });
    }
}


// Update Profile
async function updateProfile(req, res) {
    try {
        const name = typeof req.body.name === "string"
            ? req.body.name.trim()
            : "";

        const course = typeof req.body.course === "string"
            ? req.body.course.trim()
            : "";

        if (name.length < 2 || name.length > 60) {
            return res.status(400).json({
                message: "Name must be between 2 and 60 characters"
            });
        }

        if (!course || course.length > 100) {
            return res.status(400).json({
                message: "Please enter a valid course (maximum 100 characters)"
            });
        }

        const student = await Student.findByIdAndUpdate(
            req.user.id,
            { name, course },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Profile updated successfully",
            student
        });

    } catch (error) {

        console.error("Profile update error:", error.message);

        res.status(500).json({
            message: "Unable to update profile"
        });
    }
}


// Remove Profile Image
async function removeProfileImage(req, res) {
    try {
        const student = await Student.findById(req.user.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        if (!student.profileImage) {
            return res.status(400).json({
                message: "No profile picture to remove"
            });
        }

        const oldImageUrl = student.profileImage;

        student.profileImage = null;

        await student.save();

        try {
            await deleteImage(oldImageUrl);

        } catch (error) {

            console.error("Cloudinary delete error:", error.message);
        }

        res.json({
            message: "Profile picture removed successfully",
            profileImage: null
        });

    } catch (error) {

        console.error("Remove image error:", error.message);

        res.status(500).json({
            message: "Unable to remove profile picture"
        });
    }
}

module.exports = {
    getMyProfile,
    updateProfileImage,
    updateProfile,
    removeProfileImage
};
