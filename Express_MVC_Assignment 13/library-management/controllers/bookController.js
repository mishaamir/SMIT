const Book = require("../models/bookModel");

function validBook(data) {
    return data.title && data.author && data.category &&
        Number.isInteger(Number(data.publishedYear)) &&
        Number(data.publishedYear) > 0 && typeof data.available === "boolean";
}

function getBooks(req, res) {
    res.status(200).json({ success: true, data: Book.findAll() });
}

function getBook(req, res) {
    const book = Book.findById(Number(req.params.id));
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.status(200).json({ data: book });
}

function createBook(req, res) {
    if (!validBook(req.body)) {
        return res.status(400).json({ message: "All fields are required and available must be true or false" });
    }
    const book = Book.create({
        ...req.body,
        publishedYear: Number(req.body.publishedYear)
    });
    res.status(201).json({ message: "Book created", data: book });
}

function replaceBook(req, res) {
    if (!validBook(req.body)) {
        return res.status(400).json({ message: "Provide all valid book fields" });
    }
    const book = Book.update(Number(req.params.id), {
        ...req.body,
        publishedYear: Number(req.body.publishedYear)
    });
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.status(200).json({ message: "Book updated", data: book });
}

function updateBook(req, res) {
    const allowed = ["title", "author", "category", "publishedYear", "available"];
    const data = {};
    allowed.forEach(field => {
        if (req.body[field] !== undefined) data[field] = req.body[field];
    });
    if (Object.keys(data).length === 0) {
        return res.status(400).json({ message: "Provide at least one field to update" });
    }
    if ((data.publishedYear !== undefined && (!Number.isInteger(Number(data.publishedYear)) || Number(data.publishedYear) <= 0)) ||
        (data.available !== undefined && typeof data.available !== "boolean")) {
        return res.status(400).json({ message: "Invalid publishedYear or available value" });
    }
    if (data.publishedYear !== undefined) data.publishedYear = Number(data.publishedYear);
    const book = Book.update(Number(req.params.id), data);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.status(200).json({ message: "Book partially updated", data: book });
}

function deleteBook(req, res) {
    if (!Book.remove(Number(req.params.id))) {
        return res.status(404).json({ message: "Book not found" });
    }
    res.status(200).json({ message: "Book deleted successfully" });
}

function searchBooks(req, res) {
    const title = req.query.title;
    if (!title) return res.status(400).json({ message: "Enter title in query string" });
    res.status(200).json({ data: Book.search(title) });
}

function getAvailableBooks(req, res) {
    res.status(200).json({ data: Book.availableBooks() });
}

module.exports = { getBooks, getBook, createBook, replaceBook, updateBook, deleteBook, searchBooks, getAvailableBooks };
