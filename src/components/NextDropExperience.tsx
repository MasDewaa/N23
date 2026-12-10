"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { GarmentItem, LookPerson, NEXT_LOOKS } from "@/lib/next-looks";
import { GarmentThumb, PersonFigure } from "@/components/LookArtwork";

interface BagEntry {
  key: string;
  lookNumber: string;
  item: GarmentItem;
  size: string;
  qty: number;
}

type ViewMode = "line" | "detail" | "lineup";

const MAX_IDX = NEXT_LOOKS.length - 1;
const LOUPE_SIZE = 196;
const LOUPE_RADIUS = LOUPE_SIZE / 2;
const LOUPE_ZOOM = 2.35;

export default function NextDropExperience() {
  // Continuous queue position (0..8). Starts at 1 => "02 Restock"
  const [queuePos, setQueuePos] = useState<number>(1);
  const queuePosRef = useRef<number>(1);
  const animRafRef = useRef<number | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startPos: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startPos: 1,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });

  const [viewMode, setViewMode] = useState<ViewMode>("line");
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const look of NEXT_LOOKS) {
      for (const item of look.items) {
        map[item.id] = item.defaultSize;
      }
    }
    return map;
  });

  // Magnifying loupe cursor state (smooth lerped pointer position relative to active person box)
  const activeFigureRef = useRef<HTMLDivElement | null>(null);
  const loupeTargetRef = useRef({ x: 0, y: 0, w: 360, h: 540, active: false });
  const loupeCurrentRef = useRef({ x: 0, y: 0 });
  const [loupeState, setLoupeState] = useState({
    visible: false,
    x: 0,
    y: 0,
    w: 360,
    h: 540,
  });

  const [bag, setBag] = useState<BagEntry[]>([]);
  const [orderConfirmed, setOrderConfirmed] = useState<{
    orderId: string;
    total: number;
    itemCount: number;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bagDialogRef = useRef<HTMLDialogElement>(null);

  const activeIndex = Math.max(0, Math.min(MAX_IDX, Math.round(queuePos)));
  const activeLook: LookPerson = NEXT_LOOKS[activeIndex];
  const lookTotal = activeLook.items.reduce((sum, item) => sum + item.price, 0);
  const lookBundlePrice = lookTotal * 0.9;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1900);
  }, []);

  const stopAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  // Smooth spring-like animation to a target integer index
  const animateToIndex = useCallback(
    (targetIdx: number) => {
      stopAnim();
      const clamped = Math.max(0, Math.min(MAX_IDX, targetIdx));
      const start = queuePosRef.current;
      const dist = clamped - start;
      if (Math.abs(dist) < 0.001) {
        queuePosRef.current = clamped;
        setQueuePos(clamped);
        return;
      }
      const duration = Math.min(460, Math.max(240, Math.abs(dist) * 260));
      const t0 = performance.now();

      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 4);
        const val = start + dist * eased;
        queuePosRef.current = val;
        setQueuePos(val);
        if (p < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          queuePosRef.current = clamped;
          setQueuePos(clamped);
          animRafRef.current = null;
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [stopAnim]
  );

  // Smooth RAF lerp loop for the circular magnifying loupe cursor
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const target = loupeTargetRef.current;
      if (target.active && !isDragging) {
        const cur = loupeCurrentRef.current;
        cur.x += (target.x - cur.x) * 0.24;
        cur.y += (target.y - cur.y) * 0.24;
        setLoupeState({
          visible: true,
          x: cur.x,
          y: cur.y,
          w: target.w,
          h: target.h,
        });
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isDragging]);

  const getLocalCoords = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const scaleX = rect.width / (el.offsetWidth || rect.width);
    const scaleY = rect.height / (el.offsetHeight || rect.height);
    return {
      x: (e.clientX - rect.left) / scaleX,
      y: (e.clientY - rect.top) / scaleY,
      w: el.offsetWidth || rect.width,
      h: el.offsetHeight || rect.height,
    };
  };

  const handleFigureEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const { x, y, w, h } = getLocalCoords(e);
    loupeTargetRef.current = { x, y, w, h, active: true };
    loupeCurrentRef.current = { x, y };
    setLoupeState({ visible: true, x, y, w, h });
  };

  const handleFigureMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || isDragging) return;
    const { x, y, w, h } = getLocalCoords(e);
    loupeTargetRef.current = { x, y, w, h, active: true };
  };

  const handleFigureLeave = () => {
    loupeTargetRef.current.active = false;
    setLoupeState((prev) => ({ ...prev, visible: false }));
  };

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (bagDialogRef.current?.open) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        animateToIndex(Math.min(MAX_IDX, Math.round(queuePosRef.current) + 1));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        animateToIndex(Math.max(0, Math.round(queuePosRef.current) - 1));
      } else if (e.key === "Escape" && viewMode === "detail") {
        setViewMode("line");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [animateToIndex, viewMode]);

  // Light-dismiss fallback for native <dialog closedby="any">
  useEffect(() => {
    if (typeof HTMLDialogElement === "undefined" || "closedBy" in HTMLDialogElement.prototype) {
      return;
    }
    const dialog = bagDialogRef.current;
    if (!dialog) return;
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
  }, []);

  useEffect(() => {
    return () => {
      stopAnim();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [stopAnim]);

  // Pointer drag handlers on the queue stage (works in both Line & Detail modes)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode === "lineup") return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    stopAnim();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    loupeTargetRef.current.active = false;
    setLoupeState((prev) => ({ ...prev, visible: false }));
    dragState.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPos: queuePosRef.current,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragState.current;
    if (!d.active) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 6) d.moved = true;

    const now = performance.now();
    const dt = Math.max(8, now - d.lastTime);
    const stepDx = e.clientX - d.lastX;
    d.velocity = stepDx / dt;
    d.lastX = e.clientX;
    d.lastTime = now;

    const dragDelta = (dx * 0.9 + dy * 0.35) / 185;
    let nextPos = d.startPos + dragDelta;

    if (nextPos < 0) nextPos = nextPos * 0.25;
    if (nextPos > MAX_IDX) nextPos = MAX_IDX + (nextPos - MAX_IDX) * 0.25;

    queuePosRef.current = nextPos;
    setQueuePos(nextPos);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragState.current;
    if (!d.active) return;
    d.active = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(d.pointerId);
    } catch {
      // ignore
    }

    const projected = queuePosRef.current + d.velocity * 0.75;
    const target = Math.max(0, Math.min(MAX_IDX, Math.round(projected)));
    animateToIndex(target);
  };

  // Mouse wheel / trackpad swipe on stage
  const wheelAccum = useRef(0);
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (viewMode === "lineup") return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 4) return;
    wheelAccum.current += delta;
    if (Math.abs(wheelAccum.current) > 48) {
      const dir = wheelAccum.current > 0 ? 1 : -1;
      wheelAccum.current = 0;
      animateToIndex(Math.round(queuePosRef.current) + dir);
    }
    if (wheelTimer.current) clearTimeout(wheelTimer.current);
    wheelTimer.current = setTimeout(() => {
      wheelAccum.current = 0;
    }, 180);
  };

  const addItemToBag = (lookNumber: string, item: GarmentItem) => {
    const size = selectedSizes[item.id] ?? item.defaultSize;
    const key = `${item.id}-${size}`;
    setOrderConfirmed(null);
    setBag((prev) => {
      const existing = prev.find((b) => b.key === key);
      if (existing) {
        return prev.map((b) => (b.key === key ? { ...b, qty: b.qty + 1 } : b));
      }
      return [...prev, { key, lookNumber, item, size, qty: 1 }];
    });
    showToast(`Added ${item.name} (${size})`);
  };

  const addFullLookToBag = (look: LookPerson, openDrawer = false) => {
    setOrderConfirmed(null);
    setBag((prev) => {
      const next = [...prev];
      for (const item of look.items) {
        const size = selectedSizes[item.id] ?? item.defaultSize;
        const key = `${item.id}-${size}`;
        const existingIdx = next.findIndex((b) => b.key === key);
        if (existingIdx >= 0) {
          next[existingIdx] = { ...next[existingIdx], qty: next[existingIdx].qty + 1 };
        } else {
          next.push({ key, lookNumber: look.number, item, size, qty: 1 });
        }
      }
      return next;
    });
    const discounted = (look.items.reduce((s, x) => s + x.price, 0) * 0.9).toFixed(2);
    showToast(`Added full Look ${look.number} · $${discounted}`);
    if (openDrawer) {
      bagDialogRef.current?.showModal();
    }
  };

  const removeFromBag = (key: string) => {
    setBag((prev) => prev.filter((b) => b.key !== key));
  };

  const totalBagCount = bag.reduce((sum, entry) => sum + entry.qty, 0);
  const bagRawSubtotal = bag.reduce((sum, entry) => sum + entry.item.price * entry.qty, 0);

  // Detect complete 3-piece looks for automatic 10% bundle discount
  const lookBundleDiscount = NEXT_LOOKS.reduce((discount, look) => {
    const counts = look.items.map((it) =>
      bag
        .filter((b) => b.item.id === it.id)
        .reduce((sum, b) => sum + b.qty, 0)
    );
    const completeSets = Math.min(...counts);
    if (completeSets > 0) {
      const setRaw = look.items.reduce((s, it) => s + it.price, 0);
      return discount + completeSets * setRaw * 0.1;
    }
    return discount;
  }, 0);

  const bagFinalTotal = Math.max(0, bagRawSubtotal - lookBundleDiscount);

  const handleCompleteCheckout = () => {
    const orderNum = `NX-${String(Math.floor(1000 + Math.random() * 9000))}`;
    setOrderConfirmed({
      orderId: orderNum,
      total: bagFinalTotal,
      itemCount: totalBagCount,
    });
    setBag([]);
  };

  return (
    <div className="nx-root">
      <style>{`
        .nx-root {
          --nx-bg: #EFECE7;
          --nx-dark: #121212;
          --nx-ink: #111111;
          --nx-muted: #66645F;
          --nx-yellow: #FFE51F;
          --nx-line: #171717;
          --nx-white: #FFFFFF;
          --nx-display: "Nohemi", var(--font-display-fallback), "Inter", sans-serif;
          --nx-mono: var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
          min-height: 100svh;
          height: 100svh;
          display: flex;
          flex-direction: column;
          background: var(--nx-bg);
          color: var(--nx-ink);
          font-family: var(--nx-display);
          overflow: hidden;
          user-select: none;
        }

        /* Top Dark Navbar */
        .nx-header {
          height: 68px;
          flex: none;
          background: var(--nx-dark);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 28px;
          z-index: 40;
        }

        .nx-brand {
          font-weight: 800;
          font-size: 26px;
          letter-spacing: -0.04em;
          display: inline-flex;
          align-items: baseline;
          gap: 2px;
          cursor: pointer;
          background: none;
          border: 0;
          color: inherit;
        }

        .nx-nav {
          display: flex;
          align-items: center;
          gap: 32px;
          font-family: var(--nx-mono);
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .nx-nav button {
          background: none;
          border: 0;
          color: rgba(255, 255, 255, 0.65);
          font: inherit;
          letter-spacing: inherit;
          text-transform: inherit;
          cursor: pointer;
          padding: 4px 0;
          transition: color 0.15s;
        }

        .nx-nav button:hover,
        .nx-nav button[data-active="true"] {
          color: var(--nx-yellow);
        }

        .nx-nav button[data-active="true"] {
          border-bottom: 1.5px solid var(--nx-yellow);
        }

        /* Ticket notch shape */
        .nx-ticket {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 0;
          cursor: pointer;
          font-family: var(--nx-mono);
          mask-image:
            radial-gradient(circle 5px at 0 50%, transparent 98%, #000 100%),
            radial-gradient(circle 5px at 100% 50%, transparent 98%, #000 100%);
          mask-composite: intersect;
          -webkit-mask-composite: source-in;
          transition: transform 0.2s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.15s;
        }

        .nx-ticket:hover:not(:disabled) {
          transform: scale(1.03);
          filter: brightness(0.97);
        }

        .nx-ticket:active:not(:disabled) {
          transform: scale(0.98);
        }

        .nx-ticket:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        /* Main Split Layout */
        .nx-main {
          flex: 1;
          min-height: 0;
          display: grid;
          grid-template-columns: minmax(0, 1.85fr) minmax(320px, 0.85fr);
        }

        /* Left Interactive Queue Stage */
        .nx-stage {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 26px 34px 28px;
          border-right: 1.5px solid var(--nx-line);
          overflow: hidden;
          touch-action: pan-y;
          background:
            radial-gradient(circle at 60% 50%, rgba(255, 255, 255, 0.75) 0%, rgba(239, 236, 231, 0) 64%),
            var(--nx-bg);
        }

        .nx-stage.draggable {
          cursor: grab;
        }

        .nx-stage.dragging {
          cursor: grabbing;
        }

        .nx-tape {
          position: absolute;
          left: 12%;
          bottom: 34%;
          width: 96%;
          height: 18px;
          background: var(--nx-yellow);
          transform: rotate(21deg);
          transform-origin: left center;
          pointer-events: none;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
          transition: opacity 0.35s ease;
        }

        .nx-stage-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          position: relative;
          z-index: 70;
          pointer-events: none;
        }

        .nx-stage-top > * {
          pointer-events: auto;
        }

        .nx-meta {
          font-family: var(--nx-mono);
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--nx-muted);
          margin-bottom: 14px;
        }

        .nx-title {
          margin: 0;
          font-size: clamp(44px, 5.4vw, 74px);
          line-height: 0.94;
          font-weight: 700;
          letter-spacing: -0.04em;
        }

        .nx-intro {
          margin: 18px 0 0;
          max-width: 340px;
          font-family: var(--nx-mono);
          font-size: 12.5px;
          line-height: 1.55;
          color: var(--nx-muted);
        }

        /* Look Detail Mode — Back Link, Story & Dashed Receipt Spec Table */
        .nx-back-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: none;
          border: 0;
          padding: 0 0 4px;
          border-bottom: 1.5px solid var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--nx-ink);
          cursor: pointer;
          margin-bottom: 22px;
          transition: opacity 0.15s;
        }

        .nx-back-link:hover {
          opacity: 0.65;
        }

        .nx-story {
          margin: 0 0 22px;
          max-width: 330px;
          font-size: clamp(20px, 2.2vw, 27px);
          line-height: 1.18;
          font-weight: 700;
          letter-spacing: -0.03em;
          color: var(--nx-ink);
          animation: nxPopIn 0.3s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .nx-receipt-table {
          width: 280px;
          max-width: 100%;
          border-top: 1.5px dashed var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 11.5px;
          letter-spacing: 0.06em;
          color: var(--nx-ink);
        }

        .nx-receipt-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 9px 0;
          border-bottom: 1.5px dashed var(--nx-ink);
        }

        .nx-receipt-row span:first-child {
          color: var(--nx-muted);
        }

        .nx-receipt-row strong {
          font-weight: 600;
          font-variant-numeric: tabular-nums;
        }

        /* Queue People Layer */
        .nx-queue-layer {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .nx-person-slot {
          position: absolute;
          right: 5%;
          bottom: 11%;
          width: clamp(250px, 31vw, 390px);
          height: clamp(375px, 46vw, 575px);
          transform-origin: 65% 88%;
          will-change: transform, opacity, filter;
          pointer-events: auto;
        }

        .nx-person-slot[data-mode="detail"] {
          right: auto;
          left: 52%;
          bottom: 4%;
          width: clamp(290px, 34vw, 430px);
          height: clamp(435px, 51vw, 635px);
          transform-origin: 50% 88%;
        }

        .nx-person-slot[data-active-figure="true"] {
          cursor: none;
        }

        .nx-person-slot[data-clickable="true"] {
          cursor: pointer;
        }

        /* Circular Magnifying Loupe Cursor */
        .nx-loupe {
          position: absolute;
          top: 0;
          left: 0;
          width: ${LOUPE_SIZE}px;
          height: ${LOUPE_SIZE}px;
          border-radius: 50%;
          border: 1.5px solid #121212;
          background: radial-gradient(circle at 50% 45%, #f7f4ef 0%, #e7e2da 100%);
          overflow: hidden;
          pointer-events: none;
          z-index: 90;
          box-shadow:
            0 18px 42px rgba(0, 0, 0, 0.28),
            inset 0 0 0 1px rgba(255, 255, 255, 0.35);
          will-change: transform, opacity;
          transition: opacity 0.18s ease, scale 0.22s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .nx-loupe-inner {
          position: absolute;
          top: 0;
          left: 0;
          transform-origin: 0 0;
          pointer-events: none;
        }

        /* Subtle glass highlight inside loupe */
        .nx-loupe::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: radial-gradient(
            circle at 30% 24%,
            rgba(255, 255, 255, 0.22) 0%,
            rgba(255, 255, 255, 0) 52%
          );
          pointer-events: none;
        }

        /* Bottom Callout & Vertical Rolling Odometer */
        .nx-stage-bottom {
          position: relative;
          z-index: 70;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          pointer-events: none;
        }

        .nx-stage-bottom > * {
          pointer-events: auto;
        }

        .nx-serving-badge {
          display: inline-block;
          padding: 4px 10px;
          background: var(--nx-dark);
          color: var(--nx-yellow);
          font-family: var(--nx-mono);
          font-weight: 700;
          font-size: 11.5px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        /* Vertical Slot-Machine Odometer Reel */
        .nx-odometer {
          margin-top: 8px;
          height: clamp(78px, 9.5vw, 122px);
          overflow: hidden;
          position: relative;
        }

        .nx-odometer-strip {
          display: flex;
          flex-direction: column;
          transition: transform 0.54s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }

        .nx-odometer-digit {
          height: clamp(78px, 9.5vw, 122px);
          display: flex;
          align-items: center;
          font-size: clamp(74px, 9.5vw, 122px);
          font-weight: 800;
          line-height: 0.9;
          letter-spacing: -0.05em;
          font-variant-numeric: tabular-nums;
          color: var(--nx-ink);
        }

        .nx-serving-title {
          font-size: clamp(24px, 2.6vw, 34px);
          font-weight: 700;
          letter-spacing: -0.03em;
          margin: 4px 0 16px;
          animation: nxPopIn 0.28s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        /* Detail Mode 3-Part Ticket Action Bar: [ ← ] [ Add full look · $286.20 ] [ → ] */
        .nx-detail-cta-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        @keyframes nxPopIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .nx-scrubber {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 10px;
        }

        .nx-drag-hint {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          background: rgba(18, 18, 18, 0.86);
          color: #FFFFFF;
          font-family: var(--nx-mono);
          font-size: 11px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          border-radius: 999px;
          backdrop-filter: blur(6px);
        }

        .nx-step-row {
          display: flex;
          align-items: center;
          gap: 4px;
          background: rgba(255, 255, 255, 0.88);
          border: 1.5px solid var(--nx-line);
          padding: 4px;
          backdrop-filter: blur(8px);
        }

        .nx-step-btn {
          min-width: 28px;
          height: 28px;
          border: 0;
          background: transparent;
          color: var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          display: grid;
          place-items: center;
          transition: background 0.15s, color 0.15s;
        }

        .nx-step-btn:hover {
          background: rgba(0, 0, 0, 0.08);
        }

        .nx-step-btn[data-active="true"] {
          background: var(--nx-dark);
          color: var(--nx-yellow);
        }

        /* Line-up Grid Mode */
        .nx-lineup-grid {
          position: relative;
          z-index: 20;
          flex: 1;
          min-height: 0;
          margin-top: 20px;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          overflow-y: auto;
          padding-bottom: 8px;
        }

        .nx-lineup-card {
          border: 1.5px solid var(--nx-line);
          background: rgba(255, 255, 255, 0.72);
          padding: 12px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          text-align: left;
          cursor: pointer;
          transition: transform 0.2s cubic-bezier(0.2, 0.7, 0.2, 1), background 0.15s;
        }

        .nx-lineup-card:hover {
          transform: translateY(-3px);
          background: #FFFFFF;
        }

        .nx-lineup-card[data-active="true"] {
          background: #FFFFFF;
          box-shadow: inset 0 0 0 2px var(--nx-line);
        }

        /* Right Product Rail */
        .nx-rail {
          background: var(--nx-white);
          display: grid;
          grid-template-rows: repeat(3, minmax(0, 1fr));
          min-height: 0;
          overflow-y: auto;
        }

        .nx-product-card {
          padding: 16px 22px;
          border-bottom: 1.5px solid var(--nx-line);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 8px;
          animation: nxCardSwap 0.28s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .nx-product-card:last-child {
          border-bottom: 0;
        }

        @keyframes nxCardSwap {
          from {
            opacity: 0;
            transform: translateX(12px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .nx-size-btn {
          min-width: 30px;
          height: 26px;
          padding: 0 7px;
          border: 1.5px solid var(--nx-line);
          background: transparent;
          color: var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.12s, color 0.12s;
        }

        .nx-size-btn[data-active="true"] {
          background: var(--nx-dark);
          color: var(--nx-yellow);
        }

        /* Toast */
        .nx-toast {
          position: fixed;
          left: 50%;
          bottom: 24px;
          transform: translateX(-50%);
          z-index: 120;
          background: var(--nx-dark);
          color: var(--nx-yellow);
          padding: 10px 18px;
          font-family: var(--nx-mono);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.04em;
          border: 1.5px solid var(--nx-yellow);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
          animation: nxPopIn 0.2s ease;
        }

        /* Thermal-Receipt Bag Checkout Native Dialog */
        dialog.nx-bag-dialog {
          padding: 0;
          margin: 0 0 0 auto;
          height: 100svh;
          max-height: 100svh;
          width: min(440px, 100vw);
          border: 0;
          border-left: 2px solid var(--nx-line);
          background: var(--nx-white);
          color: var(--nx-ink);
          font-family: var(--nx-display);
        }

        dialog.nx-bag-dialog[open] {
          display: flex;
          flex-direction: column;
        }

        dialog.nx-bag-dialog:modal {
          overscroll-behavior: contain;
        }

        dialog.nx-bag-dialog::backdrop {
          background: rgba(0, 0, 0, 0.52);
          backdrop-filter: blur(3px);
          overflow: hidden;
          overscroll-behavior: contain;
        }

        .nx-checkout-receipt {
          border-top: 1.5px dashed var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 12px;
        }

        .nx-checkout-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1.5px dashed var(--nx-ink);
        }

        /* Mobile responsive */
        @media (max-width: 920px) {
          .nx-root {
            height: auto;
            overflow: auto;
          }
          .nx-nav {
            display: none;
          }
          .nx-main {
            grid-template-columns: 1fr;
          }
          .nx-stage {
            min-height: 620px;
            border-right: 0;
            border-bottom: 1.5px solid var(--nx-line);
            padding: 20px;
          }
          .nx-person-slot[data-mode="detail"] {
            left: 55%;
          }
          .nx-stage-bottom {
            flex-direction: column;
            align-items: flex-start;
          }
          .nx-scrubber {
            align-items: flex-start;
          }
          .nx-lineup-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nx-odometer-strip,
          .nx-serving-title,
          .nx-product-card,
          .nx-ticket,
          .nx-loupe {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* Top Dark Header */}
      <header className="nx-header">
        <button
          type="button"
          className="nx-brand"
          onClick={() => setViewMode("line")}
          aria-label="NEXT home"
        >
          <span>NEXT</span>
          <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.72 }}>®</span>
        </button>

        <nav className="nx-nav" aria-label="Primary navigation">
          <button
            type="button"
            data-active={viewMode === "line" || viewMode === "detail"}
            onClick={() => setViewMode("line")}
          >
            THE LINE
          </button>
          <button
            type="button"
            data-active={viewMode === "lineup"}
            onClick={() => setViewMode("lineup")}
          >
            DROP 01
          </button>
          <button type="button" onClick={() => showToast("Store 001 — Prague · Doors at 10:00")}>
            STORES
          </button>
          <button type="button" onClick={() => showToast("Fall Collection Lookbook — 9 Looks")}>
            JOURNAL
          </button>
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontFamily: "var(--nx-mono)",
              fontSize: 12,
              letterSpacing: "0.08em",
              opacity: 0.78,
            }}
          >
            BAG
          </span>
          <button
            type="button"
            className="nx-ticket"
            onClick={() => bagDialogRef.current?.showModal()}
            aria-label={`Open shopping bag with ${totalBagCount} items`}
            style={{
              background: "var(--nx-yellow)",
              color: "var(--nx-ink)",
              minWidth: 44,
              height: 28,
              padding: "0 12px",
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {totalBagCount}
          </button>
        </div>
      </header>

      {/* Main Split Content */}
      <div className="nx-main">
        {/* Left Interactive Queue / Detail Stage */}
        <section
          className={`nx-stage ${
            viewMode !== "lineup" ? (isDragging ? "dragging" : "draggable") : ""
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          aria-label="Interactive look queue"
        >
          {viewMode === "line" && <div className="nx-tape" aria-hidden="true" />}

          {/* Top Section inside Stage */}
          <div className="nx-stage-top">
            {viewMode === "detail" ? (
              /* Look Detail / Checkout Spec View (matches uploaded reference) */
              <div style={{ maxWidth: 360 }}>
                <button
                  type="button"
                  className="nx-back-link"
                  onClick={() => setViewMode("line")}
                >
                  <span>—</span>
                  <span>BACK TO THE LINE</span>
                </button>

                <p key={`story-${activeLook.number}`} className="nx-story">
                  {activeLook.story}
                </p>

                <div className="nx-receipt-table" aria-label="Look specifications">
                  <div className="nx-receipt-row">
                    <span>IN LINE SINCE</span>
                    <strong>{activeLook.inLineSince}</strong>
                  </div>
                  <div className="nx-receipt-row">
                    <span>POSITION</span>
                    <strong>
                      {activeLook.number} OF 0{NEXT_LOOKS.length}
                    </strong>
                  </div>
                  <div className="nx-receipt-row">
                    <span>PIECES</span>
                    <strong>0{activeLook.items.length}</strong>
                  </div>
                  <div className="nx-receipt-row">
                    <span>LOOK TOTAL</span>
                    <strong>${lookTotal}</strong>
                  </div>
                </div>
              </div>
            ) : (
              /* Line / Line-up Hero Header */
              <div>
                <div className="nx-meta">DROP 01 · STORE 001 · PRAGUE</div>
                <h1 className="nx-title">
                  <span style={{ display: "block" }}>Fall</span>
                  <span style={{ display: "block" }}>Collection</span>
                </h1>
                {viewMode === "line" && (
                  <p className="nx-intro">
                    Nine looks, one line, doors at ten.
                    <br />
                    Everyone waits their turn. Drag the line,
                    <br />
                    the one in front is being served.
                  </p>
                )}
              </div>
            )}

            {/* Line / Line-up Ticket Switch */}
            <div
              role="group"
              aria-label="Queue view mode"
              style={{
                display: "inline-flex",
                background: "var(--nx-white)",
                boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
              }}
            >
              <button
                type="button"
                className="nx-ticket"
                onClick={() => setViewMode("line")}
                style={{
                  height: 42,
                  padding: "0 20px",
                  background: viewMode === "line" ? "var(--nx-yellow)" : "var(--nx-white)",
                  color: "var(--nx-ink)",
                  fontWeight: viewMode === "line" ? 700 : 500,
                  fontSize: 13,
                  borderRight: "1.5px dashed rgba(0,0,0,0.25)",
                }}
              >
                Line
              </button>
              <button
                type="button"
                className="nx-ticket"
                onClick={() => setViewMode("lineup")}
                style={{
                  height: 42,
                  padding: "0 20px",
                  background: viewMode === "lineup" ? "var(--nx-yellow)" : "var(--nx-white)",
                  color: "var(--nx-ink)",
                  fontWeight: viewMode === "lineup" ? 700 : 500,
                  fontSize: 13,
                }}
              >
                Line-up
              </button>
            </div>
          </div>

          {viewMode !== "lineup" ? (
            <>
              {/* Draggable Perspective Queue of 9 People + Live Circular Loupe Cursor */}
              <div className="nx-queue-layer">
                {NEXT_LOOKS.map((look) => {
                  const d = look.index - queuePos;
                  if (d < -1.35 || d > 5.2) return null;

                  const isFront = look.index === activeIndex && Math.abs(d) < 0.35;

                  let tx: number;
                  let ty: number;
                  let scale: number;
                  let blur: number;
                  let opacity: number;
                  let zIndex: number;

                  if (viewMode === "detail") {
                    // Detail mode: active look centered sharply; neighbors softly blurred flanking behind
                    if (Math.abs(d) < 0.5) {
                      tx = -50 + -d * 180; // percentage-compensated via calc below
                      ty = look.poseOffsetY;
                      scale = 1.03 - Math.abs(d) * 0.15;
                      blur = Math.abs(d) * 5;
                      opacity = 1;
                      zIndex = 55;
                    } else {
                      tx = d > 0 ? 190 + (d - 1) * 140 : -240 + (d + 1) * 140;
                      ty = -36 + Math.abs(d) * 12;
                      scale = Math.max(0.55, 0.84 - Math.abs(d) * 0.08);
                      blur = Math.min(12, 6 + Math.abs(d) * 2.5);
                      opacity = Math.abs(d) > 2.2 ? 0 : 0.42;
                      zIndex = 20 - Math.round(Math.abs(d) * 5);
                    }
                  } else if (d >= 0) {
                    tx = -d * 136;
                    ty = -d * 46 + look.poseOffsetY;
                    scale = Math.pow(0.79, d);
                    blur = Math.min(11, Math.pow(d, 1.28) * 3.2);
                    opacity = d > 3.2 ? Math.max(0, 1 - (d - 3.2) * 0.52) : 1;
                    zIndex = Math.round(50 - d * 10);
                  } else {
                    const past = Math.abs(d);
                    tx = past * 260;
                    ty = past * 95 + look.poseOffsetY;
                    scale = 1 + past * 0.22;
                    blur = past * 5;
                    opacity = Math.max(0, 1 - past * 1.25);
                    zIndex = 60;
                  }

                  const isClickable =
                    (viewMode === "line" && d > 0.35 && d < 4.2) ||
                    (viewMode === "detail" && Math.abs(d) >= 0.5 && Math.abs(d) < 2.2);

                  const transformStr =
                    viewMode === "detail"
                      ? `translate3d(calc(-50% + ${
                          Math.abs(d) < 0.5 ? (-d * 200).toFixed(1) : tx.toFixed(1)
                        }px), ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
                      : `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;

                  return (
                    <div
                      key={look.number}
                      ref={isFront ? activeFigureRef : null}
                      className="nx-person-slot"
                      data-mode={viewMode}
                      data-active-figure={isFront}
                      data-clickable={isClickable}
                      onPointerEnter={isFront ? handleFigureEnter : undefined}
                      onPointerMove={isFront ? handleFigureMove : undefined}
                      onPointerLeave={isFront ? handleFigureLeave : undefined}
                      onClick={() => {
                        if (dragState.current.moved) return;
                        if (isClickable) {
                          animateToIndex(look.index);
                        } else if (isFront && viewMode === "line") {
                          setViewMode("detail");
                        }
                      }}
                      style={{
                        zIndex,
                        opacity,
                        filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none",
                        transform: transformStr,
                        transition: isDragging
                          ? "none"
                          : "left 0.38s cubic-bezier(0.2, 0.7, 0.2, 1), bottom 0.38s cubic-bezier(0.2, 0.7, 0.2, 1)",
                      }}
                      title={
                        isFront
                          ? `Hover to inspect Look ${look.number} · Click to shop the look`
                          : `Look ${look.number}: ${look.title}`
                      }
                    >
                      <PersonFigure look={look} />

                      {/* Circular Magnifying Loupe Cursor */}
                      {isFront && loupeState.visible && !isDragging && (
                        <div
                          className="nx-loupe"
                          aria-hidden="true"
                          style={{
                            transform: `translate3d(${(loupeState.x - LOUPE_RADIUS).toFixed(
                              1
                            )}px, ${(loupeState.y - LOUPE_RADIUS).toFixed(1)}px, 0)`,
                          }}
                        >
                          <div
                            className="nx-loupe-inner"
                            style={{
                              width: loupeState.w,
                              height: loupeState.h,
                              transform: `translate3d(${(
                                LOUPE_RADIUS -
                                loupeState.x * LOUPE_ZOOM
                              ).toFixed(1)}px, ${(
                                LOUPE_RADIUS -
                                loupeState.y * LOUPE_ZOOM
                              ).toFixed(1)}px, 0) scale(${LOUPE_ZOOM})`,
                            }}
                          >
                            <PersonFigure look={look} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Left NOW SERVING (with Vertical Rolling Odometer) + Actions */}
              <div className="nx-stage-bottom">
                <div>
                  <span className="nx-serving-badge">NOW SERVING</span>

                  {/* Vertical Rolling Odometer Reel */}
                  <div className="nx-odometer" aria-live="polite">
                    <div
                      className="nx-odometer-strip"
                      style={{
                        transform: `translateY(-${(activeIndex * 100) / NEXT_LOOKS.length}%)`,
                      }}
                    >
                      {NEXT_LOOKS.map((l) => (
                        <div key={l.number} className="nx-odometer-digit">
                          {l.number}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div key={`title-${activeLook.number}`} className="nx-serving-title">
                    {activeLook.title}
                  </div>

                  {viewMode === "detail" ? (
                    /* 3-part Ticket Bar from screenshot: [ ← ] [ Add full look · $286.20 ] [ → ] */
                    <div className="nx-detail-cta-row">
                      <button
                        type="button"
                        className="nx-ticket"
                        aria-label="Previous look"
                        disabled={activeIndex === 0}
                        onClick={() => animateToIndex(activeIndex - 1)}
                        style={{
                          width: 48,
                          height: 48,
                          background: "var(--nx-yellow)",
                          color: "var(--nx-ink)",
                          fontSize: 18,
                          fontWeight: 700,
                        }}
                      >
                        ←
                      </button>

                      <button
                        type="button"
                        className="nx-ticket"
                        onClick={() => addFullLookToBag(activeLook, true)}
                        style={{
                          height: 48,
                          padding: "0 24px",
                          background: "var(--nx-dark)",
                          color: "var(--nx-yellow)",
                          fontFamily: "var(--nx-display)",
                          fontSize: 16,
                          fontWeight: 700,
                          letterSpacing: "-0.01em",
                        }}
                      >
                        Add full look · ${lookBundlePrice.toFixed(2)}
                      </button>

                      <button
                        type="button"
                        className="nx-ticket"
                        aria-label="Next look"
                        disabled={activeIndex === MAX_IDX}
                        onClick={() => animateToIndex(activeIndex + 1)}
                        style={{
                          width: 48,
                          height: 48,
                          background: "var(--nx-yellow)",
                          color: "var(--nx-ink)",
                          fontSize: 18,
                          fontWeight: 700,
                        }}
                      >
                        →
                      </button>
                    </div>
                  ) : (
                    /* Line Mode CTA — opens Look Detail / Checkout View */
                    <button
                      type="button"
                      className="nx-ticket"
                      onClick={() => setViewMode("detail")}
                      style={{
                        background: "var(--nx-yellow)",
                        color: "var(--nx-ink)",
                        height: 54,
                        padding: 0,
                        fontFamily: "var(--nx-display)",
                        fontSize: 17,
                        fontWeight: 700,
                        boxShadow: "0 10px 26px rgba(0,0,0,0.1)",
                      }}
                    >
                      <span
                        style={{
                          padding: "0 16px 0 20px",
                          fontFamily: "var(--nx-mono)",
                          fontSize: 12.5,
                          fontWeight: 600,
                          borderRight: "1.5px dashed rgba(0,0,0,0.3)",
                          height: "100%",
                          display: "inline-flex",
                          alignItems: "center",
                        }}
                      >
                        NO. {activeLook.number}
                      </span>
                      <span
                        style={{
                          padding: "0 22px 0 16px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        Shop the look →
                      </span>
                    </button>
                  )}
                </div>

                {/* Queue Controls & Hover/Drag Hint */}
                {viewMode === "line" && (
                  <div className="nx-scrubber">
                    <div className="nx-drag-hint">
                      <span>↔</span>
                      <span>
                        {isDragging
                          ? "Moving queue..."
                          : "Drag line · Hover model for loupe"}
                      </span>
                    </div>

                    <div className="nx-step-row" role="group" aria-label="Select look in queue">
                      <button
                        type="button"
                        className="nx-step-btn"
                        aria-label="Previous look"
                        onClick={() => animateToIndex(activeIndex - 1)}
                        disabled={activeIndex === 0}
                        style={{ opacity: activeIndex === 0 ? 0.35 : 1 }}
                      >
                        ←
                      </button>
                      {NEXT_LOOKS.map((look) => (
                        <button
                          key={look.number}
                          type="button"
                          className="nx-step-btn"
                          data-active={look.index === activeIndex}
                          onClick={() => animateToIndex(look.index)}
                          aria-label={`Jump to look ${look.number} ${look.title}`}
                        >
                          {look.number}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="nx-step-btn"
                        aria-label="Next look"
                        onClick={() => animateToIndex(activeIndex + 1)}
                        disabled={activeIndex === MAX_IDX}
                        style={{ opacity: activeIndex === MAX_IDX ? 0.35 : 1 }}
                      >
                        →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Line-up Grid View of all 9 looks */
            <div className="nx-lineup-grid">
              {NEXT_LOOKS.map((look) => (
                <button
                  key={look.number}
                  type="button"
                  className="nx-lineup-card"
                  data-active={look.index === activeIndex}
                  onClick={() => {
                    setViewMode("detail");
                    animateToIndex(look.index);
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontFamily: "var(--nx-mono)",
                      fontSize: 11,
                      color: "var(--nx-muted)",
                    }}
                  >
                    <span>NO. {look.number}</span>
                    <span>{look.inLineSince}</span>
                  </div>
                  <div style={{ height: 150, margin: "6px auto", width: 110 }}>
                    <PersonFigure look={look} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{look.title}</div>
                    <div
                      style={{
                        fontFamily: "var(--nx-mono)",
                        fontSize: 11,
                        color: "var(--nx-muted)",
                        marginTop: 2,
                      }}
                    >
                      ${look.items.reduce((s, x) => s + x.price, 0)} full look
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Right Product Rail — updates automatically per active person */}
        <aside className="nx-rail" aria-label={`Outfit items for look ${activeLook.number}`}>
          {activeLook.items.map((item) => {
            const activeSize = selectedSizes[item.id] ?? item.defaultSize;
            return (
              <div key={`${activeLook.number}-${item.id}`} className="nx-product-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontFamily: "var(--nx-mono)",
                    fontSize: 12,
                    color: "var(--nx-muted)",
                    letterSpacing: "0.06em",
                  }}
                >
                  <span>
                    {activeLook.number} · {item.slot}
                  </span>
                  <span>{item.category}</span>
                </div>

                <div style={{ display: "grid", placeItems: "center", height: 96 }}>
                  <GarmentThumb item={item} />
                </div>

                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {item.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className="nx-size-btn"
                      data-active={activeSize === sz}
                      onClick={() => setSelectedSizes((prev) => ({ ...prev, [item.id]: sz }))}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        letterSpacing: "-0.02em",
                        color: "var(--nx-ink)",
                      }}
                    >
                      {item.name}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--nx-mono)",
                        fontSize: 13.5,
                        color: "var(--nx-muted)",
                        marginTop: 3,
                      }}
                    >
                      ${item.price}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="nx-ticket"
                    onClick={() => addItemToBag(activeLook.number, item)}
                    style={{
                      background: "var(--nx-yellow)",
                      color: "var(--nx-ink)",
                      height: 44,
                      minWidth: 88,
                      padding: "0 18px",
                      fontWeight: 700,
                      fontSize: 13,
                      letterSpacing: "0.06em",
                    }}
                  >
                    ADD
                  </button>
                </div>
              </div>
            );
          })}
        </aside>
      </div>

      {/* Feedback Toast */}
      {toast && (
        <div className="nx-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {/* Thermal-Receipt Checkout & Bag Native <dialog> Drawer */}
      <dialog
        ref={bagDialogRef}
        className="nx-bag-dialog"
        aria-labelledby="nx-bag-title"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <div
          style={{
            height: 68,
            flex: "none",
            background: "var(--nx-dark)",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 22px",
          }}
        >
          <h1 id="nx-bag-title" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
            {orderConfirmed ? `TICKET ${orderConfirmed.orderId}` : `YOUR BAG (${totalBagCount})`}
          </h1>
          <button
            type="button"
            onClick={() => bagDialogRef.current?.close()}
            aria-label="Close bag"
            style={{
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.25)",
              color: "#FFFFFF",
              width: 34,
              height: 34,
              cursor: "pointer",
              fontFamily: "var(--nx-mono)",
            }}
          >
            ✕
          </button>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: 20,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {orderConfirmed ? (
            <div
              style={{
                padding: 20,
                background: "var(--nx-bg)",
                border: "1.5px solid var(--nx-line)",
                display: "flex",
                flexDirection: "column",
                gap: 16,
                animation: "nxPopIn 0.25s ease",
              }}
            >
              <span className="nx-serving-badge" style={{ alignSelf: "flex-start" }}>
                ORDER CONFIRMED
              </span>
              <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1 }}>
                {orderConfirmed.orderId}
              </div>
              <p
                style={{
                  margin: 0,
                  fontFamily: "var(--nx-mono)",
                  fontSize: 12,
                  color: "var(--nx-muted)",
                  lineHeight: 1.5,
                }}
              >
                Show this ticket at Store 001 Prague when doors open at 10:00.
              </p>
              <div className="nx-checkout-receipt">
                <div className="nx-checkout-row">
                  <span>PIECES</span>
                  <strong>0{orderConfirmed.itemCount}</strong>
                </div>
                <div className="nx-checkout-row">
                  <span>PICKUP</span>
                  <strong>STORE 001 · PRAGUE</strong>
                </div>
                <div className="nx-checkout-row">
                  <span>PAID TOTAL</span>
                  <strong>${orderConfirmed.total.toFixed(2)}</strong>
                </div>
              </div>
              <button
                type="button"
                className="nx-ticket"
                onClick={() => {
                  setOrderConfirmed(null);
                  bagDialogRef.current?.close();
                }}
                style={{
                  width: "100%",
                  height: 46,
                  background: "var(--nx-dark)",
                  color: "var(--nx-yellow)",
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                BACK TO THE LINE →
              </button>
            </div>
          ) : bag.length === 0 ? (
            <div
              style={{
                padding: "48px 16px",
                textAlign: "center",
                fontFamily: "var(--nx-mono)",
                fontSize: 13,
                color: "var(--nx-muted)",
              }}
            >
              Your bag is empty. Drag the queue, click Shop the look, or ADD any garment.
            </div>
          ) : (
            bag.map((entry) => (
              <div
                key={entry.key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: 12,
                  border: "1.5px solid var(--nx-line)",
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    display: "grid",
                    placeItems: "center",
                    flex: "none",
                  }}
                >
                  <GarmentThumb item={entry.item} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: "var(--nx-mono)",
                      fontSize: 11,
                      color: "var(--nx-muted)",
                    }}
                  >
                    LOOK {entry.lookNumber} · SIZE {entry.size} × {entry.qty}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{entry.item.name}</div>
                  <div style={{ fontFamily: "var(--nx-mono)", fontSize: 13 }}>
                    ${entry.item.price * entry.qty}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFromBag(entry.key)}
                  style={{
                    background: "none",
                    border: 0,
                    color: "var(--nx-muted)",
                    cursor: "pointer",
                    fontFamily: "var(--nx-mono)",
                    fontSize: 12,
                    textDecoration: "underline",
                  }}
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>

        {!orderConfirmed && (
          <div
            style={{
              padding: 20,
              borderTop: "1.5px solid var(--nx-line)",
              background: "var(--nx-bg)",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div className="nx-checkout-receipt">
              <div className="nx-checkout-row">
                <span>ITEMS ({totalBagCount})</span>
                <strong>${bagRawSubtotal.toFixed(2)}</strong>
              </div>
              {lookBundleDiscount > 0 && (
                <div className="nx-checkout-row" style={{ color: "#0D7A3E" }}>
                  <span>FULL LOOK (-10%)</span>
                  <strong>−${lookBundleDiscount.toFixed(2)}</strong>
                </div>
              )}
              <div className="nx-checkout-row">
                <span>TOTAL</span>
                <strong>${bagFinalTotal.toFixed(2)}</strong>
              </div>
            </div>

            <button
              type="button"
              className="nx-ticket"
              disabled={bag.length === 0}
              onClick={handleCompleteCheckout}
              style={{
                width: "100%",
                height: 48,
                background: bag.length === 0 ? "#CCCCCC" : "var(--nx-dark)",
                color: bag.length === 0 ? "#666666" : "var(--nx-yellow)",
                fontFamily: "var(--nx-display)",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              Checkout · ${bagFinalTotal.toFixed(2)} →
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
