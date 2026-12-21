import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ChevronsLeftRight } from "lucide-react";

export type ResultCase = {
  id: string;
  label: string;
  before: string;
  after: string;
  alt: string;
  /** texto educativo do procedimento (indicação, fatores e riscos) */
  text: string;
};

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/**
 * Comparador interativo de antes e depois: arrastar (mouse, toque), setas do teclado
 * ou a barra deslizante acessível. Na primeira vez que entra na tela, faz uma
 * varredura sozinha para mostrar que é interativo.
 */
export function ResultsCompare({ cases }: { cases: ResultCase[] }) {
  const [idx, setIdx] = useState(0);
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const played = useRef(false);
  const raf = useRef(0);
  const c = cases[idx] ?? cases[0]!;

  const moveTo = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(clamp(((clientX - r.left) / r.width) * 100));
  };

  // Varredura de demonstração ao entrar na tela (não roda com movimento reduzido).
  useEffect(() => {
    const el = stageRef.current;
    if (!el || played.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || played.current) return;
        played.current = true;
        io.disconnect();
        const t0 = performance.now();
        const dur = 2600;
        const tick = (now: number) => {
          if (touched.current) return;
          const t = Math.min(1, (now - t0) / dur);
          // 50 → 14 → 86 → 50
          const v = 50 + Math.sin(t * Math.PI * 2) * -36;
          setPos(clamp(v));
          if (t < 1) raf.current = requestAnimationFrame(tick);
          else setPos(50);
        };
        raf.current = requestAnimationFrame(tick);
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const interact = () => {
    touched.current = true;
    cancelAnimationFrame(raf.current);
  };

  const pick = (i: number) => {
    interact();
    setIdx(i);
    setPos(50);
  };

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    if (!["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(k)) return;
    e.preventDefault();
    const next =
      (idx + (k === "ArrowDown" || k === "ArrowRight" ? 1 : -1) + cases.length) % cases.length;
    pick(next);
    document.getElementById(`res-tab-${cases[next]!.id}`)?.focus();
  };

  return (
    <div className="results">
      <div
        className="results-tabs"
        role="tablist"
        aria-label="Resultados por procedimento"
        onKeyDown={onTabKey}
      >
        {cases.map((x, i) => (
          <button
            key={x.id}
            id={`res-tab-${x.id}`}
            type="button"
            role="tab"
            aria-selected={i === idx}
            aria-controls="res-stage"
            tabIndex={i === idx ? 0 : -1}
            className="results-tab"
            onClick={() => pick(i)}
          >
            <span className="results-tab-num">{String(i + 1).padStart(2, "0")}</span>
            <span>{x.label}</span>
          </button>
        ))}
      </div>

      <div
        className="results-frame"
        id="res-stage"
        role="tabpanel"
        aria-labelledby={`res-tab-${c.id}`}
      >
        <span className="results-corner results-corner-a" aria-hidden="true" />
        <span className="results-corner results-corner-b" aria-hidden="true" />
        <div
          ref={stageRef}
          className={`results-stage ${dragging ? "is-dragging" : ""}`}
          style={{ "--pos": `${pos}%` } as CSSProperties}
          onPointerDown={(e) => {
            interact();
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
            moveTo(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            if (e.buttons === 0) return setDragging(false);
            moveTo(e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
        >
          <img
            key={`${c.id}-after`}
            className="results-img"
            src={c.after}
            alt={`${c.alt}: depois`}
            width={1000}
            height={1000}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          <img
            key={`${c.id}-before`}
            className="results-img results-img-before"
            src={c.before}
            alt={`${c.alt}: antes`}
            width={1000}
            height={1000}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          <span className="results-tag results-tag-before" aria-hidden="true">
            Antes
          </span>
          <span className="results-tag results-tag-after" aria-hidden="true">
            Depois
          </span>
          <span className="results-line" aria-hidden="true">
            <span className="results-knob">
              <ChevronsLeftRight strokeWidth={1.25} size={22} />
            </span>
          </span>
        </div>
        <input
          className="results-range"
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(pos)}
          aria-label={`Comparar antes e depois: ${c.label}`}
          onChange={(e) => {
            interact();
            setPos(Number(e.target.value));
          }}
        />
        <p className="results-hint" aria-hidden="true">
          <span className="results-hint-dot" /> Arraste para comparar
        </p>
      </div>

      <div className="results-notes">
        {cases.map((x, i) => (
          <p
            key={x.id}
            className={`results-note ${i === idx ? "is-active" : ""}`}
            aria-hidden={i !== idx}
          >
            {x.text}
          </p>
        ))}
      </div>
    </div>
  );
}
