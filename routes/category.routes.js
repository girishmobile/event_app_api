const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/category.controller")
const authMiddleware = require("../middleware/authMiddleware");

router.get("/all", authMiddleware, categoryController.getCategories);
module.exports = router;