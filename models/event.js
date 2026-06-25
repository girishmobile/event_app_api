
const mongoose = require('mongoose');
const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String
    },
    category: {
        type: String,
        enum: [
            "Festival",
            "Music",
            "Sports",
            "Technology",
            "Art & Culture",
            "Business",
            "Startup",
            "Networking",
            "Education",
            "Workshop",
            "Seminar",
            "Conference",
            "Meetup",
            "Party",
            "Festival",
            "Food & Drinks",
            "Health & Fitness",
            "Yoga & Meditation",
            "Gaming",
            "Hackathon",
            "Exhibition",
            "Community",
            "Charity",
            "Religious",
            "Travel",
            "Fashion",
            "Photography",
            "Comedy",
            "Theatre",
            "Movie Screening",
            "Family"],
        default: "Festival",

    },
    location: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        default: 0
    },
    eventType: {
        type: String,
        enum: ['online', 'physical'],
        default: 'physical',

    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    attendees: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],
    attendeesCount: {
        type: Number,
        default: 0
    }

}, { timestamps: true });

module.exports = mongoose.model("events", eventSchema);