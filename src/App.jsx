import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Helper to generate particles
const generateParticles = (count) => {
  return Array.from({ length: count }).map((_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 250 + Math.random() * 300; // Far spread distance
    return {
      id: i,
      startX: (Math.random() - 0.5) * 160, // Spread around the button horizontally
      startY: 120 + Math.random() * 60,    // Start around the button's vertical position
      endX: Math.cos(angle) * distance,
      endY: Math.sin(angle) * distance,
      size: Math.random() * 4 + 2,
    };
  });
};

export default function App() {
  const [appState, setAppState] = useState('writing'); // 'writing', 'releasing', 'released'
  const [text, setText] = useState('');
  const [showReset, setShowReset] = useState(false);
  const [particles, setParticles] = useState([]);

  // Trigger the released state after the dissolve animation finishes
  useEffect(() => {
    if (appState === 'releasing') {
      setParticles(generateParticles(45)); // Generate slightly more particles for a richer explosion

      const releaseTimer = setTimeout(() => {
        setAppState('released');
        setText(''); // Clear text from state completely
      }, 4500); // Increased to let the outward spread finish

      return () => clearTimeout(releaseTimer);
    }
  }, [appState]);

  // Show reset button 3 seconds after entering 'released' state
  useEffect(() => {
    if (appState === 'released') {
      const resetTimer = setTimeout(() => {
        setShowReset(true);
      }, 3000);

      return () => clearTimeout(resetTimer);
    } else {
      setShowReset(false); // Reset this when not in released state
    }
  }, [appState]);

  const handleRelease = () => {
    if (text.trim().length > 0) {
      setAppState('releasing');
    }
  };

  const handleReset = () => {
    setAppState('writing');
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-950 p-4 md:p-6 selection:bg-zinc-800">
      <main className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center relative min-h-[60vh]">

        {/* The Golden Circle and Particles - Only in 'releasing' state */}
        <AnimatePresence>
          {appState === 'releasing' && (
            <>
              {/* Golden Core Base */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.2, 0.8, 1.5], opacity: [0, 0.8, 0.4, 0] }}
                transition={{ duration: 3.5, times: [0, 0.3, 0.6, 1], ease: "easeInOut" }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-amber-500/10 blur-xl border border-amber-300/30 z-10 pointer-events-none"
                style={{ boxShadow: "0 0 60px 20px rgba(251, 191, 36, 0.15)" }}
              />

              {/* Intense Golden Center */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
                transition={{ duration: 3.5, times: [0, 0.4, 1], ease: "easeInOut" }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-amber-200 blur-[2px] z-20 pointer-events-none"
                style={{ boxShadow: "0 0 25px 8px rgba(253, 230, 138, 0.8)" }}
              />

              {/* Particles flying from button area into the golden circle and spreading out */}
              {particles.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{
                    x: p.startX,
                    y: p.startY,
                    opacity: 0,
                    scale: 0
                  }}
                  animate={{
                    x: [p.startX, 0, (Math.random() - 0.5) * 20, p.endX],
                    y: [p.startY, 0, (Math.random() - 0.5) * 20, p.endY],
                    opacity: [0, 1, 0.9, 0], // Fade in, hover brightly, spread and fade out
                    scale: [0, 1.5, 1.5, 0]
                  }}
                  transition={{
                    duration: 4.5,
                    times: [0, 0.35, 0.5, 1], // 0->1.5s converge, 1.5s->2.25s linger, 2.25->4.5 spread
                    ease: "easeInOut"
                  }}
                  className="absolute top-1/2 left-1/2 w-1.5 h-1.5 rounded-full bg-amber-100 z-30 pointer-events-none"
                  style={{
                    width: p.size,
                    height: p.size,
                    boxShadow: "0 0 10px 2px rgba(251, 191, 36, 0.9)"
                  }}
                />
              ))}
            </>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {(appState === 'writing' || appState === 'releasing') && (
            <motion.div
              key="interaction-area"
              className="w-full flex flex-col items-center gap-8 relative z-20"
              initial={{ opacity: 0 }}
              animate={
                appState === 'releasing'
                  ? { opacity: 0, filter: "blur(12px)", y: -40, scale: 0.95 }
                  : { opacity: 1, filter: "blur(0px)", y: 0, scale: 1 }
              }
              transition={{
                duration: appState === 'releasing' ? 3.0 : 0.8,
                ease: "easeInOut"
              }}
              exit={{ opacity: 0 }}
            >
              <div className="relative w-full">
                {/* Subtle highlight around textarea in writing state */}
                <motion.div
                  className="absolute inset-0 bg-zinc-900/30 rounded-3xl border border-zinc-800/50 pointer-events-none"
                  animate={{
                    boxShadow: text.length > 0 && appState === 'writing'
                      ? "0 0 30px 2px rgba(255,255,255,0.03)"
                      : "0 0 0px 0px rgba(0,0,0,0)"
                  }}
                  transition={{ duration: 1 }}
                />

                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  disabled={appState === 'releasing'}
                  placeholder="Type out every fear, every tear, and everything you're holding in..."
                  className="w-full h-64 md:h-80 bg-transparent text-zinc-300 placeholder:text-zinc-600/60 text-xl md:text-2xl leading-relaxed text-center resize-none outline-none border-none focus:ring-0 disabled:opacity-80 p-6 md:p-10 relative z-10"
                  spellCheck="false"
                />
              </div>

              <AnimatePresence>
                {text.trim().length > 0 && appState === 'writing' && (
                  <motion.button
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8, filter: "blur(8px)", y: -10 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    onClick={handleRelease}
                    className="px-10 py-3 text-sm tracking-widest text-zinc-300 hover:text-white transition-all duration-500 rounded-full border border-zinc-700/80 hover:border-zinc-500 bg-zinc-800/60 hover:bg-zinc-700/80 backdrop-blur-md shadow-lg"
                  >
                    RELEASE
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {appState === 'released' && (
            <motion.div
              key="comfort-area"
              className="absolute inset-0 flex flex-col items-center justify-center text-center w-full z-40 pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 2, ease: "easeOut", staggerChildren: 1.5 }}
            >
              <div className="space-y-4 mb-16">
                <motion.p
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 2, delay: 0.5 }}
                  className="text-xl md:text-2xl text-zinc-400 font-light tracking-wide"
                >
                  Everything is going to be Alright.
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 2, delay: 2.5 }}
                  className="text-xl md:text-2xl text-zinc-400 font-light tracking-wide"
                >
                  You are strong
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 2, delay: 4.5 }}
                  className="text-xl md:text-2xl text-zinc-400 font-light tracking-wide"
                >
                  and you are not alone.
                </motion.p>
              </div>

              <AnimatePresence>
                {showReset && (
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2 }}
                    onClick={handleReset}
                    className="absolute bottom-0 text-sm md:text-base text-zinc-600 hover:text-zinc-400 transition-colors duration-700 tracking-wide pointer-events-auto"
                  >
                    Breathe, and write again if you need to.
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
