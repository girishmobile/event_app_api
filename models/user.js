const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    mobile: {
        type: String,
        required: true
    },
    agreedTerms: {
        type: Boolean,
        required: true
    },
    followers: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "user",
        default: [],
        index: true
    },

    following: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "user",
        default: [],
        index: true
    },
    followersCount: {
        type: Number,
        default: 0
    },
    followingCount: {
        type: Number,
        default: 0
    },
    events: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: "event",
        default: [],
        index: true
    },
    eventsCount: {
        type: Number,
        default: 0
    },
    profileImage: {
        type: String,
        default: null // or default image URL
    }

}, { timestamps: true });

module.exports = mongoose.model("user", userSchema);