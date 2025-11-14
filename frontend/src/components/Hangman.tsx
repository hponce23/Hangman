import React, { useEffect, useState } from "react";
import axios from "axios";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const Hangman: React.FC = () => {
  const [word, setWord] = useState<string>("");
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [wrongGuesses, setWrongGuesses] = useState<number>(0);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [winner, setWinner] = useState<boolean>(false);
  const [clue, setClue] = useState<string | null>(null);
  const [loadingClue, setLoadingClue] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [clueUsed, setClueUsed] = useState<boolean>(false);
  const maxWrong = 6;

  // 🎯 Fetch a random word from backend
  const fetchWord = () => {
    axios
      .get<{ word: string }>("http://localhost:5244/api/RandomWord")
      .then((res) => {
        const newWord = res.data.word.toUpperCase();
        setWord(newWord);
        setGuessedLetters([]);
        setWrongGuesses(0);
        setGameOver(false);
        setWinner(false);
        setClue(null);
        setError(null);
        setClueUsed(false);
      })
      .catch((err) => console.error("API Error:", err));
  };

  // 💡 Fetch a general clue (any definition)
  const fetchClue = async () => {
    if (!word) return;
    setLoadingClue(true);
    setError(null);
    setClue(null);

    try {
      const res = await axios.get(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${word.toLowerCase()}`
      );

      const meanings = res.data[0]?.meanings || [];
      let definition = "";

      // Take the first available definition
      for (const meaning of meanings) {
        if (meaning.definitions?.length > 0) {
          definition = meaning.definitions[0].definition;
          break;
        }
      }

      // Hide the actual word in the definition (case-insensitive)
      const regex = new RegExp(`\\b${word}\\b`, "gi");
      definition = definition.replace(regex, "_____");

      if (!definition) definition = "No suitable definition found.";
      setClue(definition);
      setClueUsed(true);
    } catch (err) {
      setError("Could not fetch definition.");
      console.error(err);
    } finally {
      setLoadingClue(false);
    }
  };

  useEffect(() => {
    fetchWord();
  }, []);

  // Handle letter guesses
  const handleGuess = (letter: string) => {
    if (!guessedLetters.includes(letter) && !gameOver) {
      const newGuessedLetters = [...guessedLetters, letter];
      setGuessedLetters(newGuessedLetters);

      if (!word.includes(letter)) {
        const newWrong = wrongGuesses + 1;
        setWrongGuesses(newWrong);
        if (newWrong >= maxWrong) setGameOver(true);
      } else {
        const allGuessed = word.split("").every((l) => newGuessedLetters.includes(l));
        if (allGuessed) setWinner(true);
      }
    }
  };

  const displayWord = word
    .split("")
    .map((letter) => (guessedLetters.includes(letter) ? letter : "_"))
    .join(" ");

  const renderHangman = () => (
    <svg width="140" height="200" className="mx-auto mt-4">
      <line x1="10" y1="190" x2="130" y2="190" stroke="black" strokeWidth="4" />
      <line x1="40" y1="190" x2="40" y2="20" stroke="black" strokeWidth="4" />
      <line x1="40" y1="20" x2="100" y2="20" stroke="black" strokeWidth="4" />
      <line x1="100" y1="20" x2="100" y2="40" stroke="black" strokeWidth="4" />
      {wrongGuesses >= 1 && (
        <circle cx="100" cy="55" r="10" stroke="black" strokeWidth="3" fill="none" />
      )}
      {wrongGuesses >= 2 && (
        <line x1="100" y1="65" x2="100" y2="110" stroke="black" strokeWidth="3" />
      )}
      {wrongGuesses >= 3 && (
        <line x1="100" y1="75" x2="80" y2="95" stroke="black" strokeWidth="3" />
      )}
      {wrongGuesses >= 4 && (
        <line x1="100" y1="75" x2="120" y2="95" stroke="black" strokeWidth="3" />
      )}
      {wrongGuesses >= 5 && (
        <line x1="100" y1="110" x2="80" y2="140" stroke="black" strokeWidth="3" />
      )}
      {wrongGuesses >= 6 && (
        <line x1="100" y1="110" x2="120" y2="140" stroke="black" strokeWidth="3" />
      )}
    </svg>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 text-gray-800 p-6">
      <div className="bg-white shadow-2xl rounded-2xl p-10 w-full max-w-lg text-center border border-gray-200">
        <h1 className="text-5xl font-bold text-blue-700 mb-6">Hangman</h1>

        {renderHangman()}

        <h2 className="text-3xl font-mono tracking-widest my-6">{displayWord}</h2>

        {/* Clue Section */}
        <div className="mb-6">
          <button
            onClick={fetchClue}
            disabled={loadingClue || !word || clueUsed}
            className="px-5 py-2 bg-yellow-500 text-white font-semibold rounded-lg hover:bg-yellow-600 disabled:bg-gray-300 transition"
          >
            {loadingClue ? "Loading clue..." : clueUsed ? "Clue Used" : "Get Clue"}
          </button>

          {clue && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-300 rounded-lg text-gray-800 max-w-md mx-auto shadow-sm">
              <p className="italic text-sm">
                <span className="font-semibold text-yellow-800">Clue:</span> {clue}
              </p>
            </div>
          )}
          {error && <p className="text-red-600 mt-2">{error}</p>}
        </div>

        {/* Game States */}
        {gameOver && (
          <div className="text-center mb-4">
            <p className="text-red-600 font-semibold mb-3 text-lg">
              Game Over! The word was: <span className="font-bold">{word}</span>
            </p>
            <button
              onClick={fetchWord}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Play Again
            </button>
          </div>
        )}

        {winner && (
          <div className="text-center mb-4">
            <p className="text-green-600 font-semibold mb-3 text-lg">You Won!</p>
            <button
              onClick={fetchWord}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Play Again
            </button>
          </div>
        )}

        {/* Alphabet Buttons */}
        {!gameOver && !winner && (
          <div className="grid grid-cols-7 gap-2 justify-center mt-6">
            {ALPHABET.map((letter) => (
              <button
                key={letter}
                onClick={() => handleGuess(letter)}
                disabled={guessedLetters.includes(letter)}
                className={`px-3 py-2 rounded-md text-lg font-medium transition ${
                  guessedLetters.includes(letter)
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-blue-100 hover:bg-blue-200 text-blue-800"
                }`}
              >
                {letter}
              </button>
            ))}
          </div>
        )}

        <p className="mt-6 text-gray-700 text-lg">
          Wrong guesses: <span className="font-bold">{wrongGuesses}</span> / {maxWrong}
        </p>
      </div>
    </div>
  );
};

export default Hangman;
