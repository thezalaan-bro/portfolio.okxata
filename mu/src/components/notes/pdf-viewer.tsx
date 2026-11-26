"use client";
import { useRef, useState } from "react";
import { Maximize2, Minimize2, Download, ExternalLink, AlertTriangle, Loader2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui";

/**
 * Browser-native PDF viewer (via the PDF plugin in an iframe) with full-screen, download and
 * open-in-new-tab controls. Native viewers provide zoom, page navigation, search and print.
 * The file is served through /api/files which validates access server-side.
 */
export function PdfViewer({ src, title, downloadHref }: { src: string; title: string; downloadHref: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const toggleFull = async () => {
    if (!wrap.current) return;
    if (!document.fullscreenElement) { await wrap.current.requestFullscreen().catch(() => null); setFull(true); }
    else { await document.exitFullscreen(); setFull(false); }
  };
  return (
    <div ref={wrap} className="card overflow-hidden bg-slate-900">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-800 text-slate-100 text-xs">
        <span className="truncate font-medium">{title}</span>
        <div className="flex items-center gap-1">
          <ButtonLink href={downloadHref} variant="ghost" size="sm" className="text-slate-100 hover:bg-white/10" aria-label="Download"><Download className="h-4 w-4" /><span className="hidden sm:inline">Download</span></ButtonLink>
          <a href={src} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1 rounded-lg px-2 hover:bg-white/10" aria-label="Open in new tab"><ExternalLink className="h-4 w-4" /></a>
          <Button variant="ghost" size="sm" className="text-slate-100 hover:bg-white/10" onClick={toggleFull} aria-label="Toggle full screen">{full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</Button>
        </div>
      </div>
      <div className="relative h-[70vh] min-h-[420px]">
        {!loaded && !error && <div className="absolute inset-0 flex items-center justify-center text-slate-300"><Loader2 className="h-6 w-6 animate-spin" /></div>}
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 gap-2 p-6 text-center"><AlertTriangle className="h-6 w-6 text-amber-400" /><p className="text-sm">The PDF could not be displayed inline. You can still download it.</p></div>
        ) : (
          <iframe title={`PDF: ${title}`} src={`${src}#toolbar=1&navpanes=0`} className="h-full w-full" onLoad={() => setLoaded(true)} onError={() => setError(true)} />
        )}
      </div>
    </div>
  );
}
