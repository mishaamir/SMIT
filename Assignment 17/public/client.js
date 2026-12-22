const socket = io();

const welcomeScreen = document.getElementById("welcomeScreen");
const chatLayout = document.getElementById("chatLayout");
const joinForm = document.getElementById("joinForm");
const usernameInput = document.getElementById("username");
const roomSelect = document.getElementById("room");
const formError = document.getElementById("formError");

const messages = document.getElementById("messages");
const emptyChat = document.getElementById("emptyChat");
const onlineUsers = document.getElementById("onlineUsers");
const emptyMembers = document.getElementById("emptyMembers");
const messageInput = document.getElementById("messageInput");
const chatForm = document.getElementById("chatForm");
const sendButton = document.getElementById("sendButton");

let currentUser = null;
let messageTotal = 0;
let typingTimer = null;
const renderedMessages = new Map();

function showChat() {
    welcomeScreen.classList.add("hidden");
    chatLayout.classList.remove("hidden");
}

function showWelcome() {
    chatLayout.classList.add("hidden");
    welcomeScreen.classList.remove("hidden");
}

function updateMessageCount() {
    document.getElementById("messageCount").textContent =
        `${messageTotal} ${messageTotal === 1 ? "message" : "messages"}`;
}

function formatTime(dateValue) {
    return new Date(dateValue).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function addMessage(data) {
    emptyChat.classList.add("hidden");

    const isMine = currentUser && data.username === currentUser.username;
    const messageRow = document.createElement("div");
    messageRow.className = isMine ? "message-row mine" : "message-row";
    messageRow.dataset.messageId = data._id || "";

    const messageContent = document.createElement("div");
    messageContent.className = "message-content";
    const messageMeta = document.createElement("div");
    messageMeta.className = "message-meta";
    const name = document.createElement("strong");
    name.textContent = isMine ? "You" : data.username;
    const time = document.createElement("span");
    time.textContent = `${formatTime(data.createdAt || new Date())}${data.edited ? " · edited" : ""}`;
    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = data.message;
    messageMeta.append(name, time);
    messageContent.append(messageMeta, bubble);

    if (isMine && data._id) {
        const actions = document.createElement("div");
        actions.className = "message-actions";
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            const updatedText = prompt("Edit your message:", data.message);
            if (updatedText !== null && updatedText.trim()) {
                socket.emit("editMessage", { messageId: data._id, newText: updatedText });
            }
        });
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            if (confirm("Delete this message permanently?")) socket.emit("deleteMessage", data._id);
        });
        actions.append(editButton, deleteButton);
        messageContent.appendChild(actions);
    }

    messageRow.appendChild(messageContent);
    messages.appendChild(messageRow);
    if (data._id) renderedMessages.set(data._id, messageRow);
    messageTotal++;
    updateMessageCount();
    messages.scrollTop = messages.scrollHeight;
}

function addNotification(text) {
    emptyChat.classList.add("hidden");

    const notification = document.createElement("div");
    notification.className = "notification";
    notification.textContent = text;

    messages.appendChild(notification);
    messages.scrollTop = messages.scrollHeight;
}

function displayHistory(history) {
    messages.replaceChildren();
    renderedMessages.clear();
    messageTotal = 0;

    if (!history || history.length === 0) {
        emptyChat.classList.remove("hidden");
        messages.appendChild(emptyChat);
        updateMessageCount();
        return;
    }

    emptyChat.classList.add("hidden");

    history.forEach((message) => {
        addMessage(message);
    });

    messages.scrollTop = messages.scrollHeight;
}

function displayOnlineUsers(users) {
    onlineUsers.replaceChildren();
    document.getElementById("memberCount").textContent = users.length;
    emptyMembers.classList.toggle("hidden", users.length > 0);

    users.forEach((user) => {
        const item = document.createElement("li");
        const avatar = document.createElement("span");
        const details = document.createElement("span");
        const name = document.createElement("strong");
        const status = document.createElement("small");

        avatar.className = "member-avatar";
        avatar.textContent = user.username.charAt(0).toUpperCase();

        details.className = "member-details";
        name.textContent = user.username;
        status.textContent = "Active now";

        details.append(name, status);
        item.append(avatar, details);
        onlineUsers.appendChild(item);
    });
}

function joinSelectedRoom() {
    const username = usernameInput.value.trim();
    const room = roomSelect.value;

    if (!username) {
        formError.textContent = "Please enter your name.";
        return;
    }

    if (!socket.connected) {
        formError.textContent = "Connecting to server. Please try again.";
        return;
    }

    currentUser = { username: username, room: room };
    socket.emit("joinRoom", currentUser);
    formError.textContent = "";
}

joinForm.addEventListener("submit", (event) => {
    event.preventDefault();
    joinSelectedRoom();
});

socket.on("connect", () => {
    document.getElementById("connectionStatus").innerHTML =
        '<span class="status-dot"></span> Connected';

    if (currentUser) {
        socket.emit("joinRoom", currentUser);
    }
});

socket.on("disconnect", () => {
    document.getElementById("connectionStatus").innerHTML =
        '<span class="status-dot offline"></span> Reconnecting...';
    messageInput.disabled = true;
    sendButton.disabled = true;
});

socket.on("joined", (data) => {
    currentUser = {
        username: data.username,
        room: data.room
    };

    document.getElementById("currentRoom").textContent = data.room;
    document.getElementById("chatTitle").textContent = data.room;
    document.getElementById("profileName").textContent = data.username;
    document.getElementById("userAvatar").textContent =
        data.username.charAt(0).toUpperCase();

    displayHistory(data.history);
    showChat();

    messageInput.disabled = false;
    sendButton.disabled = false;
    messageInput.focus();
});

messageInput.addEventListener("input", () => {
    if (!currentUser || !socket.connected) return;
    socket.emit("typing", true);
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => socket.emit("typing", false), 900);
});

chatForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const message = messageInput.value.trim();

    if (!message || !currentUser || !socket.connected) {
        return;
    }

    socket.emit("chatMessage", message);
    messageInput.value = "";
    messageInput.focus();
});

socket.on("chatMessage", (data) => {
    addMessage(data);
});

socket.on("notification", (message) => {
    addNotification(message);
});

socket.on("messageUpdated", (data) => {
    const row = renderedMessages.get(data._id);
    if (!row) return;
    const bubble = row.querySelector(".message-bubble");
    const time = row.querySelector(".message-meta span");
    bubble.textContent = data.message;
    time.textContent = `${formatTime(data.updatedAt || new Date())} · edited`;
    const editButton = row.querySelector(".message-actions button");
    if (editButton) editButton.onclick = () => {
        const updatedText = prompt("Edit your message:", data.message);
        if (updatedText !== null && updatedText.trim()) {
            socket.emit("editMessage", { messageId: data._id, newText: updatedText });
        }
    };
});

socket.on("messageDeleted", (messageId) => {
    const row = renderedMessages.get(messageId);
    if (row) row.remove();
    renderedMessages.delete(messageId);
    messageTotal = Math.max(0, messageTotal - 1);
    updateMessageCount();
    if (messageTotal === 0 && messages.querySelectorAll(".message-row").length === 0) {
        emptyChat.classList.remove("hidden");
        messages.appendChild(emptyChat);
    }
});

socket.on("typing", ({ username, isTyping }) => {
    const indicator = document.getElementById("typingIndicator");
    indicator.textContent = isTyping ? `${username} is typing…` : "";
});

socket.on("onlineUsers", (users) => {
    displayOnlineUsers(users);
});

socket.on("chatError", (message) => {
    formError.textContent = message;
    setTimeout(() => { formError.textContent = ""; }, 3500);
});

document.getElementById("searchMessages").addEventListener("input", (event) => {
    const query = event.target.value.trim().toLowerCase();
    let visible = 0;
    messages.querySelectorAll(".message-row").forEach((row) => {
        const match = row.textContent.toLowerCase().includes(query);
        row.classList.toggle("hidden", !match);
        if (match) visible++;
    });
    document.getElementById("searchStatus").textContent = query ? `${visible} found` : "";
});

document.getElementById("leaveButton").addEventListener("click", () => {
    socket.emit("leaveRoom");
    currentUser = null;

    messages.replaceChildren(emptyChat);
    renderedMessages.clear();
    document.getElementById("searchMessages").value = "";
    document.getElementById("searchStatus").textContent = "";
    document.getElementById("typingIndicator").textContent = "";
    onlineUsers.replaceChildren();
    messageTotal = 0;
    updateMessageCount();

    messageInput.value = "";
    messageInput.disabled = true;
    sendButton.disabled = true;

    showWelcome();
});
