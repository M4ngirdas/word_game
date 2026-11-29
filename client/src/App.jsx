
import { useState, useRef, useEffect } from "react"

import axios from "axios"
import inputsData from "./data/inputs.json"
import keyboardData from "./data/keyboard.json"
import wordsData from "an-array-of-english-words"
import toast, { Toaster } from "react-hot-toast"

export default function App() {

    const [isLoading, setIsLoading] = useState(true)
    const [board, setBoard] = useState(inputsData)
    const [words, setWords] = useState(wordsData.filter(word => word.length === 5))
    const [currentWord, setCurrentWord] = useState(null)
    const [currentInputId, setCurrentInputId] = useState(null)
    const [currentRow, setCurrentRow] = useState(1)
    const [currentLetter, setCurrentLetter] = useState(null)
    const [isCurrentInputEmpty, setIsCurrentInputEmpty] = useState(false)
    const [isGameOver, setIsGameOver] = useState(false)

    const inputRefs = useRef([])

    useEffect(() => {
        async function fetchWords() {

            try {
                const response = await axios.get("http://localhost:5000/api/words")
                setCurrentWord(words[Math.floor(Math.random() * words.length)])
            }
            catch (error) {
                console.error("failed to fetch words")
            }
            finally {
                setIsLoading(false)
            }
        }

        fetchWords()
    }, [])

    console.log(currentWord)

    useEffect(() => {
        if (!isLoading) {
            inputRefs.current[1]?.focus()
        }
    }, [isLoading])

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
        if (board[4].submitted && isGameOver) {
            toast(`the word was: ${currentWord}`)
        }
    }, [board.map(boardObject => boardObject.submitted)])

    function handleSubmit(ev) {
        ev.preventDefault()
        const formData = new FormData(ev.currentTarget)

        const firstInput = formData.get("firstInput")
        const secondInput = formData.get("secondInput")
        const thirdInput = formData.get("thirdInput")
        const fourthInput = formData.get("fourthInput")
        const fifthInput = formData.get("fifthInput")

        const guess = [firstInput, secondInput, thirdInput, fourthInput, fifthInput].join("").toLowerCase()

        if (isGameOver) window.location.reload()

        if (guess === currentWord) {
            toast.success("congratulations! you guessed the word")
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

        if (board.map(boardObject => boardObject.inputs[0][4]?.value.length === 1) && currentRow === 1) setCurrentRow(2)
        if (board.map(boardObject => boardObject.inputs[1][4]?.value.length === 1) && currentRow === 2) setCurrentRow(3)
        if (board.map(boardObject => boardObject.inputs[2][4]?.value.length === 1) && currentRow === 3) setCurrentRow(4)
        if (board.map(boardObject => boardObject.inputs[3][4]?.value.length === 1) && currentRow === 4) setCurrentRow(5)
    }

    console.log(board)

    function handleType(ev, id) {
        setBoard(prev => prev.map(boardObject => ({ ...boardObject, inputs: boardObject.inputs.map((input, index) => currentInputId === input.id ? { ...input, value: ev.target.value.toLowerCase(), status: ev.target.value.toLowerCase() !== currentWord.slice(index, index + 1) && currentWord.includes(ev.target.value.toLowerCase()) ? "wrongSpot" : ev.target.value.toLowerCase() === currentWord.slice(index, index + 1) ? "correct" : "noMatch" } : input) })))
        inputRefs.current[id + 1]?.focus()
    }

    function handleDelete(ev, id) {
        if (ev.key === "Backspace") inputRefs.current[id - 1]?.focus()
    }

    const inputElements = board.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-3">
            {row.inputs.map(input => (
                <input
                    key={input.id}
                    type="text"
                    name={`${input.name}Input`}
                    onFocus={() => setCurrentInputId(input.id)}
                    // onBlur={() => inputRefs.current[input.id]?.focus()}
                    onKeyDown={ev => handleDelete(ev, input.id)}
                    onChange={ev => handleType(ev, input.id)}
                    ref={el => inputRefs.current[input.id] = el}
                    maxLength={1}
                    disabled={isGameOver ? true : currentRow !== rowIndex + 1}
                    className={`${input.status === "correct" && row.submitted ? "bg-green-500" : ""} ${input.status === "wrongSpot" && row.submitted ? "bg-yellow-500" : ""} ${input.status === "noMatch" && row.submitted ? "bg-zinc-500" : ""} outline-none caret-transparent uppercase border-2 border-pink w-15 h-15 text-3xl text-center text-white`}
                />
            ))}
        </div>
    ))

    const keyboardElements = keyboardData.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-4">
            {row.map((letter, index) => (
                <button onClick={() => setCurrentLetter(letter)} key={index} type="button" className="uppercase w-10 h-10 text-xl bg-gold">{letter}</button>
            ))}
        </div>
    ))

    if (isLoading) {
        return (
            <h1 className="flex justify-center items-center h-screen text-5xl">Loading...</h1>
        )
    }

    return (
        <>
            <main className="grid place-items-center content-center h-screen bg-vanilla">
                <div className="flex justify-center w-180 py-6 px-2 bg-red text-white">
                    <h1 className="text-2xl font-bold">Guess a 5 letter word</h1>
                </div>
                <form onSubmit={handleSubmit} className="grid place-items-center p-6 gap-6 bg-blue">
                    <div className="grid place-items-center gap-3 p-4 w-full bg-black">
                        <div className="grid gap-3">{inputElements}</div>
                    </div>
                    <div className="grid gap-6">
                        <div className="grid gap-4">{keyboardElements}</div>
                        <div className="border-r-4 border-b-4 border-white">
                            <button type="submit" className="active:translate-x-1 active:translate-y-1 w-full p-2 bg-red text-white">{isGameOver ? "Play again" : "Guess"}</button>
                        </div>
                    </div>
                </form>
            </main>
            <Toaster />
        </>
    )
}