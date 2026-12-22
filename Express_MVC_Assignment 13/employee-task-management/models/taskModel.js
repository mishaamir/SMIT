let tasks = require("../data/tasks");

function findAll() {
    return tasks;
}

function findById(id) {
    return tasks.find(task => task.id === id);
}

function create(data) {
    const task = {
        id: tasks.length ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
        ...data
    };
    tasks.push(task);
    return task;
}

function update(id, data) {
    const task = findById(id);
    if (!task) return null;
    Object.assign(task, data);
    return task;
}

function remove(id) {
    const index = tasks.findIndex(task => task.id === id);
    if (index === -1) return false;
    tasks.splice(index, 1);
    return true;
}

function filterBy(field, value) {
    return tasks.filter(task => task[field].toLowerCase() === value.toLowerCase());
}

function getSummary() {
    return {
        total: tasks.length,
        pending: tasks.filter(t => t.status === "Pending").length,
        inProgress: tasks.filter(t => t.status === "In Progress").length,
        completed: tasks.filter(t => t.status === "Completed").length
    };
}

function getOverdue() {
    const today = new Date().toISOString().slice(0, 10);
    return tasks.filter(t => t.dueDate < today && t.status !== "Completed");
}

module.exports = { findAll, findById, create, update, remove, filterBy, getSummary, getOverdue };
