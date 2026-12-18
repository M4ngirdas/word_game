
import UserModel from "../models/User.js"

export async function register(req, res) {
    try {
        const user = await UserModel.create(req.body)
        res.status(200).json(user)
    }
    catch (error) {
        console.error("failed to register", error)
        res.status(500).json({ message: "internal server error" })
    }
}