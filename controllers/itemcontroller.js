const Item = require("../models/item");

// 1. CREATE A LOST OR FOUND ITEM
exports.createItem = async (req, res) => {
    try {
        const {
            itemName,
            category,
            description,
            location,
            date,
            listingType
        } = req.body;

        if (
            !itemName ||
            !category ||
            !description ||
            !location ||
            !date ||
            !listingType
        ) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const item = await Item.create({
            itemName,
            category,
            description,
            location,
            date,
            listingType,
            image: req.body.image || "",
            reportedBy: req.user.id
        });

        res.status(201).json({
            message: "Item reported successfully",
            item
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to report item",
            error: error.message
        });
    }
};


// 2. GET ALL ITEMS
exports.getAllItems = async (req, res) => {
    try {
        const items = await Item.find()
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch items",
            error: error.message
        });
    }
};


// 3. GET SINGLE ITEM
exports.getSingleItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate("reportedBy", "name email");

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.status(200).json(item);

    } catch (error) {
        res.status(400).json({
            message: "Invalid item ID"
        });
    }
};


// 4. SEARCH AND FILTER ITEMS
exports.searchItems = async (req, res) => {
    try {
        const {
            keyword,
            category,
            location,
            listingType
        } = req.query;

        const filter = {};

        if (keyword) {
            filter.$or = [
                { itemName: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } }
            ];
        }

        if (category) filter.category = category;

        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        if (listingType) filter.listingType = listingType;

        const items = await Item.find(filter)
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            message: "Search failed",
            error: error.message
        });
    }
};


// 5. UPDATE ITEM
exports.updateItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (
    item.reportedBy.toString() !== req.user.id &&
    req.user.role !== "admin"
) {
    return res.status(403).json({
        message: "You can only update your own items"
    });
}

        const allowedFields = [
            "itemName",
            "category",
            "description",
            "location",
            "date",
            "listingType",
            "image",
            "status"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                item[field] = req.body[field];
            }
        });

        await item.save();

        res.status(200).json({
            message: "Item updated successfully",
            item
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update item",
            error: error.message
        });
    }
};


// 6. DELETE ITEM
exports.deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (item.reportedBy.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only delete your own items"
            });
        }

        await item.deleteOne();

        res.status(200).json({
            message: "Item deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to delete item",
            error: error.message
        });
    }
};