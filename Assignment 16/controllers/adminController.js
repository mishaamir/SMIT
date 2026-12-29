
const Student = require("../models/Student");


// Get All Students
async function getAllStudents(req, res) {
    try {
        const students = await Student.find().select("-password");

        res.json({
            count: students.length,
            students
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to get students"
        });
    }
}


// Delete Student
async function deleteStudent(req, res) {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student deleted successfully"
        });

    } catch (error) {

        res.status(400).json({
            message: "Invalid student ID"
        });
    }
}

module.exports = {
    getAllStudents,
    deleteStudent
};
