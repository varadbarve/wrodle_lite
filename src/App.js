import React, { useState, useEffect } from "react";
import "./App.css";

const words = [
  "react",
  "javascript",
  "algorithm",
  "developer",
  "puzzle",
  "mobile",
  "gaming",
  "function",
  "object",
  "array"
];

function shuffleWord(word) {
  let arr = word.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join("");
}

function App() {
  const [currentWord, setCurrentWord] = useState("");
  const [scrambled, setScrambled] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    pickWord();
  }, []);

  useEffect(() => {
    if (timeLeft === 0) {
      alert("Game Over! Final Score: " + score);
      window.location.reload();
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const pickWord = () => {
    const random = words[Math.floor(Math.random() * words.length)];
    setCurrentWord(random);
    setScrambled(shuffleWord(random));
    setInput("");
  };

  const checkAnswer = () => {
    if (input.toLowerCase() === currentWord) {
      setScore(score + 10);
      setLevel(level + 1);
      pickWord();
    } else {
      alert("Wrong! Try again.");
    }
  };

  return (
    <div className="container">
      <h1>Word Scramble Game</h1>
      <h2>Level: {level}</h2>
      <h2>Score: {score}</h2>
      <h3>Time Left: {timeLeft}s</h3>

      <div className="scrambled">{scrambled}</div>

      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter your answer"
      />

      <button onClick={checkAnswer}>Submit</button>
    </div>
  );
}

export default App;
