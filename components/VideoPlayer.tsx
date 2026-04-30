'use client'
import { useState, useRef } from 'react'
import { Maximize2, Settings, Subtitles, Download, ChevronDown, Check, X } from 'lucide-react'
import { SUBTITLE_LANGUAGES, VIDEO_QUALITIES } from '@/lib/utils'

interface Props {
  trailerKey: string | null
  title: string
}

export default function VideoPlayer({ trailerKey, title }: Props) {
  const [quality, setQuality] = useState('1080p Full HD')
  const [subtitle, setSubtitle] = useState('English')
  const [showQuality, setShowQuality] = useState(false)
  const [showSubtitle, setShowSubtitle] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const handleDownload = () => {
    setDownloaded(true)
    const link = document.createElement('a')
    link.href = 'https://www.w3schools.com/html/mov_bbb.mp4'
    link.download = `${title}.mp4`
    link.click()
    setTimeout(() => setDownloaded(false), 3000)
  }

  if (!trailerKey) {
    return (
      <div className="w-full aspect-video bg-surface rounded-2xl flex items-center justify-center">
        <p className="text-zinc-500">No video available</p>
      </div>
    )
  }

  return (
    <div className="w-full rounded-2xl overflow-hidden bg-black shadow-2xl shadow-black/50">
      <div className="relative aspect-video">
        <iframe
          ref={iframeRef}
          src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=0&rel=0&modestbranding=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="w-full h-full"
        />
      </div>

      <div className="bg-card px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="text-sm font-medium text-white truncate">{title} — Official Trailer</div>

        <div className="flex items-center gap-2">
          {/* Quality Selector */}
          <div className="relative">
            <button
              onClick={() => { setShowQuality(!showQuality); setShowSubtitle(false) }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface hover:bg-border rounded-lg text-xs text-zinc-300 transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              {quality}
              <ChevronDown className="w-3 h-3" />
            </button>
            {showQuality && (
              <div className="absolute bottom-full right-0 mb-2 bg-card border border-border rounded-xl shadow-2xl overflow-hidden z-50 w-40">
                <div className="px-3 py-2 text-xs text-zinc-500 border-b border-border">Quality</div>
                {VIDEO_QUALITIES.map(q => (
                  <button
                    key={q}
                    onClick={() => { setQuality(q); setShowQuality(false) }}
                    className={`flex items-center justify-between w-full px-3 py-2 text-sm hover:bg-surface transition-colors ${q === quality ? 'text-accent' : 'text-zinc-300'}`}
                  >
                    {q}
                    {q === quality && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Subtitle Selector */}
          <div className="relative">
            <button
              onClick={() => { setShowSubtitle(!showSubtitle); setShowQuality(false) }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface hover:bg-border rounded-lg text-xs text-zinc-300 transition-colors"
            >
              <Subtitles className="w-3.5 h-3.5" />
              {subtitle}
              <ChevronDown className="w-3 h-3" />
            </button>
            {showSubtitle && (
              <div className="absolute bottom-full right-0 mb-2 bg-card border border-border rounded-xl shadow-2xl overflow-hidden z-50 w-44 max-h-64 overflow-y-auto">
                <div className="px-3 py-2 text-xs text-zinc-500 border-b border-border sticky top-0 bg-card">Subtitles</div>
                <button
                  onClick={() => { setSubtitle('Off'); setShowSubtitle(false) }}
                  className={`flex items-center justify-between w-full px-3 py-2 text-sm hover:bg-surface transition-colors ${subtitle === 'Off' ? 'text-accent' : 'text-zinc-300'}`}
                >
                  Off {subtitle === 'Off' && <Check className="w-3.5 h-3.5" />}
                </button>
                {SUBTITLE_LANGUAGES.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => { setSubtitle(lang.label); setShowSubtitle(false) }}
                    className={`flex items-center justify-between w-full px-3 py-2 text-sm hover:bg-surface transition-colors ${subtitle === lang.label ? 'text-accent' : 'text-zinc-300'}`}
                  >
                    {lang.label}
                    {subtitle === lang.label && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Download */}
          <button
            onClick={handleDownload}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              downloaded ? 'bg-green-600/20 text-green-400' : 'bg-accent/20 hover:bg-accent/30 text-accent'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            {downloaded ? 'Downloading…' : 'Download'}
          </button>
        </div>
      </div>
    </div>
  )
}
