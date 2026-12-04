import { Image, Play } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function Logo({ dark = false }: { dark?: boolean }) {
  return <div className={`clinic-logo ${dark ? 'clinic-logo-dark' : ''}`} aria-label="Dr. Victor Araki"><span className="logo-dr">DR</span><span className="logo-victor">VICTOR</span><span className="logo-araki">ARAKI</span></div>;
}
export function Photo({ url, label, className = '', priority = false }: { url: string; label: string; className?: string; priority?: boolean }) {
  return url ? <img className={`clinic-photo ${className}`} src={url} width={720} height={900} alt={label} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} /> : <div className={`photo-placeholder ${className}`} role="img" aria-label={label}><div className="photo-placeholder-inner"><Image size={28} strokeWidth={1} /><span>[{label}]</span></div></div>;
}
export function Anatomy({ kind }: { kind: 'abdomen' | 'waist' | 'bust' }) {
  return <svg className="anatomy" viewBox="0 0 140 140" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'abdomen' && <><path d="M43 14c7 19 5 31 0 46-5 17-9 40-5 65M97 14c-7 19-5 31 0 46 5 17 9 40 5 65M47 103c14 8 32 8 46 0M70 44v19M68 73c0 5 4 5 4 0M48 119l22 11 22-11"/><path d="M55 36c-3 10-5 20-5 30M85 36c3 10 5 20 5 30" strokeDasharray="2 5"/></>}
    {kind === 'waist' && <><path d="M38 15c11 10 17 22 14 38-2 13-16 28-17 42-1 11 4 23 8 31M102 15c-11 10-17 22-14 38 2 13 16 28 17 42 1 11-4 23-8 31M70 43v24M68 78c0 4 4 4 4 0M43 103c16 8 38 8 54 0"/><path d="M44 56c-4 8-8 15-9 24M96 56c4 8 8 15 9 24" strokeDasharray="2 5"/></>}
    {kind === 'bust' && <><path d="M50 13c-2 11-8 17-21 21l-12 5M90 13c2 11 8 17 21 21l12 5M50 28l20 11 20-11M27 48c-2 26 5 45 8 70M113 48c2 26-5 45-8 70M70 52v37M33 70c4 21 24 27 31 7M107 70c-4 21-24 27-31 7M36 113c21 8 47 8 68 0"/><path d="M39 52c7-5 15-4 22 1M79 53c7-5 15-6 22-1" strokeDasharray="2 5"/></>}
  </svg>;
}
export function NaturalVideo({ url }: { url: string }) {
  const [playing, setPlaying] = useState(false);
  const valid = /^https:\/\//.test(url);
  if (playing && valid) return <video className="natural-video" src={url} controls autoPlay playsInline />;
  return <div className="video-placeholder"><Button variant="play" size="icon" aria-label="Reproduzir vídeo sobre umbigo natural" disabled={!valid} onClick={() => setPlaying(true)}><Play strokeWidth={1.5} /></Button><div><span className="eyebrow">CUIDADO EM CADA DETALHE</span><p>[Vídeo: como é feito um umbigo natural]</p></div></div>;
}
