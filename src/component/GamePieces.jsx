import { useEffect, useRef, useState } from "react";

const GamePieces = ({ score, setScore, onGameOver }) => {

  const canvasRef = useRef()
  const SNAKE_SPEED = 10
  const [apple, setApple] = useState({ x: 180, y: 100 }) // αρχική θέση του μήλου
  const [snake, setSnake] = useState([
    { x: 180, y: 100 },
    { x: 95, y: 50 }
  ]) // η αρχική θέση του φιδιού. έχει δύο σημεία, αρχή και τέλος
  const [direction, setDirection] = useState(null) // προς τα πού κινήτε το φίδι

  useEffect(() => {
    const canvas = canvasRef.current
    // console.log(canvasRef.current);

    //.getContext("2d") → is a built-in browser method (part of the standard Web Canvas API). That method returns an object full of drawing methods. Όλες οι παρακάτω εντολές .beginpath, .rect, .fillStyle .fill έρχονται απο εδώ απο το 2d
    const ctx = canvas.getContext("2d")

    const drawSnake = () => {
      // Για κάθε τμήμα (τετράγωνο) του φιδιού...
      snake.forEach((snakePark) => {
        ctx.beginPath() // Λες στο canvas: “από εδώ αρχίζει να σχεδιάζω ένα σχήμα”.
        ctx.rect(snakePark.x, snakePark.y, 14,14) // Δημιουργεί ένα ορθογώνιο στις συντεταγμένες x, y με συγκεκριμένο πλάτος και ύψος. Δεν το "γεμίζει" ακόμη — απλώς δηλώνει ποιο σχήμα θα σχεδιαστεί.
        ctx.fillStyle = "#90EE90"
        ctx.fill() // Γεμίζει το σχήμα που ορίστηκε (εδώ το rect) με το χρώμα του fillStyle.

        ctx.closePath() // Τερματίζει την "τρέχουσα διαδρομή" σχεδίασης.
      })
    }

    const drawApple = () => {
      ctx.beginPath();
      ctx.rect(apple.x, apple.y, 14, 14);
      ctx.fillStyle = "#FF0000";
      ctx.fill();
      ctx.closePath();
    }

    const moveSnake = () => {
      // if(direction) δηλαδή αν έχει πατηθεί ένα αρχικό κουμπί βέλους να ξεκινήσει το παιχνίδι
      if(direction) {
        setSnake((prevSnake) => {
          // prevSnake είναι ένα array από αντικείμενα με x, y (π.χ. [{x:180, y:100}, {x:165, y:100}, ...])
          const newSnake = [...prevSnake]
          // κεφάλι είναι το πρώτο στοιχείο
          const snakeHead = {x: newSnake[0].x, y: newSnake[0].y}

          // newSnake.length - 1 ξεκινάμε απο την ουρα
          for (let i = newSnake.length - 1; i>0; i--){
            //Κάθε κομμάτι παίρνει τη θέση του προηγούμενου. Αρα μας μένει να δούμε πως κινήτε το κεφάλι
            newSnake[i].x = newSnake[i-1].x
            newSnake[i].y = newSnake[i-1].y
          }

          // κίνηση του κεφαλιού
          // προσθέτω στις συντεταγμένες μου .Χ.Υ την ταχύτητα → αλλάζει θέση
          switch(direction) {
            case "right":
              snakeHead.x += SNAKE_SPEED 
              break;
            case "left":
              snakeHead.x -= SNAKE_SPEED
              break;
            case "up":
              snakeHead.y -= SNAKE_SPEED
              break;
            case "down":
              snakeHead.y += SNAKE_SPEED
              break;
            default: 
              break
          }

          // αυτα τα τρέχουμε κάθε φορά ουσιαστικά σε κάθε frame. Οπότε σε κάθε frame ελέγχουμε αν τρώι μιλο και αν συγκρούστικε
          newSnake[0] = snakeHead
          handleAppleCollision(newSnake)
          handleWallCollision(snakeHead)
          handleBodyCollision(newSnake);

          return newSnake
        })
      }
    }

    // έλεγχουμε αν εφαγε το μήλο, αυξάνουμε το σκόρ, δημιουργούμε νεο μήλο, μεγαλώνουμε το φίδι
    const handleAppleCollision = (newSnake) => {

      const snakeHead = newSnake[0]

      if(snakeHead.x === apple.x && snakeHead.y === apple.y) {
        setScore(score++) // ισως θα έπρεπε να γίνει με prev => prev + 1
        setApple({
          //SNAKE_SPEED → χωρίζει το πλάτος σε “κυβάκια” | * SNAKE_SPEED → το μετατρέπει πάλι σε pixel τιμή
          x: Math.floor((Math.random() * canvas.width) / SNAKE_SPEED) * SNAKE_SPEED,
          y: Math.floor((Math.random() * canvas.height) / SNAKE_SPEED) * SNAKE_SPEED
        })

        newSnake.push({
          x: newSnake[newSnake.length - 1].x,
          y: newSnake[newSnake.length - 1].y
        })
      }
    }

    const handleWallCollision = (snakehead) => {
      // snakehead.x + SNAKE_SPEED η θέση στον επόμενο frame
      if (snakehead.x + SNAKE_SPEED > canvas.width || snakehead.x + SNAKE_SPEED < 0) {
        onGameOver("wall")
      }
      if (snakehead.y + SNAKE_SPEED > canvas.height || snakehead.y + SNAKE_SPEED < 0) {
        onGameOver("wall")
      }    
    }

    const handleBodyCollision = (newSnake) => {
      const snakeHead = newSnake[0];
      for (let i = 1; i < newSnake.length; i++) {
        // ελέγχουμε αν η θέση του κεφαλιά είναι ίδια με την θέση κάθε κομματιού του σώματος
        if (snakeHead.x === newSnake[i].x && snakeHead.y === newSnake[i].y) {
          onGameOver("self"); 
        }
      }
    };

    const handleKeyPress = (e) => {
      switch(e.key){
        case "ArrowRight":
          setDirection("right")
          break
        case "ArrowLeft":
          setDirection("left")
          break
        case "ArrowUp":
          setDirection("up")
          break
        case "ArrowDown":
          setDirection("down")
          break
        default: 
          break
      }
    }

    // βάλαμε έναν event listener σε όλο το παραθυρο (αυτό το κάναμε εκτός jsx)
    window.addEventListener("keydown", handleKeyPress)

    //  kάθε 100 msec σβήσε όλο τον πίνακα και ζωγραφισέ τον ξανα. Αυτό μου δίνει την αίσθηση της κίνησης, αν πχ είναι 100ms είναι 10/frame/sec
    const interval = setInterval(() => {
      ctx.clearRect(0, 0, canvas.width, canvas.height) //Clears everything that was drawn on the canvas in the previous frame.
      drawSnake()
      drawApple()
      moveSnake()
    }, 100)

    // The return () => { ... } part in a useEffect is called a cleanup function. “When the component is destroyed or re-rendered, stop the timer.” It’s like setting an alarm clock every time you start the game, you need to cancel the old ones
    return () => {
      // σταματάει το ρολόι
      clearInterval(interval)
    }

  },[snake, direction]) // η σελίδα ξαναφορτώνει όποτε αλλάζει το φίδι ή η κατεύθηνσή του

  return (
    <>
    {/* Normally, in React, you don’t touch the real DOM directly — you just use JSX, and React manages updates for you. But sometimes (like with <canvas>, <video>, or <input>), you need to interact directly with the DOM element — e.g., to draw, play, focus, measure, etc. That’s where useRef() comes in. When React renders this line: <canvas ref={canvasRef} /> it automatically fills that object’s .current property with the real DOM element — the <canvas> tag in the browser. */}
      <canvas className="gameCanvas" ref={canvasRef} width={750} height={420} />
    </>
  );
}

export default GamePieces;