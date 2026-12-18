
import { useState, useRef, useEffect } from "react"
import toast, { Toaster } from "react-hot-toast"
import useSound from "use-sound"

import inputsData from "./data/inputs.json"
import keyboardData from "./data/keyboard.json"
import wordsData from "an-array-of-english-words"

import winSfx from "./assets/audio/win.mp3"
import loseSfx from "./assets/audio/lose.mp3"

import Register from "./components/Register.jsx"
import Login from "./components/Login.jsx"

export default function App() {

    const [board, setBoard] = useState(inputsData)
    const [keyboard, setKeyboard] = useState(keyboardData)
    const [words, setWords] = useState(wordsData.filter(word => word.length === 5))
    const [currentInput, setCurrentInput] = useState(null)
    const [currentRow, setCurrentRow] = useState(1)
    const [currentWord, setCurrentWord] = useState(words[Math.floor(Math.random() * words.length)])
    const [isGameOver, setIsGameOver] = useState(false)
    const [guess, setGuess] = useState(null)
    const [screenStatus, setScreenStatus] = useState("login")
    const [isLoading, setIsLoading] = useState(false)

    const inputRefs = useRef([])

    const [playWinSfx] = useSound(winSfx, { volume: 0.1 })
    const [playLoseSfx] = useSound(loseSfx, { volume: 0.1 })

    const isTouchScreen = window.matchMedia("(pointer: coarse)").matches

    useEffect(() => {
        inputRefs.current[1]?.focus()
    }, [])

    useEffect(() => {
        if (currentRow === 2) inputRefs.current[6]?.focus()
        if (currentRow === 3) inputRefs.current[11]?.focus()
        if (currentRow === 4) inputRefs.current[16]?.focus()
        if (currentRow === 5) inputRefs.current[21]?.focus()
    }, [currentRow])

    useEffect(() => {
        if (board[4].submitted) {
            setIsGameOver(true)
        }
        if (board[4].submitted && isGameOver && guess !== currentWord) {
            toast(`the word was: ${currentWord}`)
            playLoseSfx()
        }
    }, [board.map(boardObject => boardObject.submitted)])

    useEffect(() => {
        board.map(boardObject => boardObject.inputs.map(input => currentInput?.id === input.id ? setCurrentInput(input) : input))
    }, [board.map(boardObject => boardObject.inputs.map(input => input.value))])

    function handleSubmit(ev) {
        ev.preventDefault()
        const formData = new FormData(ev.currentTarget)

        const firstInput = formData.get("firstInput")
        const secondInput = formData.get("secondInput")
        const thirdInput = formData.get("thirdInput")
        const fourthInput = formData.get("fourthInput")
        const fifthInput = formData.get("fifthInput")

        const guess = [firstInput, secondInput, thirdInput, fourthInput, fifthInput].join("").toLowerCase()

        setGuess(guess)

        if (isGameOver) window.location.reload()

        if (guess === currentWord) {
            setBoard(prev => prev.map((boardObject, index) => index + 1 === currentRow ? { ...boardObject, submitted: true } : boardObject))
            toast.success("congratulations! you guessed the word")
            playWinSfx()
            setIsGameOver(true)
            return
        }

        if (guess === "") {
            toast.error("not enough letters")
            return
        }

        if (!words.includes(guess)) {
            toast.error("word does not exist")
            return
        }

        // if (guess.slice(0, i) !== currentWord.word.slice(0, i) && currentWord.word.includes(guess.slice(0, 1))) {
        //     setInputs(prev => prev.map(inputsArray => inputsArray.map(input => input.id === i ? { ...input, status: "wrongSpot" } : input)))
        //     console.log("wrong spot")
        // }
        // else if (letter.slice(index, i) === currentWord.word.slice(0, i)) {
        //     console.log("match")
        //     setInputs(prev => prev.map(inputsArray => inputsArray.map(input => input.id === i ? { ...input, status: "matches" } : input)))
        // }
        // else {
        //     console.log("no match")
        //     setInputs(prev => prev.map(inputsArray => inputsArray.map(input => input.id === i ? { ...input, status: "noMatch" } : input)))
        // }

        setBoard(prev => prev.map((boardObject, index) => index + 1 === currentRow ? { ...boardObject, submitted: true } : boardObject))

        board.map(boardObject => boardObject.inputs.map((input, index) => setKeyboard(prev => prev.map(row => row.map(key => guess.includes(key.letter) && key.letter === input.value ? { ...key, status: input.status } : key)))))

        if (board.map(boardObject => boardObject.inputs[0][4]?.value.length === 1) && currentRow === 1) setCurrentRow(2)
        if (board.map(boardObject => boardObject.inputs[1][4]?.value.length === 1) && currentRow === 2) setCurrentRow(3)
        if (board.map(boardObject => boardObject.inputs[2][4]?.value.length === 1) && currentRow === 3) setCurrentRow(4)
        if (board.map(boardObject => boardObject.inputs[3][4]?.value.length === 1) && currentRow === 4) setCurrentRow(5)
    }

    function handleType(ev, id) {
        if (currentInput?.value.length === 1) inputRefs.current[id + 1]?.focus()
        setBoard(prev => prev.map(boardObject => ({ ...boardObject, inputs: boardObject.inputs.map((input, index) => id === input.id ? { ...input, value: ev.target.value.toLowerCase(), status: ev.target.value.toLowerCase() !== currentWord.slice(index, index + 1) && currentWord.includes(ev.target.value.toLowerCase()) ? "wrongSpot" : ev.target.value.toLowerCase() === currentWord.slice(index, index + 1) ? "correct" : "noMatch" } : input) })))
        inputRefs.current[id + 1]?.focus()
    }

    function handleDelete(ev) {
        if (ev.key === "Backspace") {
            ev.preventDefault()
            if (currentInput?.name === "first") return
            const id = ev.target.value ? currentInput?.id : currentInput?.id - 1
            inputRefs.current[id]?.focus()
            setBoard(prev => prev.map(boardObject => ({ ...boardObject, inputs: boardObject.inputs.map(input => id === input.id ? { ...input, value: "" } : input) })))
        }
    }

    function handleKeyboard(letter) {
        if (letter !== "delete") {
            if (currentInput?.value.length === 1) return
            inputRefs.current[currentInput?.id + 1]?.focus()
            setBoard(prev => prev.map(boardObject => ({ ...boardObject, inputs: boardObject.inputs.map((input, index) => currentInput?.id === input.id ? { ...input, value: letter, status: letter !== currentWord.slice(index, index + 1) && currentWord.includes(letter) ? "wrongSpot" : letter === currentWord.slice(index, index + 1) ? "correct" : "noMatch" } : input) })))
        }
        else {
            if (currentInput.id === 25 && isGameOver || currentInput.name === "first") return
            const id = currentInput.value ? currentInput.id : currentInput.id - 1
            inputRefs.current[id]?.focus()
            setBoard(prev => prev.map(boardObject => ({ ...boardObject, inputs: boardObject.inputs.map(input => id === input.id ? { ...input, value: "" } : input) })))
            return
        }
    }

    function handleFocus(id) {
        setBoard(prev => prev.map(boardObject => ({
            ...boardObject, inputs: boardObject.inputs.map(input => {
                if (id === input.id) {
                    setCurrentInput(input)
                    return { ...input, focus: true }
                }
                else {
                    return input
                }
            })
        })))
    }

    function handleSpace(ev) {
        if (ev.key === " ") ev.preventDefault()
    }

    const inputElements = board.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-3">
            {row.inputs.map(input => (
                <input
                    key={input.id}
                    type="text"
                    readOnly={isTouchScreen}
                    inputMode="none"
                    name={`${input.name}Input`}
                    onFocus={() => handleFocus(input.id)}
                    onKeyDown={ev => { handleDelete(ev); handleSpace(ev) }}
                    onChange={ev => handleType(ev, input.id)}
                    value={input.value}
                    ref={el => inputRefs.current[input.id] = el}
                    maxLength={1}
                    disabled={isGameOver ? true : currentRow !== rowIndex + 1}
                    className={`${input.status === "correct" && row.submitted ? "bg-green-500" : ""} ${input.status === "wrongSpot" && row.submitted ? "bg-yellow-500" : ""} ${input.status === "noMatch" && row.submitted ? "bg-zinc-500" : ""} outline-none opacity-300 transition-all duration-300 pointer-events-none border-2 border-pink caret-transparent uppercase w-12 md:w-15 h-12 md:h-15 text-xl md:text-3xl text-center text-white`}
                />
            ))}
        </div>
    ))

    const keyboardElements = keyboard.map((row, rowIndex) => (
        <div key={rowIndex} onClick={ev => ev.stopPropagation()} className="flex md:justify-center gap-2 md:gap-4 w-full">
            {row.map((key, index) => (
                <div key={index} className={`${key.status === "" ? "border-sky-700" : key.status === "correct" ? "border-green-600" : key.status === "wrongSpot" ? "border-yellow-600" : key.letter !== "delete" ? "border-zinc-600" : "border-blue-600"} w-full md:w-fit border-b-5`}>
                    <button onClick={() => handleKeyboard(key.letter)} key={index} type="button" className={`${key.status === "correct" ? "bg-green-500" : ""} ${key.status === "wrongSpot" ? "bg-gold" : ""} ${key.status === "noMatch" ? "bg-zinc-500" : ""} ${key.status === "" || key.letter === "delete" ? "bg-sky-600" : ""} ${key.letter === "delete" ? "w-full h-full px-1 md:px-2" : "w-full py-3 md:w-10 md:p-2"} shadow-xl active:translate-y-1 transition-transform duration-50 text-xs md:text-xl uppercase text-white`}>{key.letter}</button>
                </div>
            ))}
        </div>
    ))

    return (
        <>
            <main onClick={() => inputRefs.current[currentInput?.id]?.focus()} className="flex flex-col items-center justify-center min-h-dvh py-2 overflow-y-auto bg-vanilla">
                <div className="flex justify-center w-full max-w-180 py-8 px-2 bg-blue border-b-5 border-red text-white">
                    <h1 className="text-base font-bold md:text-2xl">{screenStatus === "game" ? "Guess a 5 letter word" : screenStatus === "register" ? "Create your account" : "Welcome back"}</h1>
                </div>
                {screenStatus === "game" ? <form onSubmit={handleSubmit} className="flex flex-col items-center w-full max-w-150 p-3 md:p-6 gap-6 bg-blue">
                    <div className="grid place-items-center gap-2 p-4 w-full bg-black">
                        <div className="grid gap-2">{inputElements}</div>
                    </div>
                    <div className="grid gap-3 w-full">
                        <div className="grid gap-2 md:gap-3 z-50">{keyboardElements}</div>
                        <div className="border-b-4 border-red-900">
                            <button type="submit" className="active:translate-y-1 transition-transform duration-50 text-xs md:text-base w-full py-3 p-2 bg-red text-white">
                                {isGameOver ? "Play again" : "Guess"}
                            </button>
                        </div>
                    </div>
                </form> : null}
                {screenStatus === "register" ? <Register isLoading={isLoading} setIsLoading={setIsLoading} keyboardElements={keyboardElements} /> : null}
                {screenStatus === "login" ? <Login setIsLoading={setIsLoading} keyboardElements={keyboardElements} /> : null}
            </main>
            <Toaster />
        </>
    )
}