const Claim = require("../models/Claim");
const Item = require("../models/item");

// Create a new claim
exports.createClaim = async (req, res) => {
    try {
        const { item, description, contactNumber } = req.body;

        if (!item || !description || !contactNumber) {
            return res.status(400).json({
                message: "Please provide all required details"
            });
        }

        const foundItem = await Item.findById(item);

        if (!foundItem) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (foundItem.listingType !== "Found") {
            return res.status(400).json({
                message: "Only found items can be claimed"
            });
        }

        if (foundItem.status !== "Available") {
            return res.status(400).json({
                message: "This item is no longer available"
            });
        }

        const claim = await Claim.create({
            item,
            claimedBy: req.user.id,
            description,
            contactNumber
        });

        res.status(201).json({
            success: true,
            message: "Claim submitted successfully",
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get claims submitted by the logged-in student
exports.getMyClaims = async (req, res) => {
    try {
        const claims = await Claim.find({
            claimedBy: req.user.id
        })
        .populate("item")
        .sort({ createdAt: -1 });

        res.status(200).json({
            count: claims.length,
            claims
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Admin: Get all claims
exports.getAllClaims = async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required"
            });
        }

        const claims = await Claim.find()
            .populate("item")
            .populate("claimedBy", "name email");

        res.status(200).json({
            count: claims.length,
            claims
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Admin: Approve or reject a claim
exports.updateClaimStatus = async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required"
            });
        }

        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Approved or Rejected"
            });
        }

        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found"
            });
        }

        claim.status = status;
        await claim.save();

        res.status(200).json({
            message: `Claim ${status.toLowerCase()} successfully`,
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};