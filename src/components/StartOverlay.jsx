import { useEffect, useId, useRef, useState } from "react";
import { createIntroPlayback, preloadIntroVideo } from "../utils/treeEngine";

function cleanName(name) {
  const s = typeof name === "string" ? name.trim().normalize("NFC") : "";
  return s === "Noël" || s.toLocaleLowerCase("vi") === "bạn" ? "" : s;
}

function WavingSanta({ className }) {
  const uid = useId();
  const url = (name) => `url(#${uid}${name})`;
  return (
    <svg className={className} viewBox="0 0 120 145" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}coat`} x2=".95" y2=".7">
          <stop stopColor="#f48376" />
          <stop offset=".31" stopColor="#c44550" />
          <stop offset=".70" stopColor="#972e43" />
          <stop offset="1" stopColor="#642941" />
        </linearGradient>
        <linearGradient id={`${uid}fur`} x2=".54" y2="1">
          <stop stopColor="#fff7e7" />
          <stop offset=".54" stopColor="#f0e9da" />
          <stop offset="1" stopColor="#b9c6d4" />
        </linearGradient>
        <radialGradient id={`${uid}skin`} cx=".4" cy=".36" r=".8">
          <stop stopColor="#ffe1b8" />
          <stop offset=".74" stopColor="#e9a687" />
          <stop offset="1" stopColor="#cb7a70" />
        </radialGradient>
        <g id={`${uid}left-boot`}>
          <path d="M43 116 61 117 58 136Q51 142 30 137Q28 131 38 129Z" fill="#27394a" stroke="#243047" strokeWidth="2" />
          <path d="M30 136q15 4 28 0" fill="none" stroke="#b0afb1" strokeWidth="2" />
        </g>
        <g id={`${uid}right-boot`}>
          <path d="M70 116 83 113 87 128Q100 129 101 135Q92 142 72 137Z" fill="#27394a" stroke="#243047" strokeWidth="2" />
          <path d="M73 137q15 3 27-2" fill="none" stroke="#b0afb1" strokeWidth="2" />
        </g>
      </defs>
      <use className="santa-left-boot" href={`#${uid}left-boot`} />
      <use className="santa-right-boot" href={`#${uid}right-boot`} />
      <g className="santa-upper-body">
        <path d="M33 109Q31 86 45 67Q58 60 73 66Q90 76 91 115Q66 129 30 117Z" fill={url("coat")} stroke="#81354a" strokeWidth="1.5" />
        <path d="M45 71Q39 85 38 111m34-44q8 16 9 46" fill="none" stroke="#f49b80" strokeOpacity=".55" strokeWidth="1.8" />
        <path d="M69 77 70 115" stroke="#d8ac7c" strokeWidth="1.6" fill="none" />
        <path d="M33 92Q62 101 89 90l1 8q-26 12-57 2Z" fill="#3d3441" />
        <path d="m60 95 12-.3.4 8-12 .3Z" stroke="#e7c18e" strokeWidth="2.7" fill="none" />
        <path d="M30 111Q61 123 91 109l2 9q-28 14-65 2Z" fill={url("fur")} />
        <path d="m41 115 2 3 3-2m30-1 3 2 2-3" fill="none" stroke="#bac5ca" strokeWidth="1.3" />
        <g className="santa-lowered-arm">
          <path d="M40 69Q24 70 16 95l11 6q16-12 21-27Z" fill={url("coat")} stroke="#92394b" />
          <path d="m15 92 14 6-4 8-13-7Z" fill={url("fur")} />
          <path d="M15 98q-11 7-5 14 6 5 13-6 4 0 4-5Z" fill="#445b69" stroke="#334653" />
        </g>
        <g className="santa-wave">
          <path d="M77 69q13 4 22-13l9 7q-8 26-27 23Z" fill={url("coat")} stroke="#863747" />
          <path d="m96 55 9-5 8 12-10 6Z" fill={url("fur")} />
          <path d="M101 52q-6-7-3-10 3-3 6 2-3-12 4-12 7 0 8 10 1 8-8 14Z" fill="#405b68" stroke="#344651" />
          <path d="m106 39 4 3 3-3" fill="none" stroke="#ebd6ac" strokeWidth="1.3" />
        </g>
        <g className="santa-head">
          <path d="M34 43Q28 53 37 68q5 11 16 13l-1 5q19-2 27-15 8-7 5-23Z" fill={url("fur")} stroke="#c8d1d3" strokeWidth="1.1" />
          <path d="M38 42q7-16 27-15 16 2 17 16 2 20-20 23-23 0-24-24Z" fill={url("skin")} />
          <ellipse cx="44" cy="54" rx="4.5" ry="2.6" fill="#e58c80" />
          <ellipse cx="75" cy="52" rx="4.5" ry="2.6" fill="#e58c80" />
          <path d="M44 46q5-4 9-1m13-1q4-3 9-1" fill="none" stroke="#fff5e2" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M46 50q3-3 6-.5m16-.5q2.6-3 5-.6" fill="none" stroke="#453b42" strokeWidth="2.1" strokeLinecap="round" />
          <path className="santa-mouth" d="M54 61q9-5 15-1-1 10-8 10-6-1-7-9Z" fill="#794552" />
          <path d="M60 56q-6-4-11 1-6 6-13 3 3 9 13 7 7-1 12-7 7 8 15 4 5-2 6-7-6 3-11-1-5-4-11 0Z" fill="#fff6e6" />
          <ellipse cx="60.5" cy="54.5" rx="6.4" ry="4.5" fill="#de9180" />
          <path d="M57 53q3-2 5-1" fill="none" stroke="#f9c4a1" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M40 64q1 7 8 10m8 1q2 4 0 6m14-12q-1 5-5 8" fill="none" stroke="#bfc9cb" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M33 40Q29 24 20 27q-5 2-9 9Q9 16 26 12q22-12 39-1 11 6 16 21Z" fill={url("coat")} stroke="#923e4d" strokeWidth="1.5" />
          <path d="M21 23q7-11 22-12m15 3q-6 5-14 7" fill="none" stroke="#ee9380" strokeWidth="1.6" />
          <path d="M31 36q23-12 49-9 6 3 5 11-25-3-50 10-6-2-4-12Z" fill={url("fur")} stroke="#c0c9cc" />
          <path d="m38 37 3 2 2-4m25-4 3 2 2-3" fill="none" stroke="#c7d1d0" strokeWidth="1.2" />
          <circle cx="13" cy="35" r="6.5" fill={url("fur")} />
        </g>
      </g>
    </svg>
  );
}

