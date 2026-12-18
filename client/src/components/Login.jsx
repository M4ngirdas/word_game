
import { useState } from "react"

import axios from "axios"
import toast, { Toaster } from "react-hot-toast"

export default function Login(props) {

    const [email, setEmail] = useState(null)
    const [password, setPassword] = useState(null)

    async function handleSubmit(ev) {

        ev.preventDefault()

        if (!email.includes("@")) {
            toast.error("email is invalid")
            return
        }

        if (email === null || email.length === 0 || password === null || password.length === 0) {
            toast.error("all fields are required")
            return
        }

        props.setIsLoading(true)

        try {
            const response = await axios.post("http://localhost:5000/login", { email, password })
            console.log(response)
            if (response.data === "success") {
                toast.success("logged in successfully")
            }
            else if (response.data === "incorrectPassword") {
                toast.error("incorrect password")
            }
            else {
                toast.error("invalid credentials")
            }
        }
        catch (error) {
            console.error("failed to login", error)
        }
        finally {
            props.setIsLoading(false)
        }
    }

    return (
        <>
            <form onSubmit={handleSubmit} className="flex flex-col items-center w-full max-w-150 p-3 md:p-6 gap-6 bg-blue">
                <div className="grid place-items-center gap-2 p-4 w-full bg-black">
                    <label htmlFor="email" className="text-white">Email</label>
                    <input
                        id="email"
                        type="text"
                        onChange={ev => setEmail(ev.target.value)}
                        className="opacity-300 transition-all duration-300 border-2 border-pink caret-transparent uppercase w-full h-12 md:h-15 text-xl md:text-3xl text-center text-white"
                    />
                    <label htmlFor="password" className="text-white">Password</label>
                    <input
                        id="password"
                        type="password"
                        onChange={ev => setPassword(ev.target.value)}
                        className="opacity-300 transition-all duration-300 border-2 border-pink caret-transparent uppercase w-full h-12 md:h-15 text-xl md:text-3xl text-center text-white"
                    />
                </div>
                <div className="grid gap-3 w-full">
                    <div className="grid gap-2 md:gap-3 z-50">{props.keyboardElements}</div>
                    <div className="border-b-4 border-red-900">
                        <button type="submit" className="active:translate-y-1 transition-transform duration-50 text-xs md:text-base w-full py-3 p-2 bg-red text-white">Login</button>
                    </div>
                </div>
            </form>
            <Toaster />
        </>
    )
}