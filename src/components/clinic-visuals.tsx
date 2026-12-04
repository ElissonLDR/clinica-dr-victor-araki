import { Image, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`clinic-logo ${dark ? "clinic-logo-dark" : ""}`} aria-label="Dr. Victor Araki">
      <span className="logo-dr">DR</span>
      <span className="logo-victor">VICTOR</span>
      <span className="logo-araki">ARAKI</span>
    </div>
  );
}

// No localhost os arquivos do CDN do Lovable (/__l5e/...) não respondem.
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
}: {
  url: string;
  label: string;
  className?: string;
  priority?: boolean;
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
      width={720}
      height={900}
      alt={label}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      onError={fallback}
    />
  );
}

// A linha pontilhada imita a marcação que o cirurgião faz na pele antes da cirurgia:
// é o "planejamento" do lema. Desenha uma vez, no carregamento do hero.
export function PlanLine() {
  const d = "M4 10 C 120 10, 150 34, 260 34 S 400 10, 516 10";
  return (
    <svg
      className="plan-line"
      viewBox="0 0 520 44"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <defs>
        <mask id="plan-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="520" height="44">
          <path d={d} pathLength={1} stroke="#fff" strokeWidth="10" className="plan-line-reveal" />
          <path d="M4 3v14M516 3v14" stroke="#fff" strokeWidth="6" className="plan-line-ticks" />
        </mask>
      </defs>
      <g mask="url(#plan-mask)">
        <path
          d={d}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="0.1 7"
        />
        <path d="M4 3v14M516 3v14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function NaturalVideo({ url }: { url: string }) {
  const [playing, setPlaying] = useState(false);
  const valid = /^https:\/\//.test(url);
  if (playing && valid) return <video className="reel" src={url} controls autoPlay playsInline />;
  return (
    <figure className="reel">
      <button
        type="button"
        className="reel-play"
        aria-label="Assistir ao vídeo sobre o umbigo natural"
        disabled={!valid}
        onClick={() => setPlaying(true)}
      >
        <Play strokeWidth={1.25} />
      </button>
      <figcaption>
        <strong>Como é feito um umbigo natural</strong>
        <span>{valid ? "Vídeo do Dr. Victor" : "[Vídeo do Instagram, aguardando o arquivo]"}</span>
      </figcaption>
    </figure>
  );
}
