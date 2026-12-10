import { useRef, type WheelEvent } from "react";

const WHEEL_THRESHOLD_PX = 48;
const WHEEL_GESTURE_IDLE_MS = 120;
const WHEEL_RESTART_MIN_PX = 16;
const WHEEL_MOMENTUM_RATIO = 3;
const PIXELS_PER_WHEEL_LINE = 16;

export function useCardWheel(onStep: (direction: -1 | 1) => void) {
  const gesture = useRef({
    lastEventAt: -Infinity,
    distance: 0,
    stepped: false,
    horizontal: false,
    peak: 0,
    trough: 0,
  });

  return (event: WheelEvent<HTMLElement>) => {
    if (event.ctrlKey) return;

    const mode = event.deltaMode;
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const delta = horizontal ? event.deltaX : event.deltaY;
    if (delta === 0) return;

    let pixels = delta;
    if (mode === 1) {
      pixels *= PIXELS_PER_WHEEL_LINE;
    } else if (mode === 2) {
      pixels *= horizontal ? event.currentTarget.clientWidth : event.currentTarget.clientHeight;
    }

    const current = gesture.current;
    const gap = event.timeStamp - current.lastEventAt;
    current.lastEventAt = event.timeStamp;
    const magnitude = Math.abs(pixels);
    if (gap >= WHEEL_GESTURE_IDLE_MS) {
      current.distance = 0;
      current.stepped = false;
    } else if (current.stepped) {
      // A new swipe can start while the previous swipe is still coasting.
      const momentumLimit = current.trough * WHEEL_MOMENTUM_RATIO;
      const freshSwipe =
        momentumLimit <= current.peak && magnitude >= Math.max(WHEEL_RESTART_MIN_PX, momentumLimit);
      const reversed =
        horizontal === current.horizontal &&
        magnitude >= WHEEL_THRESHOLD_PX &&
        Math.sign(pixels) !== Math.sign(current.distance);
      if (!freshSwipe && !reversed) {
        if (magnitude > current.peak) {
          current.peak = magnitude;
          current.trough = magnitude;
        } else {
          current.trough = Math.min(current.trough, magnitude);
        }
        return;
      }
      current.distance = 0;
      current.stepped = false;
    }

    current.distance += pixels;
    if (Math.abs(current.distance) < WHEEL_THRESHOLD_PX) return;

    current.stepped = true;
    current.horizontal = horizontal;
    current.peak = magnitude;
    current.trough = magnitude;
    onStep(current.distance > 0 ? 1 : -1);
  };
}
