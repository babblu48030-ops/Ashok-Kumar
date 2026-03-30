import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music } from 'lucide-react';

// Using reliable public domain / CC0 placeholder tracks
const TRACKS = [
  {
    id: 1,
    title: "Neon Drive (AI Synth)",
    artist: "CyberGen",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12"
  },
  {
    id: 2,
    title: "Digital Dreams",
    artist: "NeuralNet",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: "7:05"
  },
  {
    id: 3,
    title: "Grid Runner",
    artist: "AI.Audio",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: "5:44"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => {
        console.error("Audio playback failed:", e);
        setIsPlaying(false);
      });
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
      setProgress(percentage * 100);
    }
  };

  return (
    <div className="w-full bg-neutral-900/80 backdrop-blur-md border border-fuchsia-500/30 rounded-xl p-4 shadow-[0_0_20px_rgba(217,70,239,0.1)] flex flex-col gap-3">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onEnded={handleNext}
        onTimeUpdate={handleTimeUpdate}
      />

      {/* Track Info & Progress */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-neutral-800 rounded-md border border-fuchsia-500/50 flex items-center justify-center shadow-[0_0_10px_rgba(217,70,239,0.2)]">
          <Music className={`text-fuchsia-400 ${isPlaying ? 'animate-pulse' : ''}`} size={24} />
        </div>
        <div className="flex-1 overflow-hidden">
          <h3 className="text-fuchsia-400 font-bold truncate drop-shadow-[0_0_5px_rgba(217,70,239,0.5)]">
            {currentTrack.title}
          </h3>
          <p className="text-neutral-400 text-xs truncate">{currentTrack.artist}</p>
        </div>
        <div className="text-xs text-fuchsia-500/70 font-mono">
          {currentTrack.duration}
        </div>
      </div>

      {/* Progress Bar */}
      <div
        className="w-full h-1.5 bg-neutral-800 rounded-full cursor-pointer overflow-hidden relative"
        onClick={handleProgressClick}
      >
        <div
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 shadow-[0_0_10px_#d946ef]"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mt-1">
        <div className="flex items-center gap-2 w-1/3">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-neutral-400 hover:text-cyan-400 transition-colors cursor-pointer"
          >
            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              setIsMuted(false);
            }}
            className="w-20 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
        </div>

        <div className="flex items-center justify-center gap-4 w-1/3">
          <button
            onClick={handlePrev}
            className="text-neutral-300 hover:text-fuchsia-400 transition-colors hover:drop-shadow-[0_0_8px_rgba(217,70,239,0.8)] cursor-pointer"
          >
            <SkipBack size={24} />
          </button>
          <button
            onClick={togglePlay}
            className="w-10 h-10 flex items-center justify-center bg-neutral-800 border border-cyan-500/50 rounded-full text-cyan-400 hover:bg-cyan-500/20 hover:shadow-[0_0_15px_rgba(34,211,238,0.4)] transition-all cursor-pointer"
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
          </button>
          <button
            onClick={handleNext}
            className="text-neutral-300 hover:text-fuchsia-400 transition-colors hover:drop-shadow-[0_0_8px_rgba(217,70,239,0.8)] cursor-pointer"
          >
            <SkipForward size={24} />
          </button>
        </div>

        <div className="w-1/3 flex justify-end">
          <div className="flex gap-1 items-end h-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`w-1.5 bg-cyan-500 rounded-t-sm ${isPlaying ? 'animate-eq' : 'h-1'}`}
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
