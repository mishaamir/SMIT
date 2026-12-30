const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Product = sequelize.define("Product", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "Product name is required."
            },
            len: {
                args: [2, 150],
                msg: "Product name must be between 2 and 150 characters."
            }
        }
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: {
                args: [0],
                msg: "Price cannot be negative."
            },
            isDecimal: {
                msg: "Price must be a valid number."
            }
        }
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: {
                args: [0],
                msg: "Quantity cannot be negative."
            },
            isInt: {
                msg: "Quantity must be a whole number."
            }
        }
    },
    categoryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: "categories",
            key: "id"
        }
    }
}, {
    tableName: "products",
    timestamps: true
});

module.exports = Product;
