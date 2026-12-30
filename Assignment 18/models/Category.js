const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Category = sequelize.define("Category", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: {
            name: "categories_name_unique",
            msg: "This category already exists."
        },
        validate: {
            notEmpty: {
                msg: "Category name is required."
            },
            len: {
                args: [2, 100],
                msg: "Category name must be between 2 and 100 characters."
            }
        }
    }
}, {
    tableName: "categories",
    timestamps: true
});

module.exports = Category;
