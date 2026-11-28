const express = require("express");
const router = express.Router();

const {
    createItem,
    getAllItems,
    getSingleItem,
    searchItems,
    updateItem,
    deleteItem
} = require("../controllers/itemcontroller");

const protect = require("../middleware/authmiddleware");

// Public routes
router.get("/", getAllItems);
router.get("/search", searchItems);
router.get("/:id", getSingleItem);

// Protected routes
router.post("/", protect, createItem);
router.put("/:id", protect, updateItem);
router.delete("/:id", protect, deleteItem);

module.exports = router;