import { useSyncExternalStore } from "react";

/**
 * Screen-space box around the 3D robot, written by the Three.js render loop
 * (Character/Scene.tsx) and read by the detection overlay in its own frame
 * loop. A plain mutable object on purpose: going through React state 60 times
 * a second would re-render for nothing.
 */
export const robotBox = { x: 0, y: 0, w: 0, h: 0, visible: false };

/**
 * Screen position of the robot's right index fingertip (the pointing hand in
 * the footer peek). Same writer and the same reasoning as robotBox. Read by the
 * contact-section plotter, which draws its beam from here.
 */
export const robotHand = { x: 0, y: 0, visible: false };

/**
 * Set while the contact plotter is writing. The footer peek reads it to hold
 * the arm fully extended instead of jabbing, so the beam has a steady source.
 */
export const plotter = { active: false };

/* ---- Visitor-tracking preference -------------------------------------- */

const TRACKING_KEY = "portfolio:tracking";
const listeners = new Set<() => void>();

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function readStored(): boolean {
  try {
    const value = window.localStorage.getItem(TRACKING_KEY);
    if (value === "off") return false;
    if (value === "on") return true;
  } catch {
    /* storage blocked: fall through to the default */
  }
  return !prefersReducedMotion();
}

let trackingOn = typeof window === "undefined" ? false : readStored();

export function setTracking(on: boolean) {
  trackingOn = on;
  try {
    window.localStorage.setItem(TRACKING_KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener());
}

export function useTracking() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => trackingOn,
    () => false,
  );
}
