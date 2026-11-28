const express = require("express");
const router = express.Router();

const protect = require("../middleware/authmiddleware");

const {
    createClaim,
    getMyClaims,
    getAllClaims,
    updateClaimStatus
} = require("../controllers/claimcontroller");

// Student submits a claim
router.post("/", protect, createClaim);

// Student views their own claims
router.get("/my", protect, getMyClaims);

// Admin views all claims
router.get("/all", protect, getAllClaims);

// Admin approves or rejects a claim
router.put("/:id", protect, updateClaimStatus);

module.exports = router;