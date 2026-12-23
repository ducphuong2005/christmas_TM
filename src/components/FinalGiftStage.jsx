import { useEffect, useRef, useState } from "react";

export default function FinalGiftStage({ gift, onBack }) {
  const containerRef = useRef(null);
  const [mode, setMode] = useState("loading");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.WebGLRenderingContext) {
      setMode("static");
      return;
    }

    let active = true;
    let timedOut = false;
    let cleanup;
    const timer = setTimeout(() => {
      timedOut = true;
      setMode("static");
    }, 6000);

    import("../utils/snowScene3D")
      .then(({ mountSnowScene }) => {
        if (!active) return;
        if (timedOut) {
          setMode("available");
          return;
        }
        cleanup = mountSnowScene(
          containerRef.current,
          { messages: gift?.content || [], images: gift?.images || [] },
          () => setMode("static")
        );
        setMode("scene");
      })
      .catch(() => {
        if (active) setMode("static");
      })
      .finally(() => clearTimeout(timer));

    return () => {
      active = false;
      clearTimeout(timer);
      cleanup?.();
    };
  }, [gift, retryKey]);

  return (
    <main id="final-gift-container">
      {onBack && (
        <button type="button" className="final-back-btn" onClick={onBack}>
          ← Quay lại hộp quà
        </button>
      )}
      <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />
      {mode === "loading" && (
        <p className="final-loading" role="status">
          Đang mở quà…
        </p>
      )}
      {(mode === "static" || mode === "available") && (
        <article className="final-card">
          <h1>Merry Christmas</h1>
          {mode === "available" && (
            <button
              type="button"
              onClick={() => {
                setMode("loading");
                setRetryKey((k) => k + 1);
              }}
            >
              Xem không gian tuyết 3D
            </button>
          )}
          {(gift?.content || []).map((msg, i) => (
            <p key={i}>{msg}</p>
          ))}
          {(gift?.images || []).map((src, i) => (
            <div key={i} className="final-photo">
              <img src={src} alt={`Ảnh kỷ niệm ${i + 1}`} loading="lazy" decoding="async" />
            </div>
          ))}
        </article>
      )}
    </main>
  );
}
