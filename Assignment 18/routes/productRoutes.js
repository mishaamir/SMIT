const express = require("express");
const { Op } = require("sequelize");
const { Product, Category } = require("../models");

const router = express.Router();

function validateProductInput(body, isUpdate = false) {
    const errors = [];

    if (!isUpdate || body.name !== undefined) {
        if (typeof body.name !== "string" || !body.name.trim()) {
            errors.push("Product name is required.");
        }
    }

    if (!isUpdate || body.price !== undefined) {
        if (body.price === "" || body.price === undefined ||
            !Number.isFinite(Number(body.price)) || Number(body.price) < 0) {
            errors.push("Price must be a valid non-negative number.");
        }
    }

    if (!isUpdate || body.quantity !== undefined) {
        if (body.quantity === "" || body.quantity === undefined ||
            !Number.isInteger(Number(body.quantity)) || Number(body.quantity) < 0) {
            errors.push("Quantity must be a non-negative whole number.");
        }
    }

    if (!isUpdate || body.categoryId !== undefined) {
        if (!Number.isInteger(Number(body.categoryId)) || Number(body.categoryId) < 1) {
            errors.push("A valid category is required.");
        }
    }

    return errors;
}

// Create a product
router.post("/", async (req, res, next) => {
    try {
        const errors = validateProductInput(req.body);

        if (errors.length) {
            return res.status(400).json({
                success: false,
                message: errors.join(" ")
            });
        }

        const category = await Category.findByPk(Number(req.body.categoryId));

        if (!category) {
            return res.status(400).json({
                success: false,
                message: "Selected category does not exist."
            });
        }

        const product = await Product.create({
            name: req.body.name.trim(),
            price: Number(req.body.price),
            quantity: Number(req.body.quantity),
            categoryId: Number(req.body.categoryId)
        });

        const createdProduct = await Product.findByPk(product.id, {
            include: [{ model: Category, as: "category" }]
        });

        res.status(201).json({
            success: true,
            message: "Product added successfully.",
            data: createdProduct
        });
    } catch (error) {
        next(error);
    }
});

// Get all products, optionally search/filter
router.get("/", async (req, res, next) => {
    try {
        const where = {};
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

        if (search) {
            where.name = { [Op.iLike]: `%${search}%` };
        }

        if (req.query.categoryId) {
            const categoryId = Number(req.query.categoryId);
            if (Number.isInteger(categoryId) && categoryId > 0) {
                where.categoryId = categoryId;
            }
        }

        const products = await Product.findAll({
            where,
            include: [{ model: Category, as: "category", attributes: ["id", "name"] }],
            order: [["createdAt", "DESC"]]
        });

        res.json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        next(error);
    }
});

// Get one product
router.get("/:id", async (req, res, next) => {
    try {
        const product = await Product.findByPk(req.params.id, {
            include: [{ model: Category, as: "category" }]
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
});

// Update a product
router.put("/:id", async (req, res, next) => {
    try {
        const errors = validateProductInput(req.body, true);

        if (errors.length) {
            return res.status(400).json({
                success: false,
                message: errors.join(" ")
            });
        }

        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const updates = {};

        if (req.body.name !== undefined) updates.name = req.body.name.trim();
        if (req.body.price !== undefined) updates.price = Number(req.body.price);
        if (req.body.quantity !== undefined) updates.quantity = Number(req.body.quantity);

        if (req.body.categoryId !== undefined) {
            const category = await Category.findByPk(Number(req.body.categoryId));

            if (!category) {
                return res.status(400).json({
                    success: false,
                    message: "Selected category does not exist."
                });
            }

            updates.categoryId = Number(req.body.categoryId);
        }

        await product.update(updates);

        const updatedProduct = await Product.findByPk(product.id, {
            include: [{ model: Category, as: "category" }]
        });

        res.json({
            success: true,
            message: "Product updated successfully.",
            data: updatedProduct
        });
    } catch (error) {
        next(error);
    }
});

// Delete a product
router.delete("/:id", async (req, res, next) => {
    try {
        const product = await Product.findByPk(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        await product.destroy();

        res.json({
            success: true,
            message: "Product deleted successfully."
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
