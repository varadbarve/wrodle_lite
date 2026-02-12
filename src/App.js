import React, { useCallback, useMemo, useState, useEffect } from "react";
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
const HIGH_SCORE_KEY = "word-scramble-high-score";
const TOPIC_HIGH_SCORE_KEY = "word-scramble-topic-high-scores";

function loadHighScore() {
  const savedScore = Number(localStorage.getItem(HIGH_SCORE_KEY));
  return Number.isFinite(savedScore) && savedScore > 0 ? savedScore : 0;
}

function loadTopicHighScores() {
  const raw = localStorage.getItem(TOPIC_HIGH_SCORE_KEY);

  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function shuffleWord(word) {
  const arr = word.split("");

  for (let i = arr.length - 1; i > 0; i -= 1) {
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
  const [gameStage, setGameStage] = useState("menu");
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
  const [highScore, setHighScore] = useState(loadHighScore);
  const [topicHighScores, setTopicHighScores] = useState(loadTopicHighScores);

  const [isPaused, setIsPaused] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const topicWords = useMemo(() => WORD_BANK[selectedTopic] || WORD_BANK.tech, [selectedTopic]);
  const currentTopicBest = topicHighScores[selectedTopic] || 0;

  const pickWord = useCallback(() => {
    const random = topicWords[Math.floor(Math.random() * topicWords.length)];
    setCurrentWord(random);
    setScrambled(scrambleWord(random));
    setInput("");
    setHintText("");
  }, [topicWords]);

  const resetRunState = useCallback(() => {
    setScore(0);
    setLevel(1);
    setStreak(0);
    setBestStreak(0);
    setTimeLeft(START_TIME);
    setInput("");
    setHintText("");
    setIsPaused(false);
  }, []);

  const updateHighScores = useCallback((candidateScore, topicKey) => {
    setHighScore((prevHigh) => {
      if (candidateScore > prevHigh) {
        localStorage.setItem(HIGH_SCORE_KEY, String(candidateScore));
        return candidateScore;
      }

      return prevHigh;
    });

    setTopicHighScores((prevScores) => {
      const previousTopicBest = prevScores[topicKey] || 0;

      if (candidateScore <= previousTopicBest) {
        return prevScores;
      }

      const nextScores = { ...prevScores, [topicKey]: candidateScore };
      localStorage.setItem(TOPIC_HIGH_SCORE_KEY, JSON.stringify(nextScores));
      return nextScores;
    });
  }, []);

  useEffect(() => {
    if (gameStage !== "playing" || isPaused) {
      return;
    }

    if (timeLeft <= 0) {
      setGameStage("gameover");
      setMessage("Time is up. You can replay or return to menu.");
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, gameStage, isPaused]);

  useEffect(() => {
    if (gameStage === "playing" && !currentWord) {
      pickWord();
    }
  }, [gameStage, currentWord, pickWord]);

  const startGame = () => {
    resetRunState();
    setGameStage("playing");
    setMessage(`Topic: ${TOPIC_LABELS[selectedTopic]}. Good luck.`);
    pickWord();
  };

  const restartGame = () => {
    resetRunState();
    setGameStage("playing");
    setMessage("Fresh round started. Good luck.");
    pickWord();
  };

  const goToMenu = () => {
    resetRunState();
    setCurrentWord("");
    setScrambled("");
    setGameStage("menu");
    setMessage("Choose a topic and start a new run.");
  };

  const checkAnswer = () => {
    if (gameStage !== "playing" || isPaused) {
      return;
    }

    const normalizedInput = input.trim().toLowerCase();

    if (!normalizedInput) {
      setMessage("Type your answer first.");
      return;
    }

    if (normalizedInput === currentWord) {
      setScore((prevScore) => {
        const nextScore = prevScore + POINTS_PER_WIN;
        updateHighScores(nextScore, selectedTopic);
        return nextScore;
      });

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
    if (gameStage !== "playing" || isPaused) {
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
    if (gameStage !== "playing" || isPaused) {
      return;
    }

    setScore((prevScore) => Math.max(0, prevScore - SKIP_PENALTY));
    setStreak(0);
    setMessage("Word skipped. -5 points.");
    pickWord();
  };

  const reshuffleWord = () => {
    if (gameStage !== "playing" || isPaused) {
      return;
    }

    setScrambled(scrambleWord(currentWord));
    setMessage("Word reshuffled.");
  };

  const changeTopic = (topicKey) => {
    if (topicKey === selectedTopic) {
      return;
    }

    setSelectedTopic(topicKey);

    if (gameStage !== "playing") {
      return;
    }

    resetRunState();
    setMessage(`Topic changed to ${TOPIC_LABELS[topicKey]}. New run started.`);
    setCurrentWord("");
    setScrambled("");
  };

  return (
    <div className={`app ${isDarkMode ? "dark" : "light"}`}>
      <div className="card">
        <div className="top-row">
          <h1>Word Scramble</h1>
          <button className="ghost-btn" onClick={() => setIsDarkMode((prevMode) => !prevMode)}>
            {isDarkMode ? "Light Mode" : "Dark Mode"}
          </button>
        </div>

        {gameStage === "menu" && (
          <div className="menu-panel">
            <p className="menu-subtitle">Pick a topic, then start your run.</p>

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

            <div className="highscore-row">
              <div className="highscore-card">
                <span>Overall High Score</span>
                <strong>{highScore}</strong>
              </div>
              <div className="highscore-card">
                <span>{TOPIC_LABELS[selectedTopic]} Best</span>
                <strong>{currentTopicBest}</strong>
              </div>
            </div>

            <div className="menu-actions">
              <button className="start-btn" onClick={startGame}>
                Start Game
              </button>
            </div>
          </div>
        )}

        {gameStage !== "menu" && (
          <>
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
                <span>High</span>
                <strong>{highScore}</strong>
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
                disabled={gameStage !== "playing" || isPaused}
              />
              <button type="submit" disabled={gameStage !== "playing" || isPaused}>
                Submit
              </button>
            </form>

            <div className="actions">
              <button
                className="secondary"
                onClick={showHint}
                disabled={gameStage !== "playing" || isPaused}
              >
                Hint (-2)
              </button>
              <button
                className="secondary"
                onClick={skipWord}
                disabled={gameStage !== "playing" || isPaused}
              >
                Skip (-5)
              </button>
              <button
                className="secondary"
                onClick={reshuffleWord}
                disabled={gameStage !== "playing" || isPaused}
              >
                Reshuffle
              </button>
              <button
                className="secondary"
                onClick={() => setIsPaused((prevPause) => !prevPause)}
                disabled={gameStage !== "playing"}
              >
                {isPaused ? "Resume" : "Pause"}
              </button>
              <button className="secondary" onClick={goToMenu}>
                Menu
              </button>
              <button className="danger" onClick={restartGame}>
                Restart
              </button>
            </div>

            {gameStage === "gameover" && (
              <div className="game-over">
                <h2>Game Over</h2>
                <p>Final Score: {score}</p>
                <p>Overall High Score: {highScore}</p>
                <p>{TOPIC_LABELS[selectedTopic]} Best: {currentTopicBest}</p>
                <div className="game-over-actions">
                  <button onClick={restartGame}>Play Again</button>
                  <button className="secondary" onClick={goToMenu}>Main Menu</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
