"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function PasscodeGate() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.message || "Kata sandi salah, coba lagi ya.");
        setShaking(true);
        setTimeout(() => setShaking(false), 420);
        setLoading(false);
        return;
      }

      try {
        sessionStorage.setItem("n23_show_welcome", "1");
      } catch {
        // ignore storage errors
      }
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server, coba lagi sebentar.");
      setLoading(false);
    }
  };

  return (
    <div className="pg-root">
      <style>{`
        .pg-root {
          --pg-bg: #EFECE7;
          --pg-dark: #121212;
          --pg-ink: #111111;
          --pg-muted: #66645F;
          --pg-yellow: #FFE51F;
          --pg-white: #FFFFFF;
          --pg-display: "Nohemi", var(--font-display-fallback), "Inter", sans-serif;
          --pg-mono: var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
          min-height: 100svh;
          display: flex;
          flex-direction: column;
          background: var(--pg-bg);
          color: var(--pg-ink);
          font-family: var(--pg-display);
          position: relative;
          overflow: hidden;
        }

        .pg-header {
          height: 68px;
          background: var(--pg-dark);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 28px;
          position: relative;
          z-index: 10;
        }

        .pg-brand {
          font-weight: 800;
          font-size: 26px;
          letter-spacing: -0.04em;
          display: inline-flex;
          align-items: baseline;
          gap: 3px;
        }

        .pg-tape {
          position: absolute;
          left: -10%;
          top: 54%;
          width: 125%;
          height: 22px;
          background: var(--pg-yellow);
          transform: rotate(-11deg);
          pointer-events: none;
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.06);
        }

        .pg-stage {
          flex: 1;
          display: grid;
          place-items: center;
          padding: 24px 16px;
          position: relative;
          z-index: 5;
        }

        .pg-card {
          width: min(440px, 100%);
          background: var(--pg-white);
          border: 2px solid var(--pg-dark);
          padding: 28px;
          box-shadow: 0 26px 64px rgba(0, 0, 0, 0.14);
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .pg-card.shake {
          animation: pgShake 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97);
        }

        @keyframes pgShake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }

        .pg-badge {
          align-self: flex-start;
          padding: 4px 10px;
          background: var(--pg-dark);
          color: var(--pg-yellow);
          font-family: var(--pg-mono);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .pg-title {
          margin: 0;
          font-size: clamp(32px, 5vw, 44px);
          line-height: 0.96;
          font-weight: 800;
          letter-spacing: -0.04em;
        }

        .pg-receipt {
          border-top: 1.5px dashed var(--pg-dark);
          font-family: var(--pg-mono);
          font-size: 11.5px;
          letter-spacing: 0.05em;
        }

        .pg-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 9px 0;
          border-bottom: 1.5px dashed var(--pg-dark);
        }

        .pg-row span:first-child {
          color: var(--pg-muted);
          flex: none;
        }

        .pg-row strong {
          text-align: right;
          font-weight: 600;
        }

        .pg-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .pg-label {
          font-family: var(--pg-mono);
          font-size: 11.5px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--pg-muted);
        }

        .pg-input {
          width: 100%;
          height: 48px;
          padding: 0 14px;
          border: 2px solid var(--pg-dark);
          background: var(--pg-bg);
          color: var(--pg-ink);
          font-family: var(--pg-mono);
          font-size: 15px;
          font-weight: 600;
          outline: none;
          transition: background 0.15s;
        }

        .pg-input:focus {
          background: #FFFFFF;
        }

        .pg-error {
          margin: 0;
          padding: 8px 10px;
          background: #FFF1EE;
          border: 1.5px solid #D93848;
          color: #B42333;
          font-family: var(--pg-mono);
          font-size: 12px;
          font-weight: 500;
        }

        .pg-ticket {
          width: 100%;
          height: 52px;
          border: 0;
          background: var(--pg-yellow);
          color: var(--pg-ink);
          font-family: var(--pg-display);
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          mask-image:
            radial-gradient(circle 5px at 0 50%, transparent 98%, #000 100%),
            radial-gradient(circle 5px at 100% 50%, transparent 98%, #000 100%);
          mask-composite: intersect;
          -webkit-mask-composite: source-in;
          transition: transform 0.18s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.15s;
        }

        .pg-ticket:hover:not(:disabled) {
          transform: scale(1.015);
          filter: brightness(0.97);
        }

        .pg-ticket:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .pg-foot {
          margin: 0;
          text-align: center;
          font-family: var(--pg-mono);
          font-size: 11px;
          color: var(--pg-muted);
        }
      `}</style>

      <header className="pg-header">
        <div className="pg-brand">
          <span>NADIA</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--pg-yellow)" }}>23</span>
        </div>
        <div style={{ fontFamily: "var(--pg-mono)", fontSize: 11.5, letterSpacing: "0.08em", opacity: 0.75 }}>
          PRIVATE ACCESS · 10 DEC 2003
        </div>
      </header>

      <div className="pg-tape" aria-hidden="true" />

      <main className="pg-stage">
        <section className={`pg-card ${shaking ? "shake" : ""}`} aria-labelledby="pg-heading">
          <span className="pg-badge">PRIVATE DROP 23 · INVITE ONLY</span>

          <h1 id="pg-heading" className="pg-title">
            For Nadia
            <br />
            Kumala Dewi.
          </h1>

          <div className="pg-receipt">
            <div className="pg-row">
              <span>ACCESS</span>
              <strong>HANYA KITA BERDUA</strong>
            </div>
            <div className="pg-row">
              <span>CLUE SANDI</span>
              <strong>Makanan kesukaan pacarku tersayang</strong>
            </div>
          </div>

          <form className="pg-form" onSubmit={handleSubmit}>
            <label htmlFor="passcode-input" className="pg-label">
              Masukkan kata sandi rahasia
            </label>
            <input
              id="passcode-input"
              className="pg-input"
              type="text"
              autoComplete="off"
              autoFocus
              placeholder="Ketik jawabannya di sini..."
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
            />

            {error && (
              <p className="pg-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="pg-ticket" disabled={loading || !passcode.trim()}>
              {loading ? "Membuka..." : "Unlock Nadia's 23rd Drop →"}
            </button>
          </form>

          <p className="pg-foot">10 Desember 2003 → Turning 23 · Limited Edition 1 of 1</p>
        </section>
      </main>
    </div>
  );
}
