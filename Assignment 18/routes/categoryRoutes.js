const express = require("express");
const { Category, Product } = require("../models");

const router = express.Router();

// Create a category
router.post("/", async (req, res, next) => {
    try {
        const name = typeof req.body.name === "string" ? req.body.name.trim() : "";

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        const category = await Category.create({ name });

        res.status(201).json({
            success: true,
            message: "Category created successfully.",
            data: category
        });
    } catch (error) {
        next(error);
    }
});

// Get all categories with product counts
router.get("/", async (req, res, next) => {
    try {
        const categories = await Category.findAll({
            include: [{
                model: Product,
                as: "products",
                attributes: ["id"]
            }],
            order: [["name", "ASC"]]
        });

        const data = categories.map(category => ({
            id: category.id,
            name: category.name,
            productCount: category.products.length
        }));

        res.json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
