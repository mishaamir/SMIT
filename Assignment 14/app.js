const express = require("express");
const path = require("path");
const bookRoutes = require("./routes/bookRoutes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/books", bookRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;