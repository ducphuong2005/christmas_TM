import { useEffect, useRef, useState } from "react";

export default function FinalGiftStage({ gift, onBack }) {
  const containerRef = useRef(null);
  const [mode, setMode] = useState("loading");
  const [retryKey, setRetryKey] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [showHint, setShowHint] = useState(true);

  const images = (gift?.images || []).filter((u) => typeof u === "string" && u.trim());

  useEffect(() => {
    if (mode !== "scene") return;
    const t = setTimeout(() => setShowHint(false), 6500);
    return () => clearTimeout(t);
  }, [mode]);

  useEffect(() => {
    if (selectedIdx === null) return;
    function onKey(e) {
      if (e.key === "Escape") setSelectedIdx(null);
      else if (e.key === "ArrowLeft" && images.length > 1) {
        setSelectedIdx((i) => (i - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight" && images.length > 1) {
        setSelectedIdx((i) => (i + 1) % images.length);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIdx, images.length]);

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
          { messages: gift?.content || [], images },
          () => setMode("static"),
          (idx) => setSelectedIdx(idx)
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
      {mode === "scene" && showHint && selectedIdx === null && (
        <p className="scene-hint-pill" aria-hidden="true">
          ❄️ Kéo xoay 360° · Cuộn để thu phóng · Chạm ảnh để xem lớn
        </p>
      )}
      {selectedIdx !== null && images[selectedIdx] && (
        <div
          className="photo-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Ảnh kỷ niệm ${selectedIdx + 1}`}
          onClick={() => setSelectedIdx(null)}
        >
          <div className="photo-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="photo-lightbox-close"
              aria-label="Đóng ảnh"
              onClick={() => setSelectedIdx(null)}
            >
              ×
            </button>
            <img src={images[selectedIdx]} alt={`Ảnh kỷ niệm ${selectedIdx + 1}`} />
            {images.length > 1 && (
              <div className="photo-lightbox-nav">
                <button
                  type="button"
                  aria-label="Ảnh trước"
                  onClick={() => setSelectedIdx((i) => (i - 1 + images.length) % images.length)}
                >
                  ‹
                </button>
                <span>
                  {selectedIdx + 1} / {images.length}
                </span>
                <button
                  type="button"
                  aria-label="Ảnh tiếp theo"
                  onClick={() => setSelectedIdx((i) => (i + 1) % images.length)}
                >
                  ›
                </button>
              </div>
            )}
          </div>
        </div>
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
          {images.map((src, i) => (
            <div key={i} className="final-photo">
              <img src={src} alt={`Ảnh kỷ niệm ${i + 1}`} loading="lazy" decoding="async" />
            </div>
          ))}
        </article>
      )}
    </main>
  );
}
