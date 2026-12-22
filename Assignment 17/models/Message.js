const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        maxlength: 30
    },
    message: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    },
    edited: {
        type: Boolean,
        default: false
    },
    room: {
        type: String,
        required: true,
        enum: ["Class A", "Class B"]
    }
}, {
    timestamps: true
});

messageSchema.index({ room: 1, createdAt: 1 });

module.exports = mongoose.model("Message", messageSchema);
