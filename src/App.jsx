import { useEffect, useRef, useState } from "react";

function LetterCheck({ word, userWord, isCurrentWord, isOldWord }) {
  userWord = String(userWord);
  const letters = word.split("");

  return (
    <>
      {letters.map((l, i) => {
        const letterColor = () => {
          if (userWord.length <= i) {
            if (isCurrentWord) {
              return "text-white";
            }
            if (isOldWord) {
              return "text-gray-400";
            }
            return "text-red-600";
          }
          if (l == userWord[i]) {
            return "text-green-600";
          } 
          if (l.toLowerCase() == userWord[i].toLowerCase()) {
            return "text-yellow-400";
          }
          return "text-red-600";  
        }
        return (
          <span key={i} className={letterColor()}>
            {l}
          </span>
        );
      })}
      <span> </span>
    </>
  );
}

function Text({ text, userWord, wordHistory, userIndex }) {
  const stringVector = String(text).split(" ");
  return stringVector.map((word, i) => {
    let u;
    let isCurrentWord = false;
    let isOldWord = false;
    if (i == userIndex) {
      u = userWord;
      isCurrentWord = true;
    } else if (i < userIndex) {
      u = wordHistory[i];
    } else {
      u = "";
      isOldWord = true;
    }
    return (
      <span key={i}>
        <LetterCheck
        word={word}
        userWord={u}
        isCurrentWord={isCurrentWord}
        isOldWord={isOldWord}
      />
      </span>
    );
  });
};


function App() {
  const userId = "test0"
  const [usertext, setUsertext] = useState("");
  const [text, setText] = useState("");
  const [author, setaAuthor] = useState("");
  const [userIndex, setUserIndex] = useState(0);
  const [wordHistory, setWordHistory] = useState([]);
  const [score, setScore] = useState([]);
  const [isGameFinished, setIsGameFinished] = useState(false)

  
  // time
  const [elapsedTime, setElapsedTime] = useState(0);
  const startingTimeRef = useRef(null)
  const intervalRef = useRef(null)
 
  const timerStart = () => {
    if (intervalRef.current) {
    clearInterval(intervalRef.current);
    }
    startingTimeRef.current = Date.now()
    intervalRef.current = setInterval(() => {
      setElapsedTime(Date.now() - startingTimeRef.current)
    }, 990);
  }

  const timerStop = () => {
  setElapsedTime(Date.now() - startingTimeRef.current)
  clearInterval(intervalRef.current);
  intervalRef.current = null;
  }
  // time

  useEffect(() => {
    setScore(calcCurrentScore());
  }, [wordHistory]);

    const getRandomQuote = () => {
    setUserIndex(0);
    setWordHistory([]);
    fetch("https://dummyjson.com/quotes/random")
      .then((response) => response.json())
      .then((data) => {
        setText(data.quote);
        setaAuthor(data.author);
      });
  };

  const calcCurrentScore = () => {
    const score = {
      wrongLetters: 0,
      wrongLettersNoCase: 0,
      totalLetters: 0,
      wrongWords: 0,
      wrongWordsNoCase: 0,
      totalWords: 0,
    };

    let mywords = wordHistory;
    let mytext = text.split(" ");
    let currentIndex = userIndex;

    for (let i = 0; i < currentIndex; i++) {
      if (mywords[i] !== mytext[i]) {
        score.wrongWords++;
      }
      if (mywords[i].toLowerCase() !== mytext[i].toLowerCase()) {
        score.wrongWordsNoCase++;
      }
      score.totalWords++;
      for (let j = 0; j < mytext[i].length; j++) {
        if (j >= mywords[i].length) {
          score.wrongLetters++;
          score.wrongLettersNoCase++;
        } else {
          if (mywords[i][j] !== mytext[i][j]) {
            score.wrongLetters++;
          }
          if (mywords[i][j].toLowerCase() !== mytext[i][j].toLowerCase()) {
            score.wrongLettersNoCase++;
          }
        }
        score.totalLetters++;
      }
    }
    return score;
  };

  const txtChanged = (e) => {
    if (startingTimeRef.current === null){
      timerStart();
    }
    if (e.target.value.split(" ").length == 1) {
      setUsertext(e.target.value);
    } else {
      setWordHistory([...wordHistory, usertext]);
      setUserIndex(userIndex + 1);
      setUsertext("");
      if (userIndex == text.split(" ").length - 1) {
        finishedText()
      }
    }
  };

  const finishedText = () => {
    timerStop();
    calcCurrentScore();
    setIsGameFinished(true);
  }

  useEffect(() => {
    if (isGameFinished && score.totalWords === wordHistory.length){
      const finalStats = {
      userId: userId,
      timeStamp:  Date.now(),
      score: score,
      elapsedTime: elapsedTime
      }
      fetch("http://localhost:3000/print", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
        body: JSON.stringify(finalStats),
      })
      console.log("fetched:")
      console.log(finalStats)
    }
  }, [isGameFinished, score])
  

  useEffect(() => {
    getRandomQuote();
  }, []);

  const newGame = () => {
  if (intervalRef.current) {
    clearInterval(intervalRef.current);
  }
  startingTimeRef.current = null;
  intervalRef.current = null;
  setUsertext("");
  setText("");
  setaAuthor("");
  setUserIndex(0);
  setWordHistory([]);
  setScore([]);
  setIsGameFinished(false);
  setElapsedTime(0);

  getRandomQuote();
  setIsGameFinished(false)
  }

  return (
    <div className="container mx-auto px-4 w-full max-w-2xl gameDiv">
      {elapsedTime}
      <div className="min-h-56">
        <Text
          text={text}
          userWord={usertext}
          userIndex={userIndex}
          wordHistory={wordHistory}
        />
      </div>
      <br />
      <br />
      {
      !isGameFinished 
      ? 
      <input
        type="text"
        value={usertext}
        onChange={txtChanged}
        className="text-center bg-white w-full text-black "
      />
      :
      <button onClick={newGame} >NEXT GAME</button>
      }
      <br />
      <br />

      <div className="grid grid-cols-1 gap-4">
        <div className="grid grid-cols-2 gap-2">
          <div>{author}</div>
          <div onClick={getRandomQuote} className="text-left">
            {" "}
            Random{" "}
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <div>item</div>
          <div>Errors</div>
          <div>Accuracy</div>
          <div>WPM</div>

          <div>Words</div>
          <div>{score?.wrongWordsNoCase}</div>
          <div>
            {(score?.totalWords
              ? 100 - (score?.wrongWordsNoCase * 100.0) / score?.totalWords
              : 100
            ).toFixed(1)}
            %
          </div>
          <div>
            {(score?.totalWords/(elapsedTime/1000)*60).toFixed(1)}
          </div>

          <div>Letters</div>
          <div>{score?.wrongLettersNoCase}</div>
          <div>
            {(score?.totalLetters
              ? 100 - (score?.wrongLettersNoCase * 100.0) / score?.totalLetters
              : 100
            ).toFixed(1)}
            %
          </div>
          <div>
            {(score?.totalLetters/(elapsedTime/1000 )*60).toFixed(1)}
          </div>
        </div>
      </div>

      <br />
    </div>
  );
}

export default App;
