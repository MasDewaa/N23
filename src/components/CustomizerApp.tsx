"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildPromptFromState,
  CustomizerState,
  DEFAULT_CUSTOMIZER_STATE,
  STORAGE_KEY,
  WEB_SYSTEMS,
} from "@/lib/customize-config";

type ViewportMode = "desktop" | "phone";
type UiTheme = "dark" | "light";

function ChevronIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4.5 6.5L8 10L11.5 6.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="chev">
      <path
        d="M6.5 4.5L10 8L6.5 11.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M9.5 4.5L6 8L9.5 11.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="moon">
      <path
        d="M12.8 9.9A5.2 5.2 0 0 1 6.1 3.2a5.2 5.2 0 1 0 6.7 6.7Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="sun">
      <circle cx="8" cy="8" r="2.8" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MenuBarsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 5.5h11M2.5 10.5h11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4 4l8 8M12 4l-8 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.5L6.5 11.5L12.5 4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MiniNextPreview({ accent, bg }: { accent: string; bg: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: bg,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          height: "20%",
          background: "#121212",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 4px",
        }}
      >
        <span style={{ width: 14, height: 3, background: "#fff", borderRadius: 1 }} />
        <span style={{ width: 8, height: 4, background: accent, borderRadius: 1 }} />
      </div>
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1.7fr 1fr" }}>
        <div style={{ padding: 4, position: "relative" }}>
          <div style={{ width: "55%", height: 4, background: "#111", borderRadius: 1, marginBottom: 3 }} />
          <div style={{ width: "38%", height: 4, background: "#111", borderRadius: 1 }} />
          <div
            style={{
              position: "absolute",
              left: 4,
              bottom: 4,
              width: 18,
              height: 6,
              background: accent,
              borderRadius: 1,
            }}
          />
        </div>
        <div
          style={{
            background: "#fff",
            borderLeft: "1px solid rgba(0,0,0,0.12)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            padding: 3,
          }}
        >
          <span style={{ height: 4, background: "#1268E6", borderRadius: 1 }} />
          <span style={{ height: 4, background: "#9CA1AA", borderRadius: 1 }} />
          <span style={{ height: 4, background: accent, borderRadius: 1 }} />
        </div>
      </div>
    </div>
  );
}

