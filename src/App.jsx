import { useCallback, useEffect, useRef, useState } from "react";
import { GIFT_CONFIG } from "./giftConfig";
import StartOverlay from "./components/StartOverlay";
import WinterBackground from "./components/WinterBackground";
import GiftDelivery from "./components/GiftDelivery";
import FinalGiftStage from "./components/FinalGiftStage";

function useSantaVoice(src) {
  const stateRef = useRef(null);

  const stop = useCallback(() => {
    stateRef.current?.voice?.stop();
    stateRef.current?.player?.pause();
  }, []);

  const prime = useCallback(() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (stateRef.current?.context) {
      stateRef.current.context.resume().catch(() => {});
      return;
    }
    let ctx;
    try {
      ctx = new AudioCtx();
    } catch {
      return;
    }
    const entry = { context: ctx };
    stateRef.current = entry;
    ctx.resume().catch(() => {});
    fetch(src)
      .then((res) => res.arrayBuffer())
      .then((buf) => ctx.decodeAudioData(buf))
      .then((decoded) => {
        entry.buffer = decoded;
      })
      .catch(() => {});
  }, [src]);

  const play = useCallback(
    (wanted) => {
      if (!wanted || document.hidden) return;
      const entry = stateRef.current || (stateRef.current = {});
      if (entry.buffer && entry.context?.state === "running") {
        const srcNode = entry.context.createBufferSource();
        const gain = entry.context.createGain();
        gain.gain.value = 0.65;
        srcNode.buffer = entry.buffer;
        srcNode.connect(gain).connect(entry.context.destination);
        entry.voice = srcNode;
        srcNode.onended = () => {
          entry.voice = null;
          srcNode.disconnect();
          gain.disconnect();
        };
        srcNode.start();
      } else {
        entry.player = new Audio(src);
        entry.player.volume = 0.65;
        entry.player.play().catch(() => {});
      }
    },
    [src]
  );

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      stop();
      stateRef.current?.context?.close().catch(() => {});
      stateRef.current = null;
    };
  }, [stop]);

  return { prime, play };
}

export default function App() {
  const [stage, setStage] = useState("intro");
  const [winter, setWinter] = useState(null);
  const [reading, setReading] = useState(false);
  const [playing, setPlaying] = useState(false);

  const backdropRef = useRef(null);
  const audioRef = useRef(null);
  const fadeRafRef = useRef(0);
  const musicPermRef = useRef({ allowed: false, wanted: true });

  const { prime: primeVoice, play: playVoice } = useSantaVoice(GIFT_CONFIG.santaLaughFile);

  const fadeAudioTo = useCallback((el, targetVol, durationMs = 1100) => {
    cancelAnimationFrame(fadeRafRef.current);
    const startVol = el.volume;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / durationMs);
      el.volume = startVol + (targetVol - startVol) * (p * (2 - p));
      if (p < 1) fadeRafRef.current = requestAnimationFrame(step);
    }
    fadeRafRef.current = requestAnimationFrame(step);
  }, []);

  const syncMusic = useCallback(() => {
    const el = audioRef.current;
    if (!el?.getAttribute("src")) return;
    if (musicPermRef.current.allowed && musicPermRef.current.wanted && !document.hidden) {
      if (el.paused) {
        el.volume = 0.05;
        el.play()
          .then(() => fadeAudioTo(el, 0.85))
          .catch(() => {});
      }
    } else {
      cancelAnimationFrame(fadeRafRef.current);
      el.pause();
    }
  }, [fadeAudioTo]);

  const setMusicAllowed = useCallback(
    (allowed) => {
      musicPermRef.current.allowed = allowed;
      syncMusic();
    },
    [syncMusic]
  );

  const handleIntroActive = useCallback(
    (active) => {
      if (active && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        primeVoice();
      }
      setMusicAllowed(active);
    },
    [primeVoice, setMusicAllowed]
  );

  const handleIntroFinish = useCallback((treeScene) => {
    if (treeScene) {
      setWinter({
        scene: treeScene,
        tree: treeScene.winterTree,
        weather: treeScene.weather,
      });
    }
    setStage("letter");
  }, []);

  const handleArrived = useCallback(() => {
    setWinter((prev) => (prev ? { tree: prev.tree, weather: prev.weather } : null));
  }, []);

  const toggleMusic = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    musicPermRef.current.wanted = el.paused;
    syncMusic();
  }, [syncMusic]);

  useEffect(() => {
    syncMusic();
    document.addEventListener("visibilitychange", syncMusic);
    return () => {
      cancelAnimationFrame(fadeRafRef.current);
      document.removeEventListener("visibilitychange", syncMusic);
    };
  }, [syncMusic]);

  // Preload 3D snow scene chunk silently while in village/letter stage
  useEffect(() => {
    if (stage !== "letter") return;
    const load = () => import("./utils/snowScene3D").catch(() => {});
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(load, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(load, 800);
    return () => window.clearTimeout(id);
  }, [stage]);

  const musicSrc = GIFT_CONFIG.musicFile;

  return (
    <>
      <audio
        ref={audioRef}
        id="christmasAudio"
        src={musicSrc}
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      {(stage === "intro" || stage === "letter") && (
        <WinterBackground
          intro={stage === "intro"}
          backdropRef={backdropRef}
          winter={winter}
          reading={reading}
          onArrived={handleArrived}
        />
      )}

      {stage === "intro" && (
        <StartOverlay
          words={GIFT_CONFIG.introLines}
          recipientName={GIFT_CONFIG.recipientName}
          backdropRef={backdropRef}
          onFinish={handleIntroFinish}
          onActive={handleIntroActive}
          hasMusic={Boolean(musicSrc)}
          playing={playing}
          toggleMusic={toggleMusic}
        />
      )}

      {stage === "letter" && !winter?.scene && (
        <>
          <GiftDelivery
            config={GIFT_CONFIG}
            onLaugh={() => playVoice(musicPermRef.current.wanted)}
            onReadingChange={setReading}
            onOpen={() => setMusicAllowed(true)}
            onNext={() => {
              setWinter(null);
              setStage("final");
            }}
          />
          {musicSrc && (
            <button
              id="musicControl"
              type="button"
              className={`music-control${playing ? " playing" : ""}`}
              onClick={toggleMusic}
              aria-label={playing ? "Tạm dừng nhạc" : "Phát nhạc"}
            >
              {playing ? "⏸" : "▶"}
            </button>
          )}
        </>
      )}

      {stage === "final" && (
        <>
          <FinalGiftStage
            gift={GIFT_CONFIG.finalGift}
            onBack={() => setStage("letter")}
          />
          {musicSrc && (
            <button
              id="musicControl"
              type="button"
              className={`music-control${playing ? " playing" : ""}`}
              onClick={toggleMusic}
              aria-label={playing ? "Tạm dừng nhạc" : "Phát nhạc"}
            >
              {playing ? "⏸" : "▶"}
            </button>
          )}
        </>
      )}
    </>
  );
}
