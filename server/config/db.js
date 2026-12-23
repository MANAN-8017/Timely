const mongoose = require("mongoose");

const connectDB = async () => {
    let c = 0;
    try {
        console.log("\n================================================\n");
        console.log("Attempting to connect to MongoDB Atlas...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Atlas connected successfully");
        console.log("\n================================================\n");
    } catch (error) {
        console.log("MongoDB Atlas connection error:", error.message);
        console.log("\n================================================\n");
        c = 1;
    } finally {
        if(c){
            try{
                console.log("Attempting to connect to MongoDB...");
                await mongoose.connect("mongodb://localhost:27017/Timely");
                console.log("MongoDB connected successfully");
                console.log("\n================================================\n");
            } catch (error) {
                console.log("MongoDB connection error:", error.message);
                process.exit(1);
            }
        }
    }
};

module.exports = connectDB;