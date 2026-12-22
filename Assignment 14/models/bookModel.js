const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Book title is required"],
            trim: true
        },
        author: {
            type: String,
            required: [true, "Book author is required"],
            trim: true
        },
        category: {
            type: String,
            required: [true, "Book category is required"],
            trim: true
        },
        publishedYear: {
            type: Number,
            required: [true, "Published year is required"],
            min: [1, "Published year must be a valid year"],
            max: [new Date().getFullYear(), "Published year cannot be in the future"]
        },
        available: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

module.exports = mongoose.model("Book", bookSchema);