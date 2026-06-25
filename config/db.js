const mongoose = require("mongoose");

const connectDB = async () => {
    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("✅ MongoDB Connected By Girish");

    } catch (error) {

        console.error("❌ MongoDB Error:", error);
        process.exit(1);

    }
};

module.exports = connectDB;