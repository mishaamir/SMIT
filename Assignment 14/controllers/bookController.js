const mongoose = require("mongoose");
const Book = require("../models/bookModel");

function checkBookId(req, res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid book ID"
        });
    }

    next();
}

async function getBooks(req, res, next) {
    try {
        const books = await Book.find();

        res.status(200).json({
            success: true,
            message: "Books retrieved successfully",
            data: books
        });
    } catch (error) {
        next(error);
    }
}

async function getBook(req, res, next) {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Book retrieved successfully",
            data: book
        });
    } catch (error) {
        next(error);
    }
}

async function createBook(req, res, next) {
    try {
        const { title, author, category, publishedYear, available } = req.body;

        if (!title || !author || !category || publishedYear === undefined) {
            return res.status(400).json({
                success: false,
                message: "title, author, category and publishedYear are required"
            });
        }

        const book = await Book.create({
            title,
            author,
            category,
            publishedYear,
            available
        });

        res.status(201).json({
            success: true,
            message: "Book created successfully",
            data: book
        });
    } catch (error) {
        next(error);
    }
}

async function replaceBook(req, res, next) {
    try {
        const { title, author, category, publishedYear, available } = req.body;

        if (!title || !author || !category || publishedYear === undefined) {
            return res.status(400).json({
                success: false,
                message: "PUT requires title, author, category and publishedYear"
            });
        }

        const replacement = {
            title,
            author,
            category,
            publishedYear,
            available: available === undefined ? true : available
        };

        const book = await Book.findOneAndReplace(
            { _id: req.params.id },
            replacement,
            { new: true, runValidators: true }
        );

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Book replaced successfully",
            data: book
        });
    } catch (error) {
        next(error);
    }
}

async function updateBook(req, res, next) {
    try {
        const allowedFields = ["title", "author", "category", "publishedYear", "available"];
        const receivedFields = Object.keys(req.body);
        const invalidFields = receivedFields.filter(field => !allowedFields.includes(field));

        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Invalid field(s): ${invalidFields.join(", ")}`
            });
        }

        if (receivedFields.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide at least one field to update"
            });
        }

        const book = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Book updated successfully",
            data: book
        });
    } catch (error) {
        next(error);
    }
}

async function deleteBook(req, res, next) {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Book deleted successfully",
            data: book
        });
    } catch (error) {
        next(error);
    }
}

async function searchBooks(req, res, next) {
    try {
        const title = req.query.title;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Provide a title query, for example: /api/books/search?title=Node"
            });
        }

        const books = await Book.find({
            title: { $regex: title.trim(), $options: "i" }
        });

        res.status(200).json({
            success: true,
            message: "Search completed successfully",
            data: books
        });
    } catch (error) {
        next(error);
    }
}

async function getAvailableBooks(req, res, next) {
    try {
        const books = await Book.find({ available: true });

        res.status(200).json({
            success: true,
            message: "Available books retrieved successfully",
            data: books
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    checkBookId,
    getBooks,
    getBook,
    createBook,
    replaceBook,
    updateBook,
    deleteBook,
    searchBooks,
    getAvailableBooks
};