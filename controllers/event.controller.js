const mongoose = require("mongoose");
const Event = require("../models/event");
const User = require("../models/user");
const Invitation = require("../models/invitation");

// exports.createEvent = async (req, res) => {
//     try {
//         const { title, description, location, startDate, endDate, category, invitedUsers = [] } = req.body;
//         if (!title || !startDate || !endDate) {
//             return res.status(400).json({
//                 status: false,
//                 message: "Title, start date, and end date are required"
//             });
//         }

//         const event = new Event({
//             title,
//             description,
//             location,
//             startDate,
//             endDate,
//             category,
//             createdBy: req.userId
//         });

//         const savedEvent = await event.save();
//         // 2️⃣ Add event to creator's events list
//         await User.findByIdAndUpdate(req.userId, {
//             $push: { events: savedEvent._id }
//         });
//         // 3️⃣ Handle Invites 
//         if (invitedUsers.length > 0) {
//             // remove duplicates
//             const uniqueUsers = [...new Set(invitedUsers)];

//             // remove self
//             const filteredUsers = uniqueUsers.filter(
//                 id => id !== req.userId
//             );

//             const Invitation = require("../models/invitation");

//             const invitations = filteredUsers.map(userId => ({
//                 eventId: savedEvent._id,
//                 senderId: req.userId,
//                 receiverId: userId
//             }));
//             await Invitation.insertMany(invitations);
//         }

//         res.status(201).json({
//             status: true,
//             message: "Event created successfully",
//             data: savedEvent
//         });

//     } catch (error) {

//         console.error("Create Event Error:", error);

//         res.status(500).json({
//             status: false,
//             message: "Error creating event",
//             error: error.message
//         });
//     }
// };

exports.createEvent = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const {
            title,
            description,
            location,
            startDate,
            endDate,
            category,
            invitedUsers = []
        } = req.body;

        // ✅ 1. Basic Validation
        if (!title || !startDate || !endDate) {
            return res.status(400).json({
                status: false,
                message: "Title, start date, and end date are required"
            });
        }

        // ✅ 2. Date Validation
        if (new Date(startDate) >= new Date(endDate)) {
            return res.status(400).json({
                status: false,
                message: "End date must be after start date"
            });
        }

        // ✅ 3. Create Event
        const event = new Event({
            title,
            description,
            location,
            startDate,
            endDate,
            category,
            createdBy: req.userId
        });

        const savedEvent = await event.save({ session });


        // ✅ 4. Add event to creator
        await User.findByIdAndUpdate(
            req.userId,
            { $push: { events: savedEvent._id } },
            { session }
        );

        // ✅ 5. Handle Invitations
        if (invitedUsers.length > 0) {

            // remove duplicates
            const uniqueUsers = [...new Set(invitedUsers)];

            // remove self
            const filteredUsers = uniqueUsers.filter(
                id => id.toString() !== req.userId.toString()
            );




            // create invitation docs
            const invitations = filteredUsers.map(userId => ({
                eventId: savedEvent._id,
                senderId: req.userId,
                receiverId: userId,
                status: "pending"
            }));

            if (invitations.length > 0) {
                await Invitation.insertMany(invitations, {
                    session,
                    ordered: false // skip duplicates if any
                });
            }
        }

        // ✅ 6. Commit Transaction
        await session.commitTransaction();
        session.endSession();

        return res.status(201).json({
            status: true,
            message: "Event created successfully",
            data: savedEvent
        });

    } catch (error) {
        await session.abortTransaction();
        session.endSession();

        console.error("Create Event Error:", error);

        return res.status(500).json({
            status: false,
            message: "Error creating event",
            error: error.message
        });
    }
};
exports.getEvents = async (req, res) => {
    try {
        const events = await Event.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            message: "Events fetched successfully",
            data: events
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch events",
            error: error.message
        });
    }
};
exports.getEventById = async (req, res) => {
    try {
        const { eventId } = req.params;

        if (!eventId) {
            return res.status(400).json({
                success: false,
                message: "Event ID is required"
            });
        }

        const event = await Event.findById(eventId)


        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Event fetched successfully",
            data: event
        });

    } catch (error) {
        console.error("Get Event By ID Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch event",
            error: error.message
        });
    }
};

exports.respondToInvitation = async (req, res) => {
    try {
        const { eventId, status } = req.body;

        // ✅ 1. Validate
        if (!eventId || !["accepted", "declined"].includes(status)) {
            return res.status(400).json({
                status: false,
                message: "Invalid eventId or status"
            });
        }

        // ✅ 2. Find invitation
        const invitation = await Invitation.findOne({
            eventId,
            receiverId: req.userId,
            isActive: true
        });

        if (!invitation) {
            return res.status(404).json({
                status: false,
                message: "Invitation not found"
            });
        }

        // ❌ Already responded
        if (invitation.status !== "pending") {
            return res.status(400).json({
                status: false,
                message: "Already responded"
            });
        }

        // ✅ 3. Update invitation
        invitation.status = status;
        invitation.respondedAt = new Date();
        await invitation.save();

        // ✅ 4. If accepted → add to attendees
        if (status === "accepted") {
            await Event.findByIdAndUpdate(
                eventId,
                {
                    $addToSet: { attendees: req.userId }
                }
            );
        }

        return res.status(200).json({
            status: true,
            message: `Invitation ${status}`
        });

    } catch (error) {
        console.error("Respond Invitation Error:", error);

        return res.status(500).json({
            status: false,
            message: "Error responding to invitation",
            error: error.message
        });
    }
};

exports.getMyInvitations = async (req, res) => {
    try {
        const invites = await Invitation.find({
            receiverId: req.userId,
            isActive: true
        }).populate("eventId");

        res.status(200).json({
            status: true,
            data: invites
        });

    } catch (error) {
        res.status(500).json({
            status: false,
            message: error.message
        });
    }
};
exports.getEventInvitations = async (req, res) => {
    try {
        const { eventId } = req.params;

        const invites = await Invitation.find({ eventId })
            .populate("receiverId", "name email");

        res.status(200).json({
            status: true,
            data: invites
        });

    } catch (error) {
        res.status(500).json({
            status: false,
            message: error.message
        });
    }
};