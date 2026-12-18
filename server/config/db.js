
import mongoose from "mongoose"

export async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("connected to db")
    }
    catch (error) {
        console.error("failed connecting to db", error.message)
        process.exit(1)
    }
}