
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({

    itemName: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        enum: [
            "Electronics",
            "Books",
            "ID Cards",
            "Clothing",
            "Accessories",
            "Others"
        ]
    },

    description: {
        type: String,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    listingType: {
        type: String,
        enum: ["Lost", "Found"],
        required: true
    },

    image: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["Available", "Claimed", "Recovered"],
        default: "Available"
    },

    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Item", itemSchema);
