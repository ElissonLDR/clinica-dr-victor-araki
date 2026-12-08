import { Image, Play } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`clinic-logo ${dark ? "clinic-logo-dark" : ""}`} aria-label="Dr. Victor Araki">
      <span className="logo-dr">DR</span>
      <span className="logo-victor">VICTOR</span>
      <span className="logo-araki">ARAKI</span>
    </div>
  );
}

// Os assets antigos do CDN do Lovable (/__l5e/...) não respondem no localhost.
// Em desenvolvimento, troca pela cópia local em public/dev-photos/ (fora do git).
function devFallback(url: string) {
  const name = url
    .split("/")
    .pop()
    ?.replace(/\.\w+$/, "");
  return name ? `/dev-photos/${name}.jpg` : "";
}

export function Photo({
  url,
  label,
  className = "",
  priority = false,
  width = 720,
  height = 900,
}: {
  url: string;
  label: string;
  className?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}) {
  const [src, setSrc] = useState(url);
  const ref = useRef<HTMLImageElement>(null);
  const fallback = () => {
    if (import.meta.env.DEV && url.includes("/__l5e/") && src === url) setSrc(devFallback(url));
  };
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) fallback();
  });
  if (!url)
    return (
      <div className={`photo-placeholder ${className}`} role="img" aria-label={label}>
        <div className="photo-placeholder-inner">
          <Image size={24} strokeWidth={1.25} />
          <span>[{label}]</span>
        </div>
      </div>
    );
  return (
    <img
      ref={ref}
      className={`clinic-photo ${className}`}
      src={src}
      width={width}
      height={height}
      alt={label}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onError={fallback}
    />
  );
}

/**
 * Linhas de movimento do hero: feixes curvos e paralelos, como contornos de um corpo
 * em movimento, cruzados por geometria fina (círculos, losango e eixo) em dourado.
 * Desenham uma vez no carregamento.
 */
export function FlowLines() {
  const id = useId().replace(/:/g, "");
  const flow = Array.from({ length: 9 }, (_, i) => {
    const o = i * 26;
    // Feixe baixo: passa na altura do peito/terno, nunca sobre o rosto da foto.
    return `M -120 ${700 + o} C 260 ${560 + o * 0.6}, 560 ${980 - o * 0.4}, 900 ${800 - o * 0.2} S 1360 ${660 + o * 0.5}, 1600 ${600 + o * 0.8}`;
  });
  return (
    <svg
      className="flow-lines"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-gold`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#B89F6B" stopOpacity="0" />
          <stop offset=".35" stopColor="#D9C08A" stopOpacity=".85" />
          <stop offset=".7" stopColor="#B89F6B" stopOpacity=".55" />
          <stop offset="1" stopColor="#B89F6B" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="flow-geo">
        <circle cx="1010" cy="430" r="330" pathLength={1} className="draw draw-slow" />
        <circle cx="1010" cy="430" r="250" pathLength={1} className="draw draw-slow draw-d2" />
        <path d="M1010 40 L1400 430 L1010 820 L620 430 Z" pathLength={1} className="draw draw-d3" />
        <circle cx="1340" cy="430" r="4" className="flow-dot" />
        <circle cx="680" cy="430" r="4" className="flow-dot" />
      </g>
      <g stroke={`url(#${id}-gold)`} className="flow-strands">
        {flow.map((d, i) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            strokeWidth={i === 4 ? 1.6 : 0.8}
            className="draw"
            style={{ animationDelay: `${200 + i * 70}ms` }}
          />
        ))}
      </g>
    </svg>
  );
}

/** Uma linha ondulada que se desenha quando entra na tela: costura as seções. */
export function FlowDivider({ tone = "gold" }: { tone?: "gold" | "ink" }) {
  return (
    <svg
      className={`flow-divider flow-divider-${tone}`}
      viewBox="0 0 1200 60"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      data-reveal
    >
      <path
        d="M0 30 C 150 0, 300 60, 450 30 S 750 0, 900 30 S 1100 55, 1200 22"
        pathLength={1}
        className="draw-on-view"
      />
      <circle cx="600" cy="30" r="3.5" />
    </svg>
  );
}

export type ArtKind = "abdominoplastia" | "lipo" | "mama";

/**
 * Vídeo em formato reels. Com MP4 próprio (url), mostra o play e toca na página;
 * sem ele, fica só a foto de capa (umbigo real), sem botão.
 */
export function NaturalVideo({ url, poster }: { url: string; poster: string }) {
  const [playing, setPlaying] = useState(false);
  const video = /^https:\/\//.test(url);
  if (playing && video)
    return <video className="reel" src={url} poster={poster} controls autoPlay playsInline />;
  return (
    <figure className="reel">
      <img
        className="reel-photo"
        src={poster}
        alt="Abdome feminino de aspecto natural, com top cropped e legging pretos"
        width={800}
        height={1000}
        loading="lazy"
        decoding="async"
      />
      {video && (
        <button
          type="button"
          className="reel-play"
          aria-label="Assistir ao vídeo sobre o umbigo natural"
          onClick={() => setPlaying(true)}
        >
          <Play strokeWidth={1.25} />
        </button>
      )}
      <figcaption>
        <strong>Proporcional ao seu corpo</strong>
        <span>Abdome, cintura e umbigo em harmonia</span>
      </figcaption>
    </figure>
  );
}

/**
 * Revela os elementos com [data-reveal] quando entram na tela.
 * Sem JavaScript, tudo aparece normalmente: a classe que esconde só entra aqui.
 */
export function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("reveal-on");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      root.classList.remove("reveal-on");
    };
  }, []);
}
