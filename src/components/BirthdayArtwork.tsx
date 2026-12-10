"use client";

import React, { useEffect, useRef, useState } from "react";
import { BirthdayChapter, MediaAsset, VoucherIconType } from "@/config/nadia-content";

export function ChapterPhotoFrame({
  chapter,
  media,
  compact = false,
  candlesBlown = false,
}: {
  chapter: BirthdayChapter;
  media?: MediaAsset;
  compact?: boolean;
  candlesBlown?: boolean;
}) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const isVideo = media?.kind === "video";
  const mediaSrc = media?.src ?? chapter.photo;
  const hasMedia = Boolean(media);

  useEffect(() => {
    setImgLoaded(false);
    const el = imgRef.current;
    if (hasMedia && !isVideo && el && el.complete && el.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [mediaSrc, hasMedia, isVideo]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Ground studio shadow */}
      {!compact && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: "-12px",
            left: "12%",
            right: "12%",
            height: 26,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 72%)",
            pointerEvents: "none",
          }}
        />
      )}

      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: compact ? 6 : 10,
          background: "#FFFFFF",
          border: compact ? "1.5px solid #141414" : "2px solid #141414",
          padding: compact ? 6 : 12,
          boxShadow: compact ? "none" : "0 22px 48px rgba(0,0,0,0.14)",
          display: "flex",
          flexDirection: "column",
          gap: compact ? 4 : 10,
        }}
      >
        <div
          style={{
            flex: 1,
            minHeight: 0,
            position: "relative",
            background: `linear-gradient(160deg, ${chapter.cardTint} 0%, #F7F4EE 100%)`,
            border: "1px solid rgba(0,0,0,0.08)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: compact ? 8 : 20,
          }}
        >
          {/* Editorial Fallback Artwork (hidden once user's real photo or video loads) */}
          {!imgLoaded && !isVideo && (
            <>
              {!compact && (
                <>
                  <span
                    style={{
                      position: "absolute",
                      top: 12,
                      left: 12,
                      fontFamily: "var(--nx-mono)",
                      fontSize: 10,
                      letterSpacing: "0.08em",
                      padding: "3px 7px",
                      background: "#121212",
                      color: "#FFE51F",
                    }}
                  >
                    {chapter.number === "12" ? "RESERVED · MEETUP" : "NKD · 23"}
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      top: 14,
                      right: 12,
                      fontFamily: "var(--nx-mono)",
                      fontSize: 10,
                      letterSpacing: "0.08em",
                      color: "#55524D",
                    }}
                  >
                    {chapter.number === "12" ? "10.12.26" : "10.12.03"}
                  </span>
                </>
              )}

              <style>{`
                @keyframes nxFlameFlicker {
                  0%, 100% { transform: scaleY(1) scaleX(1) translateY(0); opacity: 0.96; }
                  50% { transform: scaleY(1.14) scaleX(0.92) translateY(-1.5px); opacity: 1; }
                }
                @keyframes nxSmokeRise {
                  0% { transform: translateY(0) scale(0.9); opacity: 0.65; }
                  100% { transform: translateY(-10px) scale(1.15); opacity: 0.12; }
                }
              `}</style>

              <svg
                viewBox="0 0 220 260"
                fill="none"
                style={{ width: compact ? "78%" : "82%", height: "auto", maxHeight: "76%" }}
                aria-hidden="true"
              >
                <circle cx="110" cy="116" r="76" fill={chapter.accentColor} opacity="0.24" />
                <circle
                  cx="110"
                  cy="116"
                  r="56"
                  stroke="#141414"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  opacity="0.45"
                />
                {chapter.number === "12" ? (
                  <g>
                    <rect x="64" y="138" width="92" height="54" rx="8" fill="#141414" />
                    <rect x="64" y="138" width="92" height="18" rx="6" fill="#FFE51F" />
                    <path
                      d="M64 152 Q76 164 88 152 T112 152 T136 152 T156 152"
                      stroke="#141414"
                      strokeWidth="2.5"
                      fill="none"
                    />
                    <rect
                      x="92"
                      y="102"
                      width="10"
                      height="36"
                      rx="3"
                      fill="#FFFFFF"
                      stroke="#141414"
                      strokeWidth="2"
                    />
                    <rect
                      x="118"
                      y="102"
                      width="10"
                      height="36"
                      rx="3"
                      fill="#FFFFFF"
                      stroke="#141414"
                      strokeWidth="2"
                    />
                    {/* Candle wicks */}
                    <line x1="97" y1="98" x2="97" y2="102" stroke="#141414" strokeWidth="2" />
                    <line x1="123" y1="98" x2="123" y2="102" stroke="#141414" strokeWidth="2" />

                    {candlesBlown ? (
                      /* Blown-out curling smoke wisps */
                      <g style={{ animation: "nxSmokeRise 2.2s ease-in-out infinite alternate" }}>
                        <path
                          d="M97 96 C93 89 101 84 96 76"
                          stroke="#7C7870"
                          strokeWidth="2"
                          strokeLinecap="round"
                          fill="none"
                        />
                        <path
                          d="M123 96 C127 89 119 84 124 76"
                          stroke="#7C7870"
                          strokeWidth="2"
                          strokeLinecap="round"
                          fill="none"
                        />
                      </g>
                    ) : (
                      /* Animated flickering flames */
                      <g>
                        <g style={{ transformOrigin: "97px 98px", animation: "nxFlameFlicker 0.85s ease-in-out infinite" }}>
                          <circle cx="97" cy="91" r="10" fill="#FFE51F" opacity="0.35" />
                          <path
                            d="M97 79 C103 88 103 97 97 99 C91 97 91 88 97 79Z"
                            fill="#FF521B"
                          />
                          <path
                            d="M97 86 C100 91 100 96 97 97 C94 96 94 91 97 86Z"
                            fill="#FFE51F"
                          />
                        </g>
                        <g style={{ transformOrigin: "123px 98px", animation: "nxFlameFlicker 1.05s ease-in-out infinite reverse" }}>
                          <circle cx="123" cy="91" r="10" fill="#FFE51F" opacity="0.35" />
                          <path
                            d="M123 79 C129 88 129 97 123 99 C117 97 117 88 123 79Z"
                            fill="#FF521B"
                          />
                          <path
                            d="M123 86 C126 91 126 96 123 97 C120 96 120 91 123 86Z"
                            fill="#FFE51F"
                          />
                        </g>
                      </g>
                    )}
                    <text
                      x="110"
                      y="181"
                      textAnchor="middle"
                      fill="#FFE51F"
                      fontSize="20"
                      fontWeight="800"
                      fontFamily="sans-serif"
                    >
                      23
                    </text>
                  </g>
                ) : (
                  <g>
                    <circle cx="110" cy="96" r="28" fill="#141414" />
                    <path
                      d="M64 188 C68 148 90 134 110 134 C130 134 152 148 156 188 Z"
                      fill="#141414"
                    />
                    <rect x="90" y="88" width="17" height="11" rx="5" fill="#FFE51F" />
                    <rect x="113" y="88" width="17" height="11" rx="5" fill="#FFE51F" />
                    <line x1="107" y1="93" x2="113" y2="93" stroke="#FFE51F" strokeWidth="2" />
                    <path
                      d="M164 56 L168 68 L180 72 L168 76 L164 88 L160 76 L148 72 L160 68 Z"
                      fill="#FFE51F"
                      stroke="#141414"
                      strokeWidth="1.5"
                    />
                  </g>
                )}
              </svg>

              {!compact && (
                <div style={{ textAlign: "center", marginTop: 6 }}>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: 21,
                      letterSpacing: "-0.03em",
                      color: "#141414",
                    }}
                  >
                    {chapter.number === "12"
                      ? candlesBlown
                        ? "Wish Locked ♡"
                        : chapter.title
                      : chapter.title}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--nx-mono)",
                      fontSize: 10.5,
                      letterSpacing: "0.05em",
                      color: "#66645F",
                      marginTop: 5,
                      lineHeight: 1.45,
                      maxWidth: 230,
                    }}
                  >
                    {chapter.number === "12"
                      ? candlesBlown
                        ? "Nanti kita isi foto bareng di sini pas ketemu ya!"
                        : "Slot foto kosong — diisi bareng pas ketemu"
                      : `COMING SOON · ${chapter.monthName.toUpperCase()}`}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Real Photo or Video Layer — automatically takes over once files exist */}
          {hasMedia && isVideo && (
            <video
              src={mediaSrc}
              autoPlay
              loop
              muted
              playsInline
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          )}
          {hasMedia && !isVideo && (
            <img
              ref={imgRef}
              src={mediaSrc}
              alt={`Nadia — ${chapter.monthName} · ${chapter.title}`}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgLoaded(false)}
              draggable={false}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: imgLoaded ? "block" : "none",
              }}
            />
          )}
        </div>

        {/* Polaroid Bottom Strip */}
        {!compact && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: "var(--nx-mono)",
              fontSize: 11,
              letterSpacing: "0.08em",
              color: "#141414",
              padding: "0 2px",
            }}
          >
            <span>
              NO. {chapter.number} · {chapter.monthName.toUpperCase()}
            </span>
            <span>{isVideo ? "VIDEO" : chapter.timestampValue}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function VoucherIcon({
  type,
  accentColor,
}: {
  type: VoucherIconType;
  accentColor: string;
}) {
  switch (type) {
    case "cake":
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <rect x="16" y="38" width="56" height="30" rx="6" fill={accentColor} stroke="#141414" strokeWidth="2.2" />
          <path d="M16 48 Q26 56 36 48 T56 48 T72 48" stroke="#141414" strokeWidth="2.2" fill="none" />
          <rect x="34" y="18" width="6" height="20" rx="2" fill="#FFFFFF" stroke="#141414" strokeWidth="2" />
          <rect x="48" y="18" width="6" height="20" rx="2" fill="#FFFFFF" stroke="#141414" strokeWidth="2" />
          <circle cx="37" cy="12" r="4" fill="#FFE51F" stroke="#141414" strokeWidth="1.8" />
          <circle cx="51" cy="12" r="4" fill="#FFE51F" stroke="#141414" strokeWidth="1.8" />
        </svg>
      );
    case "dinner":
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <circle cx="44" cy="42" r="24" fill="#F5F2EC" stroke="#141414" strokeWidth="2.2" />
          <circle cx="44" cy="42" r="15" fill={accentColor} opacity="0.88" stroke="#141414" strokeWidth="1.8" />
          <line x1="12" y1="22" x2="12" y2="62" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M8 22 V34 M16 22 V34 M8 34 H16" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
          <path d="M76 22 V62 M76 22 C82 26 82 38 76 42" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case "coffee":
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <path d="M22 26 H60 L56 64 H26 L22 26Z" fill={accentColor} stroke="#141414" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="19" y="20" width="44" height="8" rx="3" fill="#FFFFFF" stroke="#141414" strokeWidth="2.2" />
          <rect x="25" y="40" width="32" height="12" fill="#FFE51F" stroke="#141414" strokeWidth="1.8" />
          <path d="M35 12 C35 8 40 8 40 12 M47 12 C47 8 52 8 52 12" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "gift":
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <rect x="18" y="34" width="52" height="34" rx="4" fill={accentColor} stroke="#141414" strokeWidth="2.2" />
          <rect x="14" y="24" width="60" height="12" rx="3" fill="#FFE51F" stroke="#141414" strokeWidth="2.2" />
          <rect x="39" y="24" width="10" height="44" fill="#FFE51F" stroke="#141414" strokeWidth="2" />
          <path d="M44 24 C34 10 24 16 32 24 M44 24 C54 10 64 16 56 24" stroke="#141414" strokeWidth="2.2" fill="none" />
        </svg>
      );
    case "flower":
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <line x1="44" y1="36" x2="44" y2="68" stroke="#3D6B48" strokeWidth="3" strokeLinecap="round" />
          <path d="M44 54 C32 50 28 42 36 42 C41 42 44 48 44 54Z" fill="#5F8D6A" stroke="#141414" strokeWidth="1.8" />
          <circle cx="44" cy="22" r="10" fill={accentColor} stroke="#141414" strokeWidth="2" />
          <circle cx="33" cy="31" r="10" fill={accentColor} stroke="#141414" strokeWidth="2" />
          <circle cx="55" cy="31" r="10" fill={accentColor} stroke="#141414" strokeWidth="2" />
          <circle cx="44" cy="30" r="7" fill="#FFE51F" stroke="#141414" strokeWidth="2" />
        </svg>
      );
    case "movie":
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <rect x="14" y="24" width="60" height="40" rx="5" fill={accentColor} stroke="#141414" strokeWidth="2.2" />
          <path d="M14 34 H74" stroke="#FFE51F" strokeWidth="2.2" />
          <path d="M26 24 L32 34 M42 24 L48 34 M58 24 L64 34" stroke="#FFE51F" strokeWidth="2.2" />
          <polygon points="39,42 39,56 53,49" fill="#FFE51F" />
        </svg>
      );
    case "camera":
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <path d="M16 28 H30 L35 20 H53 L58 28 H72 V62 H16 V28Z" fill={accentColor} stroke="#141414" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="44" cy="45" r="12" fill="#FFFFFF" stroke="#141414" strokeWidth="2.2" />
          <circle cx="44" cy="45" r="6" fill="#FFE51F" stroke="#141414" strokeWidth="2" />
          <circle cx="62" cy="35" r="2.5" fill="#FFE51F" />
        </svg>
      );
    case "car":
      return (
        <svg width="92" height="76" viewBox="0 0 92 76" fill="none" aria-hidden="true">
          <path d="M14 48 L22 30 H64 L76 46 H82 V56 H10 V48 H14Z" fill={accentColor} stroke="#141414" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M28 34 H60 L66 44 H22 L28 34Z" fill="#EFECE7" stroke="#141414" strokeWidth="1.8" />
          <circle cx="27" cy="56" r="8" fill="#141414" stroke="#FFE51F" strokeWidth="2.2" />
          <circle cx="66" cy="56" r="8" fill="#141414" stroke="#FFE51F" strokeWidth="2.2" />
        </svg>
      );
    case "music":
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <circle cx="44" cy="40" r="24" fill="#141414" stroke="#141414" strokeWidth="2.2" />
          <circle cx="44" cy="40" r="16" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <circle cx="44" cy="40" r="9" fill={accentColor} stroke="#FFE51F" strokeWidth="2" />
          <circle cx="44" cy="40" r="2.5" fill="#141414" />
        </svg>
      );
    case "crown":
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <path d="M14 58 L20 26 L36 42 L44 20 L52 42 L68 26 L74 58 Z" fill="#FFE51F" stroke="#141414" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="14" y="58" width="60" height="8" rx="2" fill={accentColor} stroke="#141414" strokeWidth="2.2" />
        </svg>
      );
    case "star":
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <path
            d="M44 12 L52 30 L72 32 L57 45 L61 65 L44 55 L27 65 L31 45 L16 32 L36 30 Z"
            fill="#FFE51F"
            stroke="#141414"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="40" r="6" fill={accentColor} />
        </svg>
      );
    case "heart":
    default:
      return (
        <svg width="88" height="80" viewBox="0 0 88 80" fill="none" aria-hidden="true">
          <path
            d="M44 64 C44 64 16 46 16 28 C16 19 23 14 31 14 C37 14 41 18 44 22 C47 18 51 14 57 14 C65 14 72 19 72 28 C72 46 44 64 44 64 Z"
            fill={accentColor}
            stroke="#141414"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
