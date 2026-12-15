"use client";

import { useId, useRef } from "react";

const WORD = "IZIPCORE";
// viewBox units: the word is stretched to exactly W wide; H is short of the glyph's full
// height on purpose, so the letters bleed off the bottom of the page.
const W = 1000;
const H = 210;
const BASELINE = 236;
const SIZE = 250;

/**
 * The footer's IZIPCORE wordmark as thin outlines. Near the mouse, the outline lights up in the
 * brand gradient and a soft fill bleeds in; the rest of the word stays a quiet outline. The light
 * is a masked copy of the word whose mask circle follows the pointer (set directly on the element,
 * no React re-render). Touch screens and keyboard users simply see the resting outline.
 */
export function FooterWord() {
  const id = useId().replace(/:/g, "");
  const svg = useRef<SVGSVGElement>(null);
  const spot = useRef<SVGCircleElement>(null);

  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType !== "mouse" || !svg.current || !spot.current) return;
    const m = svg.current.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    spot.current.setAttribute("cx", p.x.toFixed(1));
    spot.current.setAttribute("cy", p.y.toFixed(1));
  };

  const text = (className: string) => (
    <text className={className} x="0" y={BASELINE} fontSize={SIZE} textLength={W} lengthAdjust="spacingAndGlyphs">
      {WORD}
    </text>
  );

  return (
    <svg ref={svg} className="footer-word" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" onPointerMove={move}>
      <defs>
        <linearGradient id={`${id}-ink`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#14B8A6" />
          <stop offset="0.45" stopColor="#3B7BFF" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id={`${id}-fade`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f0f3ff" stopOpacity="0.05" />
          <stop offset="1" stopColor="#f0f3ff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-spot`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <circle ref={spot} cx={W / 2} cy={H / 2} r="230" fill={`url(#${id}-spot)`} />
        </mask>
      </defs>
      <g className="fw-rest" fill={`url(#${id}-fade)`}>{text("fw-text")}</g>
      <g className="fw-lit" mask={`url(#${id}-mask)`} fill={`url(#${id}-ink)`} stroke={`url(#${id}-ink)`}>
        {text("fw-text")}
      </g>
    </svg>
  );
}
