const Task = require("../models/taskModel");

const priorities = ["Low", "Medium", "High"];
const statuses = ["Pending", "In Progress", "Completed"];

function validTask(data) {
    return data.title && data.description && data.assignedTo &&
        priorities.includes(data.priority) && statuses.includes(data.status) &&
        /^\d{4}-\d{2}-\d{2}$/.test(data.dueDate || "");
}

function getTasks(req, res) {
    res.status(200).json({ success: true, data: Task.findAll() });
}

function getTask(req, res) {
    const task = Task.findById(Number(req.params.id));
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.status(200).json({ data: task });
}

function createTask(req, res) {
    if (!validTask(req.body)) {
        return res.status(400).json({ message: "All fields are required. Check priority, status and dueDate." });
    }
    const task = Task.create(req.body);
    res.status(201).json({ message: "Task created", data: task });
}

function replaceTask(req, res) {
    if (!validTask(req.body)) {
        return res.status(400).json({ message: "Provide all valid task fields" });
    }
    const task = Task.update(Number(req.params.id), req.body);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.status(200).json({ message: "Task updated", data: task });
}

function updateTask(req, res) {
    const allowed = ["title", "description", "assignedTo", "priority", "status", "dueDate"];
    const data = {};
    allowed.forEach(field => {
        if (req.body[field] !== undefined) data[field] = req.body[field];
    });
    if (Object.keys(data).length === 0) {
        return res.status(400).json({ message: "Provide at least one field to update" });
    }
    if ((data.priority && !priorities.includes(data.priority)) ||
        (data.status && !statuses.includes(data.status)) ||
        (data.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate))) {
        return res.status(400).json({ message: "Invalid priority, status or dueDate" });
    }
    const task = Task.update(Number(req.params.id), data);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.status(200).json({ message: "Task partially updated", data: task });
}

function deleteTask(req, res) {
    if (!Task.remove(Number(req.params.id))) {
        return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json({ message: "Task deleted successfully" });
}

function filterStatus(req, res) {
    const status = statuses.find(s => s.toLowerCase() === req.params.status.toLowerCase());
    if (!status) return res.status(400).json({ message: "Invalid status" });
    res.status(200).json({ data: Task.filterBy("status", status) });
}

function filterPriority(req, res) {
    const priority = priorities.find(p => p.toLowerCase() === req.params.priority.toLowerCase());
    if (!priority) return res.status(400).json({ message: "Invalid priority" });
    res.status(200).json({ data: Task.filterBy("priority", priority) });
}

function taskSummary(req, res) {
    res.status(200).json({ data: Task.getSummary() });
}

function employeeTasks(req, res) {
    res.status(200).json({ data: Task.filterBy("assignedTo", req.params.name) });
}

function overdueTasks(req, res) {
    res.status(200).json({ data: Task.getOverdue() });
}

module.exports = { getTasks, getTask, createTask, replaceTask, updateTask, deleteTask,
    filterStatus, filterPriority, taskSummary, employeeTasks, overdueTasks };
