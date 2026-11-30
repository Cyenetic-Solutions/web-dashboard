"use client";

import { useEffect } from "react";

const interactive =
  "a, button, input, select, textarea, label, summary, [role='button'], .svc-head, .sect-row, .step, .rep, .mod-cell, [tabindex]:not([tabindex='-1'])";

/** Minimalist themed vector arrow cursor replacing the legacy circle. */
export default function CustomCursor() {
  useEffect(() => {
    const preference = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const root = document.documentElement;

    const cursor = document.createElement("div");
    cursor.className = "cye-cursor";
    cursor.setAttribute("aria-hidden", "true");

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "cye-cursor-arrow");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "22");
    svg.setAttribute("height", "22");
    svg.setAttribute("fill", "none");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("class", "cye-cursor-arrow-path");
    path.setAttribute("d", "M0 0L7 21L10.5 13.5L18 10L0 0Z");
    svg.appendChild(path);

    cursor.appendChild(svg);
    document.body.appendChild(cursor);

    let x = -100;
    let y = -100;
    let visible = false;

    function hide() {
      visible = false;
      root.classList.remove("cye-cursor-enabled");
      cursor.classList.remove("is-visible", "is-active", "is-down");
    }

    function hover(target: EventTarget | null) {
      cursor.classList.toggle(
        "is-active",
        target instanceof Element && Boolean(target.closest(interactive)),
      );
    }

    function move(event: PointerEvent) {
      if (!preference.matches || event.pointerType !== "mouse") {
        hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      cursor.style.transform = `translate3d(${x}px,${y}px,0)`;

      if (!visible) {
        visible = true;
        root.classList.add("cye-cursor-enabled");
        cursor.classList.add("is-visible");
      }
      hover(event.target);
    }

    function press(event: PointerEvent) {
      if (event.pointerType !== "mouse") {
        hide();
        return;
      }
      if (visible) cursor.classList.add("is-down");
    }

    function release() {
      cursor.classList.remove("is-down");
    }

    function leave(event: PointerEvent) {
      if (event.relatedTarget === null) hide();
    }

    function visibility() {
      if (document.hidden) hide();
    }

    function preferenceChange() {
      hide();
    }

    function syncLayer() {
      const dialogs = Array.from(document.querySelectorAll("dialog[open]"));
      const modal = dialogs.reverse().find((dialog) => dialog.matches(":modal"));
      const parent = modal ?? document.body;
      if (cursor.parentElement !== parent) parent.appendChild(cursor);
      if (visible) hover(document.elementFromPoint(x, y));
    }

    const observer = new MutationObserver(syncLayer);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["open"],
    });
    syncLayer();

    document.addEventListener("pointermove", move);
    document.addEventListener("pointerdown", press);
    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", hide);
    document.addEventListener("pointerout", leave);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", hide);
    preference.addEventListener("change", preferenceChange);

    return () => {
      observer.disconnect();
      hide();
      cursor.remove();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("pointerup", release);
      document.removeEventListener("pointercancel", hide);
      document.removeEventListener("pointerout", leave);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", hide);
      preference.removeEventListener("change", preferenceChange);
    };
  }, []);

  return null;
}
