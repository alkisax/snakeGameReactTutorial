import { useEffect, useState } from "react";
import GamePieces from "./GamePieces"

const GameState = () => {
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(parseInt(localStorage.getItem('highScore')) || 0)
  const [gameOver, setGameOver] = useState(false)
  const [collision, setcollisionType] = useState("")

  const handleGameover = (type) => {
    setGameOver(true)
    if (score > highScore) {
      setHighScore(score)
      localStorage.setItem("highscore", score.toString())
    }

    setcollisionType(type)
  }

  const handleResetGame = () => {
    setScore(0)
    setGameOver(false)
  }

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameOver && e.key === "Enter") {
        handleResetGame()
      }
    }

    window.addEventListener("keydown", handleKeyPress)
  },[gameOver])



  return ( 
    <div className="game-container">
      <p className="score">Score: {score}</p>
      <p className="high-score">High Score: {highScore}</p>
      {gameOver && (
        <div>
          <p className="game-over">
            Game Over! {collision === 'wall' ? "you hit the wall" : "you ate tourself"} 
          </p>
          <p className="game-over">
            Please press enter to start again
          </p>
        </div>
      )}
      {!gameOver && (
        <GamePieces
          score={score}
          setScore={setScore}
          onGameOver={(type) => handleGameover(type)}
        />
      )}
    </div>
   );
}
 
export default GameState;