
import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import bcrypt from "bcrypt"

import { connectDB } from "../config/db.js"
import UserModel from "./models/User.js"

dotenv.config()

const PORT = process.env.PORT || 5000
const app = express()

app.use(express.json())
app.use(cors())

app.post("/register", async (req, res) => {
    try {
        const { email, password } = req.body
        const hash = await bcrypt.hash(password, 10)
        const user = await UserModel.create({ email, password: hash })
        res.status(200).json(user)
    }
    catch (error) {
        console.error("failed to register", error)
        res.status(500).json({ message: "internal server error" })
    }
})

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body
        const user = await UserModel.findOne({ email: email })

        if (user) {
            bcrypt.compare(password, user.password, (err, response) => {
                if (response) {
                    res.json("success")
                }
                else {
                    res.json("incorrectPassword")
                }
            })
        }
        else {
            res.status(200).json("notFound")
        }
    }
    catch (error) {
        console.error("failed to login", error)
        res.status(500).json({ message: "internal server error" })
    }
})

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`server listening on port ${PORT}`)
    })
})