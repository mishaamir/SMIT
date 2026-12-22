# ClassConnect – Assignment 17

A beginner-friendly real-time chat application built with Node.js, Express, Socket.IO and MongoDB Atlas.

## Features

- Username-based room joining
- Class A and Class B chat rooms
- Real-time messaging with Socket.IO
- MongoDB message storage
- Previous messages loaded in chronological order
- Separate chat history for each room
- Online users list
- Join and leave notifications
- Responsive chat interface
- Messages remain saved after page refresh or server restart

## Project structure

```text
ClassConnect/
│
├── config/
│   └── db.js
│
├── models/
│   └── Message.js
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── client.js
│
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Requirements

- Node.js installed
- MongoDB Atlas account or a local MongoDB database
- VS Code

## Setup

### 1. Open the project folder

Open `ClassConnect` in VS Code.

### 2. Install packages

Open the VS Code terminal and run:

```bash
npm install
```

### 3. Create the environment file

Create a file named `.env` in the main project folder.

Copy the content from `.env.example` and add your MongoDB connection string:

```env
PORT=3000
MONGODB_URI=your_mongodb_atlas_connection_string
```

Replace the example value with your own MongoDB Atlas connection string. Do not share your `.env` file or upload it to GitHub.

### 4. Start the server

```bash
npm start
```

For development with automatic restart:

```bash
npm run dev
```

### 5. Open the application

Visit:

```text
http://localhost:3000
```

Open the application in multiple browser tabs to test real-time messaging.

## Database

The application creates a MongoDB collection named `messages` when the first message is saved.

Each document contains:

- `username`
- `message`
- `room`
- `createdAt`
- `updatedAt`

The `room` field keeps Class A and Class B messages separate. Messages are retrieved in ascending date/time order.

## Testing checklist

1. Open the application in three browser tabs.
2. Join Tab 1 as Ali in Class A.
3. Join Tab 2 as Ahmed in Class A.
4. Join Tab 3 as Sara in Class B.
5. Send a message from Ali.
6. Verify Ahmed receives the message.
7. Verify Sara does not receive the Class A message.
8. Check the online users list in each room.
9. Refresh a tab and verify its room history loads again.
10. Restart the server and verify saved messages are still available.
11. Check the `messages` collection in MongoDB Atlas.
12. Switch a user to another room and check the join/leave notifications.

## Submission screenshots

Take screenshots of:

1. Class A real-time conversation in two browser tabs.
2. Class B showing its separate conversation.
3. Online users and join/leave notifications.
4. MongoDB Atlas `messages` collection.
5. Previous chat history after refreshing the page.

## Important

This project is an extension of the Socket.IO lecture application. It keeps the lecture's main concepts (`connection`, `joinRoom`, `chatMessage`, `notification`, `onlineUsers` and room-based broadcasting) and adds database storage and chat history.
