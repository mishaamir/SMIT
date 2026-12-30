require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { sequelize } = require("./models");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Inventory Management API is running."
    });
});

app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found."
    });
});

app.use(errorHandler);

const PORT = process.env.PORT || 4000;

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log("PostgreSQL connected successfully.");

        await sequelize.sync();
        console.log("Database tables synchronized.");

        app.listen(PORT, () => {
            console.log(`Inventory app running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Unable to start application:", error.message);
        process.exit(1);
    }
}

startServer();
