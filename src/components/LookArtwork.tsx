"use client";

import React from "react";
import { GarmentItem, LookPerson } from "@/lib/next-looks";

export function PersonFigure({ look }: { look: LookPerson }) {
  const [outer, bottom, shoes] = look.items;
  const uid = `look-${look.number}`;

  return (
    <svg
      viewBox="0 0 360 540"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}
      aria-label={`Look ${look.number}: ${look.title}`}
    >
      <defs>
        <linearGradient id={`${uid}-outer`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={outer.primaryColor} />
          <stop offset="100%" stopColor={outer.secondaryColor} />
        </linearGradient>
        <linearGradient id={`${uid}-bottom`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor={bottom.primaryColor} />
          <stop offset="100%" stopColor={bottom.secondaryColor} />
        </linearGradient>
        <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(0,0,0,0.28)" />
          <stop offset="70%" stopColor="rgba(0,0,0,0.09)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>

      {/* Studio floor shadow */}
      <ellipse cx="182" cy="516" rx="112" ry="20" fill={`url(#${uid}-shadow)`} />

      {/* Footwear */}
      <g>
        {/* Left shoe */}
        <path
          d="M92 496C98 480 116 474 134 478L158 486C164 490 164 504 156 508H96C88 508 88 502 92 496Z"
          fill={shoes.primaryColor}
          stroke={shoes.secondaryColor}
          strokeWidth="2.5"
        />
        <path d="M93 503H157" stroke={shoes.secondaryColor} strokeWidth="3.5" strokeLinecap="round" />
        {shoes.accentColor && (
          <path d="M114 490L138 493" stroke={shoes.accentColor} strokeWidth="3" strokeLinecap="round" />
        )}

        {/* Right shoe */}
        <path
          d="M204 486L230 478C248 474 268 480 274 496C278 502 276 508 268 508H206C198 504 198 490 204 486Z"
          fill={shoes.primaryColor}
          stroke={shoes.secondaryColor}
          strokeWidth="2.5"
        />
        <path d="M205 503H271" stroke={shoes.secondaryColor} strokeWidth="3.5" strokeLinecap="round" />
        {shoes.accentColor && (
          <path d="M224 493L250 490" stroke={shoes.accentColor} strokeWidth="3" strokeLinecap="round" />
        )}
      </g>

      {/* Bottoms (Trousers / Parachute / Cargo / Wide Denim) */}
      <g>
        <path
          d="M126 300H236L266 486L204 488L182 372L160 488L98 486L126 300Z"
          fill={`url(#${uid}-bottom)`}
          stroke="rgba(0,0,0,0.22)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Inner leg shadow */}
        <path
          d="M182 365L160 486H172L182 396L192 486H204L182 365Z"
          fill="rgba(0,0,0,0.12)"
        />
        {/* Silhouette-specific trouser details */}
        {bottom.silhouette === "cargo" && (
          <>
            <rect
              x="108"
              y="366"
              width="28"
              height="38"
              rx="4"
              fill={bottom.secondaryColor}
              opacity="0.7"
            />
            <rect
              x="226"
              y="366"
              width="28"
              height="38"
              rx="4"
              fill={bottom.secondaryColor}
              opacity="0.7"
            />
          </>
        )}
        {bottom.silhouette === "track" && (
          <>
            <path d="M124 305L101 482" stroke={bottom.secondaryColor} strokeWidth="4" />
            <path d="M238 305L262 482" stroke={bottom.secondaryColor} strokeWidth="4" />
          </>
        )}
        {bottom.silhouette === "parachute" && (
          <>
            <path d="M108 386C124 394 148 394 166 386" stroke="rgba(0,0,0,0.2)" strokeWidth="2" />
            <path d="M196 386C214 394 238 394 254 386" stroke="rgba(0,0,0,0.2)" strokeWidth="2" />
          </>
        )}
        {bottom.silhouette === "pleated" && (
          <>
            <path d="M150 308L138 480" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
            <path d="M212 308L224 480" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
          </>
        )}
      </g>

      {/* Hands / Wrists */}
      <circle cx="80" cy="310" r="15" fill={look.skinTone} />
      <circle cx="282" cy="310" r="15" fill={look.skinTone} />

      {/* Inner Top / Ribbed Tank / Tee */}
      <path
        d="M138 156H224L232 306H130L138 156Z"
        fill={look.innerTopColor}
        stroke="rgba(0,0,0,0.12)"
        strokeWidth="1.5"
      />

      {/* Outerwear Layer */}
      <g>
        {outer.silhouette === "vest" ? (
          <>
            {/* Sleeves from inner long-sleeve shirt */}
            <path
              d="M136 160L84 218L68 300L96 306L116 238L138 220Z"
              fill={look.innerTopColor}
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="1.5"
            />
            <path
              d="M226 160L278 218L294 300L266 306L246 238L224 220Z"
              fill={look.innerTopColor}
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="1.5"
            />
            {/* Ripstop Vest Body */}
            <path
              d="M128 152L166 154L181 200L196 154L234 152L244 314H118L128 152Z"
              fill={`url(#${uid}-outer)`}
              stroke="rgba(0,0,0,0.22)"
              strokeWidth="2"
            />
            <line x1="181" y1="196" x2="181" y2="314" stroke="rgba(0,0,0,0.3)" strokeWidth="2" />
            <rect x="132" y="228" width="36" height="44" rx="4" fill={outer.secondaryColor} />
            <rect x="194" y="228" width="36" height="44" rx="4" fill={outer.secondaryColor} />
          </>
        ) : outer.silhouette === "trench" || outer.silhouette === "parka" ? (
          <>
            {/* Long flowing coat / parka */}
            <path
              d="M126 152C112 162 84 190 66 298L98 308L118 226L106 392L162 396L172 162Z"
              fill={`url(#${uid}-outer)`}
              stroke="rgba(0,0,0,0.2)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M236 152C250 162 278 190 296 298L264 308L244 226L256 392L200 396L190 162Z"
              fill={`url(#${uid}-outer)`}
              stroke="rgba(0,0,0,0.2)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Lapel / storm flap */}
            <path d="M148 152L172 216L138 226Z" fill={outer.secondaryColor} opacity="0.65" />
            <path d="M214 152L190 216L224 226Z" fill={outer.secondaryColor} opacity="0.65" />
          </>
        ) : outer.silhouette === "puffer" || outer.silhouette === "anorak" ? (
          <>
            {/* Closed voluminous puffer / anorak */}
            <path
              d="M124 148C104 156 76 190 62 298L102 308L120 232L116 314H246L242 232L260 308L300 298C286 190 258 156 238 148L204 158H158L124 148Z"
              fill={`url(#${uid}-outer)`}
              stroke="rgba(0,0,0,0.22)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {outer.silhouette === "puffer" ? (
              <>
                <path d="M120 202H242" stroke="rgba(0,0,0,0.18)" strokeWidth="2.5" />
                <path d="M118 244H244" stroke="rgba(0,0,0,0.18)" strokeWidth="2.5" />
                <path d="M118 282H244" stroke="rgba(0,0,0,0.18)" strokeWidth="2.5" />
                <line x1="181" y1="158" x2="181" y2="314" stroke={outer.accentColor ?? "#111"} strokeWidth="3" />
              </>
            ) : (
              <>
                {/* Anorak half-zip + kangaroo flap */}
                <line x1="181" y1="156" x2="181" y2="230" stroke={outer.accentColor ?? "#111"} strokeWidth="4" />
                <rect x="138" y="232" width="86" height="44" rx="6" fill={outer.secondaryColor} />
                <path d="M138 242H224" stroke={outer.accentColor ?? "#111"} strokeWidth="3" />
              </>
            )}
          </>
        ) : (
          <>
            {/* Open-front Overshirt / Varsity / Bomber / Leather Jacket */}
            <path
              d="M126 150C106 160 78 192 64 298L98 308L122 224L114 316L164 316L170 154Z"
              fill={`url(#${uid}-outer)`}
              stroke="rgba(0,0,0,0.2)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M236 150C256 160 284 192 298 298L264 308L240 224L248 316L198 316L192 154Z"
              fill={`url(#${uid}-outer)`}
              stroke="rgba(0,0,0,0.2)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {outer.silhouette === "varsity" && (
              <>
                <path d="M74 252L108 262" stroke={outer.secondaryColor} strokeWidth="7" />
                <path d="M288 252L254 262" stroke={outer.secondaryColor} strokeWidth="7" />
              </>
            )}
            {outer.silhouette === "overshirt" && (
              <>
                <rect x="128" y="198" width="28" height="32" rx="3" fill={outer.secondaryColor} opacity="0.65" />
                <rect x="206" y="198" width="28" height="32" rx="3" fill={outer.secondaryColor} opacity="0.65" />
              </>
            )}
            {outer.silhouette === "bomber" && outer.accentColor && (
              <rect x="86" y="218" width="16" height="26" rx="3" fill={outer.accentColor} />
            )}
            {outer.silhouette === "leather" && (
              <>
                <path d="M168 158L142 206L166 218Z" fill={outer.secondaryColor} />
                <path d="M194 158L220 206L196 218Z" fill={outer.secondaryColor} />
              </>
            )}
          </>
        )}
      </g>

      {/* Neck */}
      <rect x="166" y="128" width="30" height="34" rx="12" fill={look.skinTone} />

      {/* Head & Hair / Headwear */}
      <g>
        {/* Back hair layer */}
        {look.hairStyle === "afro" && (
          <ellipse cx="181" cy="76" rx="56" ry="52" fill={look.hairColor} />
        )}
        {look.hairStyle === "long" && (
          <path
            d="M128 84C128 42 152 24 181 24C210 24 234 42 234 84L242 162H120L128 84Z"
            fill={look.hairColor}
          />
        )}
        {look.hairStyle === "bob" && (
          <path
            d="M132 82C132 42 154 26 181 26C208 26 230 42 230 82L234 128H128L132 82Z"
            fill={look.hairColor}
          />
        )}

        {/* Face */}
        <ellipse cx="181" cy="92" rx="38" ry="44" fill={look.skinTone} />

        {/* Ears */}
        <circle cx="143" cy="94" r="7" fill={look.skinTone} />
        <circle cx="219" cy="94" r="7" fill={look.skinTone} />

        {/* Front hair / hats */}
        {look.hairStyle === "buzz" && (
          <path
            d="M144 82C146 54 162 46 181 46C200 46 216 54 218 82C206 68 156 68 144 82Z"
            fill={look.hairColor}
          />
        )}
        {look.hairStyle === "slick" && (
          <path
            d="M142 84C142 46 164 38 184 40C208 42 222 58 220 84C208 66 162 62 142 84Z"
            fill={look.hairColor}
          />
        )}
        {look.hairStyle === "spiky" && (
          <path
            d="M142 82L152 44L168 58L182 32L196 56L212 42L220 82C204 66 158 66 142 82Z"
            fill={look.hairColor}
          />
        )}
        {look.hairStyle === "beanie" && (
          <g>
            <path d="M140 78C142 36 160 28 181 28C202 28 220 36 222 78H140Z" fill="#2A2F2A" />
            <rect x="137" y="64" width="88" height="18" rx="7" fill="#1F241F" />
          </g>
        )}
        {look.hairStyle === "cap" && (
          <g>
            <path d="M142 74C144 40 162 34 181 34C200 34 218 40 220 74H142Z" fill="#18191B" />
            <path d="M138 72H238C242 72 242 80 232 82L138 78V72Z" fill="#101113" />
          </g>
        )}
        {look.hairStyle === "bucket" && (
          <g>
            <path d="M146 66L154 36H208L216 66H146Z" fill={outer.accentColor ?? "#1A2733"} />
            <path d="M126 76C146 62 216 62 236 76L228 84C208 74 154 74 134 84L126 76Z" fill={outer.accentColor ?? "#1A2733"} />
          </g>
        )}

        {/* Subtle facial structure */}
        <path d="M174 114C178 117 184 117 188 114" stroke="rgba(0,0,0,0.35)" strokeWidth="2" strokeLinecap="round" />

        {/* Eyewear */}
        {look.eyewear === "oval" && (
          <g>
            <rect x="148" y="79" width="30" height="19" rx="9.5" fill="#101010" stroke="#F4F4F4" strokeWidth="3" transform="rotate(-6 163 88)" />
            <rect x="184" y="77" width="30" height="19" rx="9.5" fill="#101010" stroke="#F4F4F4" strokeWidth="3" transform="rotate(-6 199 86)" />
            <line x1="176" y1="86" x2="186" y2="85" stroke="#F4F4F4" strokeWidth="2.5" />
          </g>
        )}
        {look.eyewear === "shield" && (
          <path
            d="M145 78H217L213 96C205 100 192 98 181 92C170 98 157 100 149 96L145 78Z"
            fill="#0F1012"
            stroke="#FFE51F"
            strokeWidth="2"
          />
        )}
        {look.eyewear === "rect" && (
          <g>
            <rect x="148" y="80" width="29" height="15" rx="3" fill="#121212" stroke="#1F1F1F" strokeWidth="2" />
            <rect x="185" y="80" width="29" height="15" rx="3" fill="#121212" stroke="#1F1F1F" strokeWidth="2" />
            <line x1="177" y1="86" x2="185" y2="86" stroke="#121212" strokeWidth="2.5" />
          </g>
        )}
        {look.eyewear === "wire" && (
          <g>
            <circle cx="163" cy="88" r="11" fill="rgba(255,255,255,0.16)" stroke="#181818" strokeWidth="2" />
            <circle cx="199" cy="88" r="11" fill="rgba(255,255,255,0.16)" stroke="#181818" strokeWidth="2" />
            <line x1="174" y1="88" x2="188" y2="88" stroke="#181818" strokeWidth="2" />
          </g>
        )}
        {look.eyewear === "none" && (
          <g>
            <circle cx="166" cy="89" r="3" fill="#1A1715" />
            <circle cx="196" cy="89" r="3" fill="#1A1715" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function GarmentThumb({ item }: { item: GarmentItem }) {
  if (item.category === "OUTERWEAR") {
    if (item.silhouette === "vest") {
      return (
        <svg width="104" height="90" viewBox="0 0 104 90" fill="none" aria-hidden="true">
          <path
            d="M30 12L44 14L52 30L60 14L74 12L78 80H26L30 12Z"
            fill={item.primaryColor}
            stroke={item.secondaryColor}
            strokeWidth="2.2"
          />
          <line x1="52" y1="28" x2="52" y2="80" stroke={item.secondaryColor} strokeWidth="2" />
          <rect x="31" y="46" width="15" height="18" rx="2" fill={item.secondaryColor} />
          <rect x="58" y="46" width="15" height="18" rx="2" fill={item.secondaryColor} />
        </svg>
      );
    }
    if (item.silhouette === "puffer") {
      return (
        <svg width="108" height="90" viewBox="0 0 108 90" fill="none" aria-hidden="true">
          <path
            d="M34 10L54 16L74 10L94 30L84 78H70V46L68 80H40L38 46V78H24L14 30L34 10Z"
            fill={item.primaryColor}
            stroke={item.secondaryColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <line x1="38" y1="36" x2="70" y2="36" stroke={item.secondaryColor} strokeWidth="2" />
          <line x1="39" y1="54" x2="69" y2="54" stroke={item.secondaryColor} strokeWidth="2" />
          <line x1="54" y1="16" x2="54" y2="80" stroke={item.accentColor ?? item.secondaryColor} strokeWidth="2.4" />
        </svg>
      );
    }
    if (item.silhouette === "trench" || item.silhouette === "parka") {
      return (
        <svg width="108" height="92" viewBox="0 0 108 92" fill="none" aria-hidden="true">
          <path
            d="M34 8L54 14L74 8L92 28L84 76H74V44L76 86H32L34 44V76H24L16 28L34 8Z"
            fill={item.primaryColor}
            stroke={item.secondaryColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <line x1="54" y1="14" x2="54" y2="86" stroke={item.secondaryColor} strokeWidth="2" />
          <path d="M36 52H72" stroke={item.accentColor ?? item.secondaryColor} strokeWidth="2.5" />
        </svg>
      );
    }
    return (
      <svg width="108" height="90" viewBox="0 0 108 90" fill="none" aria-hidden="true">
        <path
          d="M34 10L54 16L74 10L92 28L84 78H72V44L70 80H38L36 44V78H24L16 28L34 10Z"
          fill={item.primaryColor}
          stroke={item.secondaryColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="54" y1="16" x2="54" y2="80" stroke={item.secondaryColor} strokeWidth="2" />
        {item.silhouette === "varsity" && (
          <>
            <line x1="21" y1="54" x2="34" y2="56" stroke={item.secondaryColor} strokeWidth="4" />
            <line x1="74" y1="56" x2="87" y2="54" stroke={item.secondaryColor} strokeWidth="4" />
          </>
        )}
        {item.silhouette === "anorak" && (
          <rect x="41" y="44" width="26" height="18" rx="3" fill={item.secondaryColor} />
        )}
      </svg>
    );
  }

  if (item.category === "BOTTOM") {
    return (
      <svg width="100" height="90" viewBox="0 0 100 90" fill="none" aria-hidden="true">
        <path
          d="M32 8H68L76 82H55L50 38L45 82H24L32 8Z"
          fill={item.primaryColor}
          stroke={item.secondaryColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {item.silhouette === "cargo" && (
          <>
            <rect x="26" y="38" width="11" height="16" rx="2" fill={item.secondaryColor} />
            <rect x="63" y="38" width="11" height="16" rx="2" fill={item.secondaryColor} />
          </>
        )}
        {item.silhouette === "track" && (
          <>
            <line x1="31" y1="10" x2="25" y2="80" stroke={item.secondaryColor} strokeWidth="3" />
            <line x1="69" y1="10" x2="75" y2="80" stroke={item.secondaryColor} strokeWidth="3" />
          </>
        )}
      </svg>
    );
  }

  // SHOES
  if (item.silhouette === "boots" || item.silhouette === "high-tops") {
    return (
      <svg width="112" height="78" viewBox="0 0 112 78" fill="none" aria-hidden="true">
        <path
          d="M24 14H50L54 38L84 44C92 46 96 52 94 60H20V18C20 15 22 14 24 14Z"
          fill={item.primaryColor}
          stroke={item.secondaryColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M20 55H94" stroke={item.secondaryColor} strokeWidth="4" />
        {item.accentColor && (
          <line x1="34" y1="24" x2="48" y2="24" stroke={item.accentColor} strokeWidth="3" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  return (
    <svg width="118" height="74" viewBox="0 0 118 74" fill="none" aria-hidden="true">
      <path
        d="M16 48C22 32 36 24 48 28L70 36C84 38 98 42 102 50C104 56 98 62 88 62H22C14 62 13 55 16 48Z"
        fill={item.primaryColor}
        stroke={item.secondaryColor}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M18 55H98" stroke={item.secondaryColor} strokeWidth="3.2" strokeLinecap="round" />
      {item.accentColor && (
        <path d="M40 42L66 47" stroke={item.accentColor} strokeWidth="3.2" strokeLinecap="round" />
      )}
    </svg>
  );
}
