const express = require("express");
const router = express.Router();
const controller = require("../controllers/taskController");

router.get("/summary", controller.taskSummary);
router.get("/overdue", controller.overdueTasks);
router.get("/employee/:name", controller.employeeTasks);
router.get("/status/:status", controller.filterStatus);
router.get("/priority/:priority", controller.filterPriority);
router.get("/", controller.getTasks);
router.get("/:id", controller.getTask);
router.post("/", controller.createTask);
router.put("/:id", controller.replaceTask);
router.patch("/:id", controller.updateTask);
router.delete("/:id", controller.deleteTask);

module.exports = router;
