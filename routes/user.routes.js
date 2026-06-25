const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const User = require('../models/user');
const Event = require("../models/event");

router.get("/", authMiddleware, async (req, res) => {
    try {

        const currentUserId = req.user.id;

        // Get current user following list
        const currentUser = await User.findById(currentUserId)
            .select("following");

        // convert following array → Set (FAST lookup)
        const followingSet = new Set(
            currentUser.following.map(id => id.toString())
        );


        const users = await User.find(
            { _id: { $ne: currentUserId } }
        ).select("username email followers following profileImage");

        const eventCounts = await Event.aggregate([
            {
                $group: {
                    _id: "$createdBy",
                    count: { $sum: 1 }
                }
            }
        ]);

        const eventMap = {};
        eventCounts.forEach(e => {
            eventMap[e._id] = e.count;
        });

        const usersWithCounts = users.map(user => {
            const isFollowing = followingSet.has(user._id.toString());
            return {
                ...user.toObject(),
                followersCount: user.followers.length ?? 0,
                followingCount: user.following.length ?? 0,
                eventCount: eventMap[user._id] || 0,
                isFollowing: isFollowing

            }
        });

        res.json({
            status: true,
            message: "Success",
            data: { users: usersWithCounts }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
router.post("/follow/:id", authMiddleware, async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const targetUserId = req.params.id;

        if (currentUserId === targetUserId) {
            return res.status(400).json({
                status: false,
                message: "You cannot follow yourself"
            });
        }

        const currentUser = await User.findById(currentUserId);
        const targetUser = await User.findById(targetUserId);

        if (!targetUser) {
            return res.status(404).json({
                status: false,
                message: "User not found"
            });
        }

        const isFollowing = currentUser.following.includes(targetUserId);

        if (isFollowing) {
            // UNFOLLOW
            await Promise.all([
                User.updateOne(
                    { _id: currentUserId },
                    { $pull: { following: targetUserId } }
                ),
                User.updateOne(
                    { _id: targetUserId },
                    { $pull: { followers: currentUserId } }
                )
            ]);

            return res.json({
                status: true,
                type: "unfollow",
                message: "unfollowed successfully"
            });

        } else {
            // FOLLOW
            await Promise.all([
                User.updateOne(
                    { _id: currentUserId },
                    { $addToSet: { following: targetUserId } }
                ),
                User.updateOne(
                    { _id: targetUserId },
                    { $addToSet: { followers: currentUserId } }
                )
            ]);

            return res.json({
                status: true,
                type: "follow",
                message: "followed successfully"
            });
        }

    } catch (error) {
        res.status(500).json({
            status: false,
            message: error.message
        });
    }
});
router.post("/unfollow/:id", authMiddleware, async (req, res) => {
    try {

        const currentUserId = req.user.id;
        const targetUserId = req.params.id;

        await Promise.all([
            User.updateOne(
                { _id: currentUserId },
                { $pull: { following: targetUserId } }
            ),
            User.updateOne(
                { _id: targetUserId },
                { $pull: { followers: currentUserId } }
            )
        ]);

        res.json({
            status: true,
            message: "User unfollowed successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;