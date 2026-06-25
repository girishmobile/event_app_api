require("dotenv").config();

const connectDB = require("./config/db");
const Category = require("./models/category");

const categories = [
    { name: "All", icon: "apps" },
    { name: "Music", icon: "music_note" },
    { name: "Sports", icon: "sports_soccer" },
    { name: "Technology", icon: "memory" },
    { name: "Art & Culture", icon: "palette" },
    { name: "Business", icon: "business_center" },
    { name: "Startup", icon: "rocket_launch" },
    { name: "Networking", icon: "people" },
    { name: "Education", icon: "school" },
    { name: "Workshop", icon: "build" },
    { name: "Seminar", icon: "record_voice_over" },
    { name: "Conference", icon: "mic" },
    { name: "Meetup", icon: "groups" },
    { name: "Party", icon: "celebration" },
    { name: "Festival", icon: "festival" },
    { name: "Food & Drinks", icon: "restaurant" },
    { name: "Health & Fitness", icon: "fitness_center" },
    { name: "Yoga & Meditation", icon: "self_improvement" },
    { name: "Gaming", icon: "sports_esports" },
    { name: "Hackathon", icon: "code" },
    { name: "Exhibition", icon: "museum" },
    { name: "Community", icon: "public" },
    { name: "Charity", icon: "volunteer_activism" },
    { name: "Religious", icon: "temple_hindu" },
    { name: "Travel", icon: "flight_takeoff" },
    { name: "Fashion", icon: "checkroom" },
    { name: "Photography", icon: "camera_alt" },
    { name: "Comedy", icon: "sentiment_very_satisfied" },
    { name: "Theatre", icon: "theaters" },
    { name: "Movie Screening", icon: "movie" },
    { name: "Family", icon: "family_restroom" }
];
async function seedCategories() {
    try {
        await connectDB(); // connect to MongoDB

        await Category.deleteMany({}); // optional (clear old)
        await Category.insertMany(categories);

        console.log("✅ Categories inserted successfully");

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

seedCategories();