export default function CustomizerApp({ initialSite = "next" }: { initialSite?: string }) {
  const [state, setState] = useState<CustomizerState>(DEFAULT_CUSTOMIZER_STATE);
  const [selectedSystemSlug, setSelectedSystemSlug] = useState<string>(initialSite);
  const [viewportMode, setViewportMode] = useState<ViewportMode>("desktop");
  const [uiTheme, setUiTheme] = useState<UiTheme>("dark");
  const [iframeReady, setIframeReady] = useState(false);
  const [browserOpen, setBrowserOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const promptDialogRef = useRef<HTMLDialogElement>(null);
  const signInDialogRef = useRef<HTMLDialogElement>(null);

  const [stageSize, setStageSize] = useState({ w: 960, h: 700 });

  const currentSystem = useMemo(
    () => WEB_SYSTEMS.find((s) => s.slug === selectedSystemSlug) ?? WEB_SYSTEMS[0],
    [selectedSystemSlug]
  );

  // Sync persisted state from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setState((prev) => ({ ...prev, ...JSON.parse(saved) }));
      }
    } catch {
      // ignore storage errors
    }

    // Read theme preference respecting <meta name="color-scheme">
    try {
      const storedScheme = localStorage.getItem("color-scheme");
      if (storedScheme === "light" || storedScheme === "dark") {
        setUiTheme(storedScheme);
      } else {
        setUiTheme("dark");
      }
    } catch {
      setUiTheme("dark");
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === "color-scheme") {
        if (e.newValue === "light" || e.newValue === "dark") {
          setUiTheme(e.newValue);
        } else {
          const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
          setUiTheme(prefersLight ? "light" : "dark");
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Keep <meta name="color-scheme"> synced
  const toggleTheme = useCallback(() => {
    const next: UiTheme = uiTheme === "dark" ? "light" : "dark";
    setUiTheme(next);
    try {
      const systemPrefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
      const systemTheme: UiTheme = systemPrefersLight ? "light" : "dark";
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (next === systemTheme) {
        localStorage.removeItem("color-scheme");
        if (meta) meta.setAttribute("content", "light dark");
      } else {
        localStorage.setItem("color-scheme", next);
        if (meta) meta.setAttribute("content", next);
      }
    } catch {
      // ignore storage errors
    }
  }, [uiTheme]);

  // Persist customizer values & push live updates via postMessage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    if (iframeReady && iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        { type: "cz-style", cz: state },
        window.location.origin
      );
    }
  }, [state, iframeReady]);

  // Listen for iframe cz-ready handshake
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "cz-ready") {
        setIframeReady(true);
        if (iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage(
            { type: "cz-style", cz: state },
            window.location.origin
          );
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [state]);

  // ResizeObserver for proportional iframe scaling (1440px Desktop / 390px Phone)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setStageSize({
          w: Math.max(240, entry.contentRect.width),
          h: Math.max(240, entry.contentRect.height),
        });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Light-dismiss fallback for <dialog closedby="any"> on browsers without closedBy
  useEffect(() => {
    if (typeof HTMLDialogElement === "undefined" || "closedBy" in HTMLDialogElement.prototype) {
      return;
    }
    const dialogs = [promptDialogRef.current, signInDialogRef.current].filter(
      Boolean
    ) as HTMLDialogElement[];

    const cleanups = dialogs.map((dialog) => {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      return () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  const updateField = <K extends keyof CustomizerState>(key: K, value: CustomizerState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const resetField = <K extends keyof CustomizerState>(key: K) => {
    setState((prev) => ({ ...prev, [key]: DEFAULT_CUSTOMIZER_STATE[key] }));
  };

  const resetAll = () => {
    setState(DEFAULT_CUSTOMIZER_STATE);
  };

  const countChanged = (keys: (keyof CustomizerState)[]) =>
    keys.filter((k) => state[k] !== DEFAULT_CUSTOMIZER_STATE[k]).length;

  const brandKeys: (keyof CustomizerState)[] = [
    "brandName",
    "heroTitle",
    "dropName",
    "storeCode",
    "city",
    "introLine",
  ];
  const colourKeys: (keyof CustomizerState)[] = [
    "canvasBg",
    "headerBg",
    "inkColor",
    "ticketYellow",
    "ticketInk",
    "lineColor",
    "mutedInk",
    "surfaceWhite",
  ];
  const typeKeys: (keyof CustomizerState)[] = ["displayFont", "monoFont"];
  const lineKeys: (keyof CustomizerState)[] = [
    "item1Category",
    "item1Name",
    "item1Price",
    "item2Category",
    "item2Name",
    "item2Price",
    "item3Category",
    "item3Name",
    "item3Price",
  ];
  const buttonKeys: (keyof CustomizerState)[] = [
    "servingBadge",
    "servingNumber",
    "servingTitle",
    "ctaLabel",
  ];
  const motionKeys: (keyof CustomizerState)[] = ["queueTilt", "hoverScale", "transitionMs"];

  const totalChanged = countChanged([
    ...brandKeys,
    ...colourKeys,
    ...typeKeys,
    ...lineKeys,
    ...buttonKeys,
    ...motionKeys,
  ]);

  // Calculate scaled iframe dimensions
  const isPhone = viewportMode === "phone";
  const targetWidth = isPhone ? 390 : 1440;
  const viewWidth = isPhone ? Math.min(390, stageSize.w) : stageSize.w;
  const viewHeight = isPhone ? Math.min(780, stageSize.h) : stageSize.h;
  const scale = viewWidth / targetWidth;
  const iframeLogicalHeight = Math.ceil(viewHeight / scale);

  const generatedPrompt = useMemo(() => buildPromptFromState(state), [state]);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="czv" data-ui={uiTheme}>
      <div className="app">
        {/* Mobile Top Bar */}
        <div className="m-top">
          <a href="#top" className="sn-ava" aria-label="filatov.design home">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="9" r="4" fill="#0A0A0B" />
              <path d="M5 20c1.5-4.5 12.5-4.5 14 0" fill="#0A0A0B" />
            </svg>
          </a>
          <button
            type="button"
            className="sn-menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <CloseIcon /> : <MenuBarsIcon />}
            <span>Menu</span>
          </button>
          <span className="sp" />
          <div className="pill">
            <button
              type="button"
              className="ico"
              aria-label="Switch light / dark"
              onClick={toggleTheme}
            >
              <MoonIcon />
              <SunIcon />
            </button>
            <button
              type="button"
              className="acc"
              onClick={() => signInDialogRef.current?.showModal()}
            >
              Sign in
            </button>
          </div>
        </div>

        {/* Left Sidebar Panel */}
        <aside className="panel" aria-label="Customize">
          <h1 className="sr">Customize {currentSystem.name}</h1>

          <div className="p-head">
            <a href="#top" className="sn-ava" aria-label="filatov.design home">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="9" r="4" fill="#0A0A0B" />
                <path d="M5 20c1.5-4.5 12.5-4.5 14 0" fill="#0A0A0B" />
              </svg>
            </a>
            <button
              type="button"
              className="sn-menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <CloseIcon /> : <MenuBarsIcon />}
              <span>Menu</span>
            </button>
            <span className="n-sep">/</span>
            <span className="n-logo">Customize</span>
          </div>

          {menuOpen && (
            <nav className="menu-drop" aria-label="Site menu">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setBrowserOpen(true);
                }}
              >
                <span>Browse Web Systems</span>
                <span style={{ color: "var(--dim)" }}>{WEB_SYSTEMS.length}</span>
              </button>
              <a
                href="/preview/next"
                target="_blank"
                rel="noreferrer"
                onClick={() => setMenuOpen(false)}
              >
                <span>Open Standalone Preview</span>
                <span>↗</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  setMenuOpen(false);
                }}
              >
                <span>Reset All Settings</span>
                <span style={{ color: "var(--accent)" }}>{totalChanged}</span>
              </button>
            </nav>
          )}

          <div className="p-body">
            {/* Web System Selector */}
            <section className="sec" aria-label="Web System">
              <div className="lab">
                <span>Web System</span>
                <a href="/preview/next" target="_blank" rel="noreferrer" className="v">
                  Open the system page
                </a>
              </div>
              <button
                type="button"
                className="sys-btn"
                aria-expanded={browserOpen}
                onClick={() => setBrowserOpen((o) => !o)}
              >
                <div className="sys-thumb">
                  <MiniNextPreview accent={state.ticketYellow} bg={state.canvasBg} />
                </div>
                <span className="t">
                  <b>{currentSystem.name}</b>
                  <span>{currentSystem.tagline}</span>
                </span>
                <ChevronRightIcon />
              </button>
            </section>

            {/* Settings Accordion */}
            <section className="sec" aria-label="Settings">
              <div className="lab">
                <span>Make it yours</span>
                {totalChanged > 0 ? (
                  <button type="button" className="v arm" onClick={resetAll}>
                    Reset {totalChanged} changed
                  </button>
                ) : (
                  <span className="vd">{currentSystem.settingsCount} settings</span>
                )}
              </div>

              <div className="grps">
                {/* 1. Brand */}
                <details className="grp" open>
                  <summary className="g-h">
                    <span>Brand</span>
                    {countChanged(brandKeys) > 0 ? (
                      <span className="c">{countChanged(brandKeys)}</span>
                    ) : (
                      <span className="n">6</span>
                    )}
                    <ChevronIcon />
                  </summary>
                  <div className="g-b">
                    <label className={`f ${state.brandName !== DEFAULT_CUSTOMIZER_STATE.brandName ? "ch" : ""}`}>
                      <span className="f-l">
                        <span>Brand name</span>
                        {state.brandName !== DEFAULT_CUSTOMIZER_STATE.brandName && (
                          <button type="button" className="r" onClick={() => resetField("brandName")}>
                            Reset
                          </button>
                        )}
                      </span>
                      <input
                        className="in"
                        type="text"
                        value={state.brandName}
                        onChange={(e) => updateField("brandName", e.target.value)}
                      />
                    </label>

                    <label className={`f ${state.heroTitle !== DEFAULT_CUSTOMIZER_STATE.heroTitle ? "ch" : ""}`}>
                      <span className="f-l">
                        <span>Title (one word per line)</span>
                        {state.heroTitle !== DEFAULT_CUSTOMIZER_STATE.heroTitle && (
                          <button type="button" className="r" onClick={() => resetField("heroTitle")}>
                            Reset
                          </button>
                        )}
                      </span>
                      <input
                        className="in"
                        type="text"
                        value={state.heroTitle.replace(/\n/g, " ")}
                        onChange={(e) =>
                          updateField("heroTitle", e.target.value.replace(/\s+/g, "\n"))
                        }
                      />
                    </label>

                    <label className={`f ${state.dropName !== DEFAULT_CUSTOMIZER_STATE.dropName ? "ch" : ""}`}>
                      <span className="f-l">
                        <span>Drop name</span>
                        {state.dropName !== DEFAULT_CUSTOMIZER_STATE.dropName && (
                          <button type="button" className="r" onClick={() => resetField("dropName")}>
                            Reset
                          </button>
                        )}
                      </span>
                      <input
                        className="in"
                        type="text"
                        value={state.dropName}
                        onChange={(e) => updateField("dropName", e.target.value)}
                      />
                    </label>

                    <label className={`f ${state.storeCode !== DEFAULT_CUSTOMIZER_STATE.storeCode ? "ch" : ""}`}>
                      <span className="f-l">
                        <span>Store</span>
                        {state.storeCode !== DEFAULT_CUSTOMIZER_STATE.storeCode && (
                          <button type="button" className="r" onClick={() => resetField("storeCode")}>
                            Reset
                          </button>
                        )}
                      </span>
                      <input
                        className="in"
                        type="text"
                        value={state.storeCode}
                        onChange={(e) => updateField("storeCode", e.target.value)}
                      />
                    </label>

                    <label className={`f ${state.city !== DEFAULT_CUSTOMIZER_STATE.city ? "ch" : ""}`}>
                      <span className="f-l">
                        <span>City</span>
                        {state.city !== DEFAULT_CUSTOMIZER_STATE.city && (
                          <button type="button" className="r" onClick={() => resetField("city")}>
                            Reset
                          </button>
                        )}
                      </span>
                      <input
                        className="in"
                        type="text"
                        value={state.city}
                        onChange={(e) => updateField("city", e.target.value)}
                      />
                    </label>

                    <label className={`f ${state.introLine !== DEFAULT_CUSTOMIZER_STATE.introLine ? "ch" : ""}`}>
                      <span className="f-l">
                        <span>Intro line</span>
                        {state.introLine !== DEFAULT_CUSTOMIZER_STATE.introLine && (
                          <button type="button" className="r" onClick={() => resetField("introLine")}>
                            Reset
                          </button>
                        )}
                      </span>
                      <textarea
                        className="in"
                        rows={3}
                        value={state.introLine}
                        onChange={(e) => updateField("introLine", e.target.value)}
                      />
                    </label>
                  </div>
                </details>

                {/* 2. Colours */}
                <details className="grp">
                  <summary className="g-h">
                    <span>Colours</span>
                    {countChanged(colourKeys) > 0 ? (
                      <span className="c">{countChanged(colourKeys)}</span>
                    ) : (
                      <span className="n">8</span>
                    )}
                    <ChevronIcon />
                  </summary>
                  <div className="g-b">
                    {(
                      [
                        ["canvasBg", "Stage background"],
                        ["headerBg", "Header bar"],
                        ["ticketYellow", "Ticket accent"],
                        ["ticketInk", "Ticket ink"],
                        ["inkColor", "Primary ink"],
                        ["mutedInk", "Muted ink"],
                        ["surfaceWhite", "Product rail surface"],
                        ["lineColor", "Divider border"],
                      ] as const
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className={`f ${state[key] !== DEFAULT_CUSTOMIZER_STATE[key] ? "ch" : ""}`}
                      >
                        <span className="f-l">
                          <span>{label}</span>
                          {state[key] !== DEFAULT_CUSTOMIZER_STATE[key] && (
                            <button type="button" className="r" onClick={() => resetField(key)}>
                              Reset
                            </button>
                          )}
                        </span>
                        <div className="col">
                          <span className="sw">
                            <i style={{ background: state[key] }} />
                            <input
                              type="color"
                              value={state[key]}
                              onChange={(e) => updateField(key, e.target.value.toUpperCase())}
                              aria-label={label}
                            />
                          </span>
                          <input
                            className="in"
                            type="text"
                            value={state[key]}
                            onChange={(e) => updateField(key, e.target.value)}
                          />
                        </div>
                      </label>
                    ))}
                  </div>
                </details>

                {/* 3. Type */}
                <details className="grp">
                  <summary className="g-h">
                    <span>Type</span>
                    {countChanged(typeKeys) > 0 ? (
                      <span className="c">{countChanged(typeKeys)}</span>
                    ) : (
                      <span className="n">2</span>
                    )}
                    <ChevronIcon />
                  </summary>
                  <div className="g-b">
                    <div className="f">
                      <span className="f-l">
                        <span>Display typeface</span>
                      </span>
                      <div className="fnts">
                        {(["Nohemi", "Space Grotesk", "Inter", "JetBrains Mono"] as const).map(
                          (font) => (
                            <button
                              key={font}
                              type="button"
                              className="fnt"
                              aria-pressed={state.displayFont === font}
                              onClick={() => updateField("displayFont", font)}
                            >
                              <b
                                style={{
                                  fontFamily:
                                    font === "JetBrains Mono"
                                      ? "var(--mono)"
                                      : font === "Inter"
                                      ? "var(--ui)"
                                      : "var(--display)",
                                }}
                              >
                                Aa
                              </b>
                              <span>{font}</span>
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="f">
                      <span className="f-l">
                        <span>Technical / Mono typeface</span>
                      </span>
                      <div className="fnts">
                        {(["JetBrains Mono", "Inter"] as const).map((font) => (
                          <button
                            key={font}
                            type="button"
                            className="fnt"
                            aria-pressed={state.monoFont === font}
                            onClick={() => updateField("monoFont", font)}
                          >
                            <b style={{ fontFamily: font === "JetBrains Mono" ? "var(--mono)" : "var(--ui)" }}>
                              01/03
                            </b>
                            <span>{font}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </details>

                {/* 4. Line 01-03 */}
                <details className="grp">
                  <summary className="g-h">
                    <span>Line 01–03</span>
                    {countChanged(lineKeys) > 0 ? (
                      <span className="c">{countChanged(lineKeys)}</span>
                    ) : (
                      <span className="n">15</span>
                    )}
                    <ChevronIcon />
                  </summary>
                  <div className="g-b">
                    <div className="f">
                      <span className="f-l">
                        <span>01/03 — {state.item1Category}</span>
                      </span>
                      <div className="row">
                        <input
                          className="in"
                          type="text"
                          value={state.item1Name}
                          onChange={(e) => updateField("item1Name", e.target.value)}
                          aria-label="Item 1 name"
                        />
                        <input
                          className="in price"
                          type="text"
                          value={state.item1Price}
                          onChange={(e) => updateField("item1Price", e.target.value)}
                          aria-label="Item 1 price"
                        />
                      </div>
                    </div>

                    <div className="f">
                      <span className="f-l">
                        <span>02/03 — {state.item2Category}</span>
                      </span>
                      <div className="row">
                        <input
                          className="in"
                          type="text"
                          value={state.item2Name}
                          onChange={(e) => updateField("item2Name", e.target.value)}
                          aria-label="Item 2 name"
                        />
                        <input
                          className="in price"
                          type="text"
                          value={state.item2Price}
                          onChange={(e) => updateField("item2Price", e.target.value)}
                          aria-label="Item 2 price"
                        />
                      </div>
                    </div>

                    <div className="f">
                      <span className="f-l">
                        <span>03/03 — {state.item3Category}</span>
                      </span>
                      <div className="row">
                        <input
                          className="in"
                          type="text"
                          value={state.item3Name}
                          onChange={(e) => updateField("item3Name", e.target.value)}
                          aria-label="Item 3 name"
                        />
                        <input
                          className="in price"
                          type="text"
                          value={state.item3Price}
                          onChange={(e) => updateField("item3Price", e.target.value)}
                          aria-label="Item 3 price"
                        />
                      </div>
                    </div>
                  </div>
                </details>

                {/* 5. Buttons & labels */}
                <details className="grp">
                  <summary className="g-h">
                    <span>Buttons &amp; labels</span>
                    {countChanged(buttonKeys) > 0 ? (
                      <span className="c">{countChanged(buttonKeys)}</span>
                    ) : (
                      <span className="n">4</span>
                    )}
                    <ChevronIcon />
                  </summary>
                  <div className="g-b">
                    <label className="f">
                      <span className="f-l">
                        <span>Serving badge</span>
                      </span>
                      <input
                        className="in"
                        type="text"
                        value={state.servingBadge}
                        onChange={(e) => updateField("servingBadge", e.target.value)}
                      />
                    </label>
                    <div className="row">
                      <label className="f" style={{ width: 96, flex: "none" }}>
                        <span className="f-l">
                          <span>Look #</span>
                        </span>
                        <input
                          className="in"
                          type="text"
                          value={state.servingNumber}
                          onChange={(e) => updateField("servingNumber", e.target.value)}
                        />
                      </label>
                      <label className="f" style={{ flex: 1 }}>
                        <span className="f-l">
                          <span>Look title</span>
                        </span>
                        <input
                          className="in"
                          type="text"
                          value={state.servingTitle}
                          onChange={(e) => updateField("servingTitle", e.target.value)}
                        />
                      </label>
                    </div>
                    <label className="f">
                      <span className="f-l">
                        <span>Ticket CTA label</span>
                      </span>
                      <input
                        className="in"
                        type="text"
                        value={state.ctaLabel}
                        onChange={(e) => updateField("ctaLabel", e.target.value)}
                      />
                    </label>
                  </div>
                </details>

                {/* 6. Motion */}
                <details className="grp">
                  <summary className="g-h">
                    <span>Motion</span>
                    {countChanged(motionKeys) > 0 ? (
                      <span className="c">{countChanged(motionKeys)}</span>
                    ) : (
                      <span className="n">3</span>
                    )}
                    <ChevronIcon />
                  </summary>
                  <div className="g-b">
                    <label className="f">
                      <span className="f-l">
                        <span>Queue tape angle</span>
                      </span>
                      <div className="rng">
                        <input
                          type="range"
                          min={0}
                          max={35}
                          value={state.queueTilt}
                          onChange={(e) => updateField("queueTilt", Number(e.target.value))}
                        />
                        <output>{state.queueTilt}°</output>
                      </div>
                    </label>
                    <label className="f">
                      <span className="f-l">
                        <span>Ticket hover scale</span>
                      </span>
                      <div className="rng">
                        <input
                          type="range"
                          min={100}
                          max={112}
                          value={state.hoverScale}
                          onChange={(e) => updateField("hoverScale", Number(e.target.value))}
                        />
                        <output>{(state.hoverScale / 100).toFixed(2)}x</output>
                      </div>
                    </label>
                    <label className="f">
                      <span className="f-l">
                        <span>Transition speed</span>
                      </span>
                      <div className="rng">
                        <input
                          type="range"
                          min={100}
                          max={600}
                          step={20}
                          value={state.transitionMs}
                          onChange={(e) => updateField("transitionMs", Number(e.target.value))}
                        />
                        <output>{state.transitionMs}ms</output>
                      </div>
                    </label>
                  </div>
                </details>
              </div>
            </section>
          </div>

          {/* Sticky Footer CTA */}
          <div className="p-foot">
            <div className="quota">
              <span>Change anything, the site updates live</span>
            </div>
            <div className="gobar">
              <button
                type="button"
                className="go-main"
                onClick={() => promptDialogRef.current?.showModal()}
              >
                <span>Get my prompt</span>
              </button>
              <span className="go-tag">Pro</span>
            </div>
            <p className="foot-note">Prompts for Claude Code, Codex and Framer</p>
          </div>
        </aside>

        {/* Right Live Preview Stage */}
        <main className="work" aria-label="Live preview">
          {/* Floating Top Bar */}
          <div className="w-bar">
            <div className="pill">
              <a href="/preview/next" target="_blank" rel="noreferrer">
                <ChevronLeftIcon />
                <span>{currentSystem.name}</span>
              </a>
              <span className={`st ${iframeReady ? "on" : ""}`}>
                <i />
                <span>Live demo</span>
              </span>
            </div>

            <div className="pill">
              <button
                type="button"
                className="ico"
                aria-label="Switch light / dark"
                onClick={toggleTheme}
              >
                <MoonIcon />
                <SunIcon />
              </button>
              <button
                type="button"
                className="acc"
                onClick={() => signInDialogRef.current?.showModal()}
              >
                Sign in
              </button>
            </div>
          </div>

          {/* Centered Scaled Preview Frame */}
          <div className="stage" ref={stageRef}>
            <div
              className={`view ${isPhone ? "ph" : ""}`}
              style={
                isPhone
                  ? { width: viewWidth, height: viewHeight }
                  : { width: "100%", height: "100%" }
              }
            >
              {!iframeReady && (
                <div className="wait">
                  <span className="spin" />
                  <span>Loading the live site</span>
                </div>
              )}
              <iframe
                ref={iframeRef}
                src="/preview/next"
                title={`${currentSystem.name} live preview`}
                className="frame"
                style={{
                  width: targetWidth,
                  height: iframeLogicalHeight,
                  transform: `scale(${scale})`,
                }}
              />
            </div>
          </div>

          {/* Floating Viewport Switcher */}
          <div className="w-tabs">
            <div className="tabs" role="tablist" aria-label="Preview size">
              <button
                type="button"
                role="tab"
                aria-selected={viewportMode === "desktop"}
                onClick={() => setViewportMode("desktop")}
              >
                Desktop
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewportMode === "phone"}
                onClick={() => setViewportMode("phone")}
              >
                Phone
              </button>
            </div>
          </div>
        </main>

        {/* System Browser Drawer Overlay (.brow) */}
        {browserOpen && (
          <section className="brow" aria-label="Choose a Web System">
            <div className="brow-h">
              <b>Web Systems</b>
              <button
                type="button"
                className="ib"
                aria-label="Close system browser"
                onClick={() => setBrowserOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>
            <div className="brow-l">
              {WEB_SYSTEMS.map((sys) => {
                const active = sys.slug === selectedSystemSlug;
                return (
                  <button
                    key={sys.slug}
                    type="button"
                    className="card"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedSystemSlug(sys.slug);
                      setState((prev) => ({
                        ...prev,
                        brandName: sys.name,
                        ticketYellow: sys.accent,
                        canvasBg: sys.bg,
                        inkColor: sys.bg.startsWith("#0") || sys.bg.startsWith("#1") ? "#F5F5F5" : "#111111",
                      }));
                      setBrowserOpen(false);
                    }}
                  >
                    <div className="im">
                      <MiniNextPreview accent={sys.accent} bg={sys.bg} />
                      {active && (
                        <span className="on">
                          <CheckIcon />
                        </span>
                      )}
                    </div>
                    <div className="t">
                      <b>{sys.name}</b>
                      <span style={{ color: "var(--dim)" }}>{sys.settingsCount} settings</span>
                    </div>
                    <span className="w">{sys.tagline}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Native <dialog> — Get My Prompt */}
      <dialog
        ref={promptDialogRef}
        className="czv-dialog"
        aria-labelledby="prompt-dialog-title"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <div className="czv-dialog-body">
          <div className="czv-dialog-head">
            <h1 id="prompt-dialog-title">Your Rebuild Prompt</h1>
            <button
              type="button"
              className="ib"
              aria-label="Close dialog"
              onClick={() => promptDialogRef.current?.close()}
            >
              <CloseIcon />
            </button>
          </div>
          <p>
            Generated live from your current customizer state ({totalChanged} customized{" "}
            {totalChanged === 1 ? "token" : "tokens"}). Paste into Claude Code, Codex, or Framer.
          </p>
          <pre className="czv-prompt-box">{generatedPrompt}</pre>
          <div className="czv-dialog-actions">
            <button type="button" className="czv-btn-primary" autoFocus onClick={copyPrompt}>
              {copiedPrompt ? "Copied to clipboard!" : "Copy prompt"}
            </button>
            <button
              type="button"
              className="czv-btn-secondary"
              onClick={() => promptDialogRef.current?.close()}
            >
              Close
            </button>
          </div>
        </div>
      </dialog>

      {/* Native <dialog> — Sign In */}
      <dialog
        ref={signInDialogRef}
        className="czv-dialog"
        aria-labelledby="signin-dialog-title"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <div className="czv-dialog-body">
          <div className="czv-dialog-head">
            <h1 id="signin-dialog-title">Sign in</h1>
            <button
              type="button"
              className="ib"
              aria-label="Close dialog"
              onClick={() => signInDialogRef.current?.close()}
            >
              <CloseIcon />
            </button>
          </div>
          <p>
            Local Next.js clone mode — all customizer settings are saved locally in your browser
            without requiring an account.
          </p>
          <form method="dialog" className="czv-dialog-actions">
            <button type="submit" className="czv-btn-primary" autoFocus>
              Continue in local mode
            </button>
          </form>
        </div>
      </dialog>
    </div>
  );
}