export default function StartOverlay({
  words,
  recipientName,
  backdropRef,
  onFinish,
  onActive,
  hasMusic,
  playing,
  toggleMusic,
}) {
  const displayRecipient = cleanName(recipientName);
  const particleCanvasRef = useRef(null);
  const videoRef = useRef(null);
  const startFnRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    document.body.classList.add("intro-stage");
    return () => document.body.classList.remove("intro-stage");
  }, []);

  useEffect(() => {
    let idleId;
    let fallbackTimer;
    const pCanvas = particleCanvasRef.current;
    const treeCanvas = backdropRef.current;
    const vid = videoRef.current;
    const isCoarse =
      matchMedia("(pointer: coarse)").matches ||
      /Android|iPhone|iPad|iPod|IEMobile/i.test(navigator.userAgent);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const engine = createIntroPlayback(pCanvas, treeCanvas, vid, isCoarse, onFinish);

    let active = false;
    let pendingWords = null;
    let useFallback = false;
    let prepared = false;
    let timedOut = false;

    function computeState() {
      if (reducedMotion.matches || !engine) return "skip";
      if (!prepared) return "loading";
      if (!vid.error && vid.readyState >= vid.HAVE_ENOUGH_DATA) return "ready";
      if (vid.error || timedOut) return "fallback";
      return "loading";
    }

    function syncStatus() {
      if (!active) setStatus(computeState());
    }

    function doPrepare() {
      idleId = undefined;
      if (active || reducedMotion.matches || document.hidden) return;
      engine.prepare(window.innerWidth, window.innerHeight);
      prepared = true;
      syncStatus();
    }

    function handleResize() {
      if (active) engine?.resize(window.innerWidth, window.innerHeight);
    }

    function handleVisibility() {
      if (!active) {
        if (engine && !reducedMotion.matches && !document.hidden) {
          preloadIntroVideo(vid);
          if (!prepared && idleId === undefined) {
            idleId = window.requestIdleCallback
              ? window.requestIdleCallback(doPrepare, { timeout: 400 })
              : window.setTimeout(doPrepare, 0);
          }
          if (fallbackTimer === undefined) {
            fallbackTimer = window.setTimeout(() => {
              timedOut = true;
              syncStatus();
            }, 6000);
          }
        }
        syncStatus();
        return;
      }
      onActive(!document.hidden);
      if (document.hidden) {
        engine?.pause();
        return;
      }
      if (reducedMotion.matches || !engine) {
        engine?.pause();
        onFinish();
        return;
      }
      if (pendingWords) {
        engine.start(pendingWords, window.innerWidth, window.innerHeight, useFallback);
        pendingWords = null;
      } else {
        handleResize();
        engine.resume();
      }
    }

    startFnRef.current = (wList) => {
      const s = computeState();
      if (active || s === "loading") {
        syncStatus();
        return;
      }
      useFallback = s === "fallback";
      pendingWords = wList;
      active = true;
      setStarted(true);
      handleVisibility();
    };

    const events = ["canplaythrough", "progress", "waiting", "emptied", "error", "suspend"];
    events.forEach((ev) => vid.addEventListener(ev, syncStatus));
    reducedMotion.addEventListener("change", handleVisibility);
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);
    handleVisibility();

    return () => {
      events.forEach((ev) => vid.removeEventListener(ev, syncStatus));
      window.clearTimeout(fallbackTimer);
      if (window.requestIdleCallback) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      engine?.dispose();
      pCanvas.width = pCanvas.height = 0;
      startFnRef.current = null;
      reducedMotion.removeEventListener("change", handleVisibility);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [backdropRef, onFinish, onActive]);

  const busy = status === "loading";

  return (
    <>
      <section
        className="start-overlay"
        id="start-overlay"
        aria-labelledby="start-title"
        inert={started ? "" : undefined}
      >
        <div className="start-ornaments" aria-hidden="true">
          <span className="start-bauble" />
          <svg className="start-ice-star" viewBox="0 0 120 120" focusable="false">
            <path fill="#a4cfdc" d="m60 4 15 34 37 4-27 27 7 37-32-18-34 18 8-37L7 42l37-4Z" />
            <path fill="#f5ffff" d="m60 4 1 57-17-23Z" />
            <path fill="#d9f5fa" d="M7 42l54 19-27 8Z" />
            <path fill="#bde2ec" d="m61 61 31 45-32-18Z" />
            <path fill="#eafcfe" d="m61 61 51-19-37-4Z" />
            <path fill="#e0f4f9" d="M26 106 61 61 34 69Z" />
          </svg>
        </div>

        <div className="start-overlay-content">
          <WavingSanta className="start-santa" />
          <div className="start-speech">
            <p className="start-dedication">
              {`Hô hô hô! Chào cháu${displayRecipient ? " " + displayRecipient : ""}!`}
            </p>
            <h1 id="start-title" className="start-title">
              Giáng sinh đến rồi đấy
            </h1>
            <button
              type="button"
              id="start-button"
              className="start-button"
              disabled={busy || started}
              aria-busy={busy}
              onClick={() => startFnRef.current?.(words)}
            >
              {status === "fallback" ? "Xem bản dự phòng" : "Đi cùng ông"}{" "}
              <span aria-hidden="true">{busy ? "…" : "→"}</span>
            </button>
          </div>
        </div>
      </section>

      <video
        ref={videoRef}
        className="intro-original-film"
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <canvas
        ref={particleCanvasRef}
        className="canvas"
        style={{ display: started ? "block" : "none" }}
      />
      {started && hasMusic && (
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
  );
}
