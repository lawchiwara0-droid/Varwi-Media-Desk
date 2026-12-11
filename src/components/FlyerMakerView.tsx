import React, { useEffect, useRef, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';
import type { Dictionary } from '../i18n';
import type { FlyerTemplateId, Language } from '../types';

interface Props {
  lang: Language;
  t: Dictionary;
}

type AspectPreset = 'status' | 'square';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export const FlyerMakerView: React.FC<Props> = ({ lang, t }) => {
  const [title, setTitle] = useState(
    lang === 'sn' ? 'Munamato wa05:00 Mangwanani' : '05:00 AM Prayer Watch',
  );
  const [message, setMessage] = useState(
    lang === 'sn'
      ? '“Kumbirai, muchapiwa; tsvagai, muchawana; gogodzai, muchazarurirwa.” — Mateo 7:7\nBatana nesu mangwanani ano mukunyengetera.'
      : '“Ask and it will be given to you; seek and you will find; knock and the door will be opened to you.” — Matthew 7:7\nJoin the global altar in unity.',
  );
  const [dateVenue, setDateVenue] = useState(
    lang === 'sn'
      ? 'Mangwanani Oga Oga · 05:00 - 06:00 CAT · Online & Sanctuary'
      : 'Daily Morning Watch · 05:00 - 06:00 CAT · Online & Sanctuary',
  );
  const [template, setTemplate] = useState<FlyerTemplateId>('royal_navy');
  const [aspect, setAspect] = useState<AspectPreset>('status');
  const [isDownloading, setIsDownloading] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const width = 1080;
  const height = aspect === 'status' ? 1920 : 1080;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    // 1. Background by Template
    if (template === 'royal_navy') {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#0B1A30');
      grad.addColorStop(0.55, '#102542');
      grad.addColorStop(1, '#17345E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle warm golden glow in upper center
      const rad = ctx.createRadialGradient(
        width / 2,
        height * 0.24,
        40,
        width / 2,
        height * 0.24,
        520,
      );
      rad.addColorStop(0, 'rgba(212, 167, 44, 0.22)');
      rad.addColorStop(1, 'rgba(212, 167, 44, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);
    } else if (template === 'dawn_worship') {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#102542');
      grad.addColorStop(0.52, '#243F66');
      grad.addColorStop(0.84, '#B98324');
      grad.addColorStop(1, '#E6BA4A');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.fillStyle = '#FAF8F5';
      ctx.fillRect(0, 0, width, height);
    }

    const isLight = template === 'clean_poster';
    const primaryInk = isLight ? '#102542' : '#FFFFFF';
    const accentInk = isLight ? '#A87D14' : '#E8C052';
    const bodyInk = isLight ? '#2B3D55' : '#E7EDF6';
    const frameStroke = isLight ? 'rgba(16, 37, 66, 0.2)' : 'rgba(212, 167, 44, 0.45)';

    // Outer liturgical border frame
    const pad = 54;
    ctx.strokeStyle = frameStroke;
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

    ctx.strokeStyle = isLight ? 'rgba(212, 167, 44, 0.55)' : 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad + 14, pad + 14, width - (pad + 14) * 2, height - (pad + 14) * 2);

    // Emblem at top center
    const emblemY = aspect === 'status' ? 235 : 145;
    ctx.strokeStyle = accentInk;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(width / 2, emblemY, 44, 0, Math.PI * 2);
    ctx.stroke();

    // Cross inside emblem
    ctx.fillStyle = accentInk;
    ctx.fillRect(width / 2 - 4, emblemY - 26, 8, 52);
    ctx.fillRect(width / 2 - 18, emblemY - 10, 36, 8);

    // Ministry Header Eyebrow
    ctx.textAlign = 'center';
    ctx.fillStyle = accentInk;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      'VARWI VOKUNYENGETERA INTERNATIONAL',
      width / 2,
      emblemY + 96,
    );

    ctx.fillStyle = isLight ? '#4A5D75' : 'rgba(255,255,255,0.75)';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      'PRAISE & WORSHIP MEDIA DEPARTMENT',
      width / 2,
      emblemY + 132,
    );

    // Divider line
    ctx.strokeStyle = accentInk;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 110, emblemY + 166);
    ctx.lineTo(width / 2 + 110, emblemY + 166);
    ctx.stroke();

    // Headline Title
    const contentWidth = width - 200;
    ctx.fillStyle = primaryInk;
    const titleFontSize = aspect === 'status' ? 76 : 62;
    ctx.font = `700 ${titleFontSize}px "Playfair Display", Georgia, serif`;
    const titleLines = wrapLines(ctx, title || 'Ministry Alert', contentWidth);
    let cursorY = emblemY + (aspect === 'status' ? 265 : 230);

    for (const line of titleLines.slice(0, 4)) {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += titleFontSize * 1.18;
    }

    // Message / Scripture Body
    cursorY += aspect === 'status' ? 42 : 24;
    ctx.fillStyle = bodyInk;
    const bodyFontSize = aspect === 'status' ? 38 : 32;
    ctx.font = `400 ${bodyFontSize}px "Plus Jakarta Sans", sans-serif`;
    const msgLines = wrapLines(ctx, message || '', contentWidth - 20);

    for (const line of msgLines.slice(0, aspect === 'status' ? 11 : 6)) {
      if (line === '') {
        cursorY += bodyFontSize * 0.7;
        continue;
      }
      ctx.fillText(line, width / 2, cursorY);
      cursorY += bodyFontSize * 1.45;
    }

    // Bottom Date & Venue Banner Box
    const footerBoxY = height - (aspect === 'status' ? 320 : 210);
    ctx.fillStyle =
      template === 'dawn_worship'
        ? 'rgba(16, 37, 66, 0.88)'
        : isLight
          ? '#102542'
          : 'rgba(255, 255, 255, 0.10)';
    const boxW = width - 190;
    const boxH = 114;
    const boxX = (width - boxW) / 2;
    ctx.beginPath();
    ctx.roundRect(boxX, footerBoxY, boxW, boxH, 20);
    ctx.fill();

    ctx.fillStyle = template === 'dawn_worship' || isLight ? '#F8E39A' : '#FFFFFF';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    const venueLines = wrapLines(ctx, dateVenue || '', boxW - 48);
    if (venueLines.length === 1) {
      ctx.fillText(venueLines[0], width / 2, footerBoxY + 67);
    } else if (venueLines.length >= 2) {
      ctx.fillText(venueLines[0], width / 2, footerBoxY + 48);
      ctx.fillText(venueLines[1], width / 2, footerBoxY + 86);
    }

    // Bottom Signature
    ctx.fillStyle =
      template === 'dawn_worship'
        ? '#102542'
        : isLight
          ? '#475569'
          : 'rgba(255,255,255,0.72)';
    ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      'Varwi Vokunyengetera International · Praise & Worship Media Hub',
      width / 2,
      height - 88,
    );
  }, [title, message, dateVenue, template, aspect, width, height]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsDownloading(true);
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const safeName = (title || 'varwi-flyer')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 40);
      link.download = `${safeName}-${aspect}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      window.setTimeout(() => setIsDownloading(false), 350);
    }
  };

  const applyPreset = (preset: 'watch' | 'pungwe' | 'scripture') => {
    if (preset === 'watch') {
      setTitle(lang === 'sn' ? 'Munamato wa05:00 Mangwanani' : '05:00 AM Prayer Watch');
      setMessage(
        lang === 'sn'
          ? '“Ngatirambe tichinyengetera tisinganeti.”\nBatana nesu mangwanani ano mukurumbidza nekuteterera.'
          : '“Pray without ceasing.” — 1 Thessalonians 5:17\nJoin our global morning altar of prayer and praise.',
      );
      setDateVenue('Daily · 05:00 - 06:00 CAT · Online & Sanctuary');
      setTemplate('dawn_worship');
    } else if (preset === 'pungwe') {
      setTitle(lang === 'sn' ? 'Chiziviso chePungwe yeHusiku' : 'All-Night Pungwe Alert');
      setMessage(
        lang === 'sn'
          ? 'Husiku hwose hwekunyengetera, kurumbidza, nekunamata Mwari takabatana.\nUya nemhuri yose!'
          : 'A sacred night of prophetic worship, intercession, and Word proclamation.\nCome expectant!',
      );
      setDateVenue('Friday · 21:00 - 05:00 CAT · Harare Sanctuary');
      setTemplate('royal_navy');
    } else {
      setTitle(lang === 'sn' ? 'Ndima yeZuva' : 'Daily Scripture');
      setMessage(
        lang === 'sn'
          ? '“Jehovha ndiye simba rangu nenhovo yangu; mwoyo wangu wakavimba naye.” — Mapisarema 28:7'
          : '“The Lord is my strength and my shield; in Him my heart trusts, and I am helped.” — Psalm 28:7',
      );
      setDateVenue('Varwi Vokunyengetera International · Word & Worship');
      setTemplate('clean_poster');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#102542] dark:text-slate-100">
          {t.flyerHeading}
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t.flyerSubheading}
        </p>
      </div>

      {/* Quick 10-Second Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => applyPreset('watch')}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-xs font-semibold text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D4A72C]" />
          <span>{t.quickPresetWatch}</span>
        </button>
        <button
          type="button"
          onClick={() => applyPreset('pungwe')}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-xs font-semibold text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D4A72C]" />
          <span>{t.quickPresetPungwe}</span>
        </button>
        <button
          type="button"
          onClick={() => applyPreset('scripture')}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-xs font-semibold text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D4A72C]" />
          <span>{t.quickPresetScripture}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-6 rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-5">
          <div>
            <label
              htmlFor="flyer-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              {t.flyerTitleLabel}
            </label>
            <input
              id="flyer-title"
              type="text"
              maxLength={90}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.flyerTitlePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
            />
          </div>

          <div>
            <label
              htmlFor="flyer-message"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              {t.flyerMessageLabel}
            </label>
            <textarea
              id="flyer-message"
              rows={4}
              maxLength={320}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.flyerMessagePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
            />
          </div>

          <div>
            <label
              htmlFor="flyer-venue"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              {t.flyerDateVenueLabel}
            </label>
            <input
              id="flyer-venue"
              type="text"
              maxLength={100}
              value={dateVenue}
              onChange={(e) => setDateVenue(e.target.value)}
              placeholder={t.flyerDateVenuePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
            />
          </div>

          {/* Template Picker */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {t.flyerTemplateLabel}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: 'royal_navy', label: t.templateRoyalNavy },
                  { id: 'dawn_worship', label: t.templateDawnWorship },
                  { id: 'clean_poster', label: t.templateCleanPoster },
                ] as const
              ).map((item) => {
                const active = template === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTemplate(item.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542]'
                        : 'border border-[#E6E1D8] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aspect Format Picker */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {t.flyerAspectLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAspect('status')}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  aspect === 'status'
                    ? 'bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542]'
                    : 'border border-[#E6E1D8] dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.aspectStatus}
              </button>
              <button
                type="button"
                onClick={() => setAspect('square')}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  aspect === 'square'
                    ? 'bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542]'
                    : 'border border-[#E6E1D8] dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.aspectSquare}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#D4A72C] text-[#102542] text-sm font-bold hover:bg-[#e0b43b] transition-colors disabled:opacity-70"
          >
            <Download className="w-4 h-4" />
            <span>{isDownloading ? t.downloadingPng : t.downloadPng}</span>
          </button>
        </div>

        {/* Live Canvas Preview Column */}
        <div className="lg:col-span-6 flex flex-col items-center rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6">
          <div className="w-full flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
            <span>Live Canvas Preview</span>
            <span className="font-mono-tabular">
              {width} × {height} px
            </span>
          </div>
          <canvas
            ref={canvasRef}
            className={`w-full rounded-xl border border-[#E6E1D8] dark:border-slate-700 ${
              aspect === 'status' ? 'max-w-[320px] aspect-[9/16]' : 'max-w-[420px] aspect-square'
            }`}
          />
        </div>
      </div>
    </div>
  );
};
