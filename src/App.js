import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";

const WORD_BANK = {
  tech: [
    "react",
    "javascript",
    "algorithm",
    "developer",
    "function",
    "object",
    "array",
    "frontend",
    "network",
    "component",
    "terminal"
  ],
  animals: [
    "tiger",
    "rabbit",
    "dolphin",
    "giraffe",
    "penguin",
    "elephant",
    "leopard",
    "sparrow",
    "turtle",
    "panther"
  ],
  countries: [
    "canada",
    "brazil",
    "germany",
    "japan",
    "norway",
    "mexico",
    "italy",
    "spain",
    "sweden",
    "india"
  ],
  sports: [
    "cricket",
    "football",
    "tennis",
    "hockey",
    "boxing",
    "cycling",
    "running",
    "baseball",
    "rowing",
    "kabaddi"
  ]
};

const TOPIC_LABELS = {
  tech: "Tech",
  animals: "Animals",
  countries: "Countries",
  sports: "Sports"
};

const START_TIME = 45;
const POINTS_PER_WIN = 10;
const HINT_PENALTY = 2;
const SKIP_PENALTY = 5;

function shuffleWord(word) {
  const arr = word.split("");

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr.join("");
}

function scrambleWord(word) {
  let scrambled = word;
  let tries = 0;

  while (scrambled === word && tries < 8) {
    scrambled = shuffleWord(word);
    tries += 1;
  }

  return scrambled;
}

function App() {
  const [selectedTopic, setSelectedTopic] = useState("tech");
  const [currentWord, setCurrentWord] = useState("");
  const [scrambled, setScrambled] = useState("");
  const [input, setInput] = useState("");
  const [hintText, setHintText] = useState("");
  const [message, setMessage] = useState("Unscramble the word to score points.");

  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(START_TIME);

  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const topicWords = useMemo(() => WORD_BANK[selectedTopic] || WORD_BANK.tech, [selectedTopic]);

  const pickWord = useCallback(() => {
    const random = topicWords[Math.floor(Math.random() * topicWords.length)];
    setCurrentWord(random);
    setScrambled(scrambleWord(random));
    setInput("");
    setHintText("");
  }, [topicWords]);

  useEffect(() => {
    pickWord();
  }, [pickWord]);

  useEffect(() => {
    if (isGameOver || isPaused) {
      return;
    }

    if (timeLeft <= 0) {
      setIsGameOver(true);
      setMessage("Time is up. Hit restart to play again.");
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, isGameOver, isPaused]);

  const checkAnswer = () => {
    if (isGameOver) {
      return;
    }

    const normalizedInput = input.trim().toLowerCase();

    if (!normalizedInput) {
      setMessage("Type your answer first.");
      return;
    }

    if (normalizedInput === currentWord) {
      setScore((prevScore) => prevScore + POINTS_PER_WIN);
      setLevel((prevLevel) => prevLevel + 1);
      setTimeLeft((prevTime) => Math.min(prevTime + 2, 99));
      setMessage("Correct! +10 points and +2s.");
      setStreak((prevStreak) => {
        const nextStreak = prevStreak + 1;
        setBestStreak((prevBest) => Math.max(prevBest, nextStreak));
        return nextStreak;
      });
      pickWord();
      return;
    }

    setStreak(0);
    setMessage("Not quite. Try again.");
  };

  const showHint = () => {
    if (isGameOver) {
      return;
    }

    if (hintText) {
      setMessage("Hint already used for this word.");
      return;
    }

    const maskedHint = currentWord
      .split("")
      .map((char, index) =>
        index === 0 || index === currentWord.length - 1 ? char.toUpperCase() : "_"
      )
      .join(" ");

    setHintText(maskedHint);
    setScore((prevScore) => Math.max(0, prevScore - HINT_PENALTY));
    setMessage("Hint shown. -2 points.");
  };

  const skipWord = () => {
    if (isGameOver) {
      return;
    }

    setScore((prevScore) => Math.max(0, prevScore - SKIP_PENALTY));
    setStreak(0);
    setMessage("Word skipped. -5 points.");
    pickWord();
  };

  const reshuffleWord = () => {
    if (isGameOver) {
      return;
    }

    setScrambled(scrambleWord(currentWord));
    setMessage("Word reshuffled.");
  };

  const restartGame = () => {
    setScore(0);
    setLevel(1);
    setStreak(0);
    setBestStreak(0);
    setTimeLeft(START_TIME);
    setInput("");
    setHintText("");
    setIsPaused(false);
    setIsGameOver(false);
    setMessage("Fresh round started. Good luck.");
    pickWord();
  };

  const changeTopic = (topicKey) => {
    if (topicKey === selectedTopic) {
      return;
    }

    setSelectedTopic(topicKey);
    setScore(0);
    setLevel(1);
    setStreak(0);
    setBestStreak(0);
    setTimeLeft(START_TIME);
    setInput("");
    setHintText("");
    setIsPaused(false);
    setIsGameOver(false);
    setMessage(`Topic changed to ${TOPIC_LABELS[topicKey]}. New round started.`);
  };

  return (
    <div className={`app ${isDarkMode ? "dark" : "light"}`}>
      <div className="card">
        <div className="top-row">
          <h1>Word Scramble</h1>
          <button
            className="ghost-btn"
            onClick={() => setIsDarkMode((prevMode) => !prevMode)}
          >
            {isDarkMode ? "Light Mode" : "Dark Mode"}
          </button>
        </div>

        <div className="topics-row">
          <span className="topics-label">Topic:</span>
          <div className="topics-buttons">
            {Object.keys(WORD_BANK).map((topicKey) => (
              <button
                key={topicKey}
                className={`topic-btn ${selectedTopic === topicKey ? "active" : ""}`}
                onClick={() => changeTopic(topicKey)}
              >
                {TOPIC_LABELS[topicKey]}
              </button>
            ))}
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat">
            <span>Level</span>
            <strong>{level}</strong>
          </div>
          <div className="stat">
            <span>Score</span>
            <strong>{score}</strong>
          </div>
          <div className="stat">
            <span>Streak</span>
            <strong>{streak}</strong>
          </div>
          <div className="stat">
            <span>Best</span>
            <strong>{bestStreak}</strong>
          </div>
          <div className="stat">
            <span>Time</span>
            <strong>{timeLeft}s</strong>
          </div>
        </div>

        <p className="message">{message}</p>

        <div className="scramble-box">{scrambled}</div>

        {hintText && <p className="hint">Hint: {hintText}</p>}

        <form
          className="answer-row"
          onSubmit={(event) => {
            event.preventDefault();
            checkAnswer();
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Type your answer"
            disabled={isGameOver || isPaused}
          />
          <button type="submit" disabled={isGameOver || isPaused}>
            Submit
          </button>
        </form>

        <div className="actions">
          <button className="secondary" onClick={showHint} disabled={isGameOver || isPaused}>
            Hint (-2)
          </button>
          <button className="secondary" onClick={skipWord} disabled={isGameOver || isPaused}>
            Skip (-5)
          </button>
          <button className="secondary" onClick={reshuffleWord} disabled={isGameOver || isPaused}>
            Reshuffle
          </button>
          <button
            className="secondary"
            onClick={() => setIsPaused((prevPause) => !prevPause)}
            disabled={isGameOver}
          >
            {isPaused ? "Resume" : "Pause"}
          </button>
          <button className="danger" onClick={restartGame}>
            Restart
          </button>
        </div>

        {isGameOver && (
          <div className="game-over">
            <h2>Game Over</h2>
            <p>Final Score: {score}</p>
            <button onClick={restartGame}>Play Again</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
