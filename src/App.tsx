/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) {
      setHighScore(newScore);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-between p-6 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-fuchsia-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-600/20 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-2xl flex justify-between items-end mb-8 z-10">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
            NEON.SNAKE
          </h1>
          <p className="text-cyan-500/70 text-sm mt-1 uppercase tracking-widest">Sys.V_2.0 // Online</p>
        </div>
        <div className="text-right flex flex-col items-end">
          <div 
            className="glitch-text text-5xl md:text-6xl text-fuchsia-500 drop-shadow-[0_0_12px_rgba(217,70,239,0.9)] leading-none mb-1 tracking-widest"
            data-text={`SCORE:${score.toString().padStart(4, '0')}`}
          >
            SCORE:{score.toString().padStart(4, '0')}
          </div>
          <div 
            className="glitch-text text-2xl md:text-3xl text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.9)] leading-none tracking-widest"
            data-text={`HI:${highScore.toString().padStart(4, '0')}`}
            style={{ animationDelay: '0.3s' }}
          >
            HI:{highScore.toString().padStart(4, '0')}
          </div>
        </div>
      </header>

      {/* Game Area */}
      <main className="flex-1 flex items-center justify-center w-full z-10 mb-8">
        <SnakeGame onScoreChange={handleScoreChange} />
      </main>

      {/* Music Player */}
      <footer className="w-full max-w-2xl z-10">
        <MusicPlayer />
      </footer>
    </div>
  );
}
