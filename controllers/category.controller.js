const Category = require("../models/category");

exports.getCategories = async (req, res) => {

    try {
        const categories = await Category.find();

        res.status(200).json({
            success: true,
            message: "Category fetched successfully",
            data: categories
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch category"
        });
    }
};