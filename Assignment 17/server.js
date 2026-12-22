require("dotenv").config();

const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const Message = require("./models/Message");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const users = new Map();

app.use(express.static(path.join(__dirname, "public")));

function getRoomUsers(room) {
    return [...users.values()]
        .filter((user) => user.room === room)
        .map((user) => ({
            username: user.username,
            socketId: user.socketId
        }));
}

function updateRoomUsers(room) {
    io.to(room).emit("onlineUsers", getRoomUsers(room));
}

io.on("connection", (socket) => {
    console.log("Connected:", socket.id);

    socket.on("joinRoom", async (data) => {
        try {
            if (!data || typeof data.username !== "string") {
                socket.emit("chatError", "Please enter a valid username.");
                return;
            }

            const username = data.username.trim().slice(0, 30);
            const room = data.room;

            if (!username) {
                socket.emit("chatError", "Username is required.");
                return;
            }

            if (!["Class A", "Class B"].includes(room)) {
                socket.emit("chatError", "Please select a valid room.");
                return;
            }

            const oldUser = users.get(socket.id);

            if (oldUser) {
                socket.leave(oldUser.room);
                users.delete(socket.id);

                socket.to(oldUser.room).emit(
                    "notification",
                    `${oldUser.username} left ${oldUser.room}`
                );

                updateRoomUsers(oldUser.room);
            }

            socket.join(room);

            users.set(socket.id, {
                username: username,
                room: room,
                socketId: socket.id
            });

            const history = await Message.find({ room: room })
                .sort({ createdAt: 1 })
                .limit(200)
                .lean();

            socket.emit("joined", {
                username: username,
                room: room,
                history: history
            });

            socket.to(room).emit(
                "notification",
                `${username} joined ${room}`
            );

            updateRoomUsers(room);
        } catch (error) {
            console.error("Join room error:", error.message);
            socket.emit("chatError", "Unable to join the room. Please try again.");
        }
    });

    socket.on("chatMessage", async (messageText) => {
        try {
            const user = users.get(socket.id);

            if (!user || typeof messageText !== "string") {
                return;
            }

            const message = messageText.trim().slice(0, 500);

            if (!message) {
                return;
            }

            const savedMessage = await Message.create({
                username: user.username,
                message: message,
                room: user.room
            });

            io.to(user.room).emit("chatMessage", savedMessage);
        } catch (error) {
            console.error("Message save error:", error.message);
            socket.emit("chatError", "Message could not be saved. Please try again.");
        }
    });


    // Edit a message created by the current username in the current room.
    socket.on("editMessage", async ({ messageId, newText } = {}) => {
        try {
            const user = users.get(socket.id);
            if (!user || typeof messageId !== "string" || typeof newText !== "string") return;

            const text = newText.trim().slice(0, 500);
            if (!text) {
                socket.emit("chatError", "Message cannot be empty.");
                return;
            }

            const updated = await Message.findOneAndUpdate(
                { _id: messageId, username: user.username, room: user.room },
                { message: text, edited: true },
                { new: true, runValidators: true }
            ).lean();

            if (!updated) {
                socket.emit("chatError", "Message not found or you cannot edit it.");
                return;
            }
            io.to(user.room).emit("messageUpdated", updated);
        } catch (error) {
            console.error("Edit message error:", error.message);
            socket.emit("chatError", "Could not edit this message.");
        }
    });

    // Delete a message created by the current username in the current room.
    socket.on("deleteMessage", async (messageId) => {
        try {
            const user = users.get(socket.id);
            if (!user || typeof messageId !== "string") return;

            const deleted = await Message.findOneAndDelete({
                _id: messageId,
                username: user.username,
                room: user.room
            }).lean();

            if (!deleted) {
                socket.emit("chatError", "Message not found or you cannot delete it.");
                return;
            }
            io.to(user.room).emit("messageDeleted", messageId);
        } catch (error) {
            console.error("Delete message error:", error.message);
            socket.emit("chatError", "Could not delete this message.");
        }
    });

    socket.on("typing", (isTyping) => {
        const user = users.get(socket.id);
        if (!user) return;
        socket.to(user.room).emit("typing", {
            username: user.username,
            isTyping: Boolean(isTyping)
        });
    });

    socket.on("leaveRoom", () => {
        const user = users.get(socket.id);
        if (!user) return;
        socket.leave(user.room);
        users.delete(socket.id);
        socket.to(user.room).emit("notification", `${user.username} left ${user.room}`);
        updateRoomUsers(user.room);
        socket.emit("leftRoom");
    });

    socket.on("disconnect", () => {
        const user = users.get(socket.id);

        if (user) {
            users.delete(socket.id);

            io.to(user.room).emit(
                "notification",
                `${user.username} left ${user.room}`
            );

            updateRoomUsers(user.room);
        }

        console.log("Disconnected:", socket.id);
    });
});

async function startServer() {
    await connectDB();

    server.listen(PORT, () => {
        console.log(`ClassConnect is running at http://localhost:${PORT}`);
    });
}

startServer();
