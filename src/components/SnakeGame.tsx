import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, RotateCcw } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 }; // UP
const BASE_SPEED = 150;

interface Point { x: number; y: number; }

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const directionRef = useRef(direction);
  const lastProcessedDirectionRef = useRef(direction);

  // Generate random food
  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    lastProcessedDirectionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setIsStarted(true);
    setIsPaused(false);
    onScoreChange(0);
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys and space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (!isStarted || gameOver) {
        if (e.key === ' ' || e.key === 'Enter') {
          resetGame();
        }
        return;
      }

      if (e.key === ' ' || e.key === 'Escape') {
        setIsPaused(p => !p);
        return;
      }

      const { x: lastX, y: lastY } = lastProcessedDirectionRef.current;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (lastY !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (lastY !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (lastX !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (lastX !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isStarted, gameOver]);

  // Game Loop
  useEffect(() => {
    if (!isStarted || gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        lastProcessedDirectionRef.current = currentDir;

        const newHead = {
          x: head.x + currentDir.x,
          y: head.y + currentDir.y,
        };

        // Wall Collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Self Collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Food Collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setFood(generateFood(newSnake));
          onScoreChange((newSnake.length - 1) * 10);
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    // Speed increases slightly as snake grows, capped at 60ms
    const currentSpeed = Math.max(60, BASE_SPEED - (snake.length * 2));
    const timeoutId = setTimeout(moveSnake, currentSpeed);

    return () => clearTimeout(timeoutId);
  }, [snake, isStarted, gameOver, isPaused, food, generateFood, onScoreChange]);

  return (
    <div className="relative w-full max-w-[400px] aspect-square bg-neutral-950/80 border border-cyan-500/30 rounded-xl shadow-[0_0_30px_rgba(34,211,238,0.1)] overflow-hidden flex flex-col">
      {/* Grid Background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: 'linear-gradient(#22d3ee 1px, transparent 1px), linear-gradient(90deg, #22d3ee 1px, transparent 1px)',
          backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
        }}
      />

      {/* Game Board */}
      <div className="flex-1 relative">
        {snake.map((segment, index) => {
          const isHead = index === 0;
          return (
            <div
              key={`${segment.x}-${segment.y}-${index}`}
              className={`absolute rounded-sm transition-all duration-75 ${
                isHead
                  ? 'bg-cyan-400 shadow-[0_0_12px_#22d3ee] z-10'
                  : 'bg-cyan-600/80 shadow-[0_0_8px_rgba(8,145,178,0.8)]'
              }`}
              style={{
                width: `${100 / GRID_SIZE}%`,
                height: `${100 / GRID_SIZE}%`,
                left: `${(segment.x / GRID_SIZE) * 100}%`,
                top: `${(segment.y / GRID_SIZE) * 100}%`,
                transform: 'scale(0.9)', // Slight gap between segments
              }}
            />
          );
        })}

        {/* Food */}
        <div
          className="absolute bg-fuchsia-500 rounded-full shadow-[0_0_15px_#d946ef] animate-pulse"
          style={{
            width: `${100 / GRID_SIZE}%`,
            height: `${100 / GRID_SIZE}%`,
            left: `${(food.x / GRID_SIZE) * 100}%`,
            top: `${(food.y / GRID_SIZE) * 100}%`,
            transform: 'scale(0.8)',
          }}
        />
      </div>

      {/* Overlays */}
      {(!isStarted || gameOver || isPaused) && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
          {gameOver ? (
            <>
              <h2 className="text-3xl font-bold text-fuchsia-500 drop-shadow-[0_0_10px_#d946ef] mb-2">SYSTEM FAILURE</h2>
              <p className="text-cyan-400 mb-6">FINAL SCORE: {(snake.length - 1) * 10}</p>
              <button
                onClick={resetGame}
                className="flex items-center gap-2 px-6 py-3 bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 rounded-lg hover:bg-cyan-500/40 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all cursor-pointer"
              >
                <RotateCcw size={20} /> REBOOT
              </button>
            </>
          ) : !isStarted ? (
            <>
              <h2 className="text-2xl font-bold text-cyan-400 drop-shadow-[0_0_10px_#22d3ee] mb-6 tracking-widest">INITIALIZE SEQUENCE</h2>
              <button
                onClick={resetGame}
                className="flex items-center gap-2 px-6 py-3 bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 rounded-lg hover:bg-cyan-500/40 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all cursor-pointer"
              >
                <Play size={20} /> START
              </button>
              <p className="text-neutral-500 text-xs mt-4">Use Arrow Keys or WASD to move</p>
            </>
          ) : isPaused ? (
            <>
              <h2 className="text-2xl font-bold text-cyan-400 drop-shadow-[0_0_10px_#22d3ee] mb-6 tracking-widest">PAUSED</h2>
              <button
                onClick={() => setIsPaused(false)}
                className="flex items-center gap-2 px-6 py-3 bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 rounded-lg hover:bg-cyan-500/40 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all cursor-pointer"
              >
                <Play size={20} /> RESUME
              </button>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
