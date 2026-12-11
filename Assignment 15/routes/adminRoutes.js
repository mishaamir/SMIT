const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const {
    getAllStudents,
    deleteStudent
} = require("../controllers/adminController");

const router = express.Router();

router.get("/students", authenticateToken, allowRoles("admin"), getAllStudents);
router.delete("/students/:id", authenticateToken, allowRoles("admin"), deleteStudent);

module.exports = router;
