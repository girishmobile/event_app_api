const express = require("express");
const router = express.Router();
const eventController = require("../controllers/event.controller")
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, eventController.createEvent);

router.get("/all", authMiddleware, eventController.getEvents);
// Get event by ID
router.get("/:eventId", authMiddleware, eventController.getEventById);
router.post("/invitations/respond", authMiddleware, eventController.respondToInvitation);
router.get("/invitations", authMiddleware, eventController.getMyInvitations
);
router.get("/:eventId/invitations", authMiddleware, eventController.getEventInvitations
);
module.exports = router;
