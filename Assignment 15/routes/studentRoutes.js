const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
    getMyProfile,
    updateProfileImage,
    updateProfile,
    removeProfileImage
} = require("../controllers/studentController");

const router = express.Router();

router.get("/profile", authenticateToken, getMyProfile);
router.patch("/profile", authenticateToken, updateProfile);
router.patch("/profile-image", authenticateToken, upload.single("profileImage"), updateProfileImage);
router.delete("/profile-image", authenticateToken, removeProfileImage);

module.exports = router;