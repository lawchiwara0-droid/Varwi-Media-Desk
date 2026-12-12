import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, Image as ImageIcon, Save, Sparkles, Upload } from 'lucide-react';
import { DEFAULT_FLYER_PRESETS } from '../data/seedData';
import type { Dictionary } from '../i18n';
import {
  CONGREGATION_PRESETS,
  inferRegionalHub,
  type FlyerPreset,
  type FlyerTemplateId,
  type GalleryPhoto,
  type Language,
  type MinistryEvent,
} from '../types';
import { compressImageFile } from '../utils/imageUpload';
import { isSameOriginOrInlineUrl, normalizeAssetUrl } from '../utils/assetUrl';

export interface FlyerNoticePrefill {
  nonce: number;
  title: string;
  hub: string;
  congregation: string;
  message: string;
  dateVenue: string;
}

interface Props {
  lang: Language;
  t: Dictionary;
  gallery: GalleryPhoto[];
  hubs: string[];
  logoUrl: string;
  initialPhotoUrl?: string | null;
  initialEvent?: MinistryEvent | null;
  initialNotice?: FlyerNoticePrefill | null;
}

type AspectPreset = 'status' | 'square';

const FLYER_PRESETS_KEY = 'varwi_v1_flyer_presets';

function loadFlyerPresets(): FlyerPreset[] {
  try {
    const raw = localStorage.getItem(FLYER_PRESETS_KEY);
    if (!raw) return DEFAULT_FLYER_PRESETS;
    const parsed = JSON.parse(raw) as FlyerPreset[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_FLYER_PRESETS;
    const byId = new Map(parsed.map((p) => [p.id, p]));
    const merged: FlyerPreset[] = DEFAULT_FLYER_PRESETS.map((def) => {
      const saved = byId.get(def.id);
      if (!saved) return def;
      if (
        (def.id === 'annual_seminar' && saved.dateVenue.includes('April 2027')) ||
        (def.id === 'main_conference' && saved.dateVenue.includes('August 2027'))
      ) {
        return def;
      }
      return saved;
    });
    for (const item of parsed) {
      if (!DEFAULT_FLYER_PRESETS.some((def) => def.id === item.id)) {
        merged.push(item);
      }
    }
    return merged;
  } catch {
    return DEFAULT_FLYER_PRESETS;
  }
}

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

export const FlyerMakerView: React.FC<Props> = ({
  lang,
  t,
  gallery,
  hubs,
  logoUrl,
  initialPhotoUrl,
  initialEvent,
  initialNotice,
}) => {
  const [presets, setPresets] = useState<FlyerPreset[]>(loadFlyerPresets);
  const [activePresetId, setActivePresetId] = useState<string>(presets[0]?.id ?? 'annual_seminar');
  const [presetName, setPresetName] = useState<string>(
    lang === 'sn'
      ? presets[0]?.labelSn || 'Semina 2027 (19–22 Kukadzi)'
      : presets[0]?.labelEn || 'Seminar 2027 (Feb 19–22)',
  );
  const [bannerTag, setBannerTag] = useState('REFORMED CHURCH IN ZIMBABWE (RCZ) · MEDIA DEPT');
  const [title, setTitle] = useState(
    presets[0]?.title || 'Varwi Vokunyengetera Seminar 2027',
  );
  const [hub, setHub] = useState<string>(
    presets[0]?.hub || hubs[0] || 'Masvingo Hub',
  );
  const [congregation, setCongregation] = useState(
    presets[0]?.congregation || 'Harare Central & National Delegates',
  );
  const [message, setMessage] = useState(presets[0]?.message || '');
  const [dateVenue, setDateVenue] = useState(presets[0]?.dateVenue || '');
  const [template, setTemplate] = useState<FlyerTemplateId>(
    presets[0]?.template || 'royal_navy',
  );
  const [aspect, setAspect] = useState<AspectPreset>('status');
  const [showCrestWatermark, setShowCrestWatermark] = useState(true);
  const heroOrFirstPhoto = normalizeAssetUrl(
    gallery.find((g) => g.isHero)?.imageUrl || gallery[0]?.imageUrl || '',
  );
  const [usePhotoBg, setUsePhotoBg] = useState<boolean>(Boolean(initialPhotoUrl));
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string>(
    normalizeAssetUrl(initialPhotoUrl) || heroOrFirstPhoto,
  );
  const [loadedBgImg, setLoadedBgImg] = useState<HTMLImageElement | null>(null);
  const [loadedLogoImg, setLoadedLogoImg] = useState<HTMLImageElement | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [presetSaved, setPresetSaved] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const width = 1080;
  const height = aspect === 'status' ? 1920 : 1080;

  useEffect(() => {
    if (initialPhotoUrl) {
      setUsePhotoBg(true);
      setSelectedPhotoUrl(normalizeAssetUrl(initialPhotoUrl));
    }
  }, [initialPhotoUrl]);

  useEffect(() => {
    if (!initialEvent) return;
    setTitle(lang === 'sn' ? initialEvent.titleShona : initialEvent.title);
    setHub(initialEvent.hub || inferRegionalHub(initialEvent.congregation));
    setCongregation(initialEvent.congregation);
    setMessage(lang === 'sn' ? initialEvent.descriptionShona : initialEvent.description);
    setDateVenue(`${initialEvent.dateIso} · ${initialEvent.timeLabel} · ${initialEvent.venue}`);
    if (initialEvent.category === 'annual_seminar' || initialEvent.category === 'main_conference') {
      setActivePresetId(initialEvent.category);
      const matchingPreset = presets.find((p) => p.id === initialEvent.category);
      if (matchingPreset) {
        setPresetName(lang === 'sn' ? matchingPreset.labelSn : matchingPreset.labelEn);
      }
    }
    if (initialEvent.imageUrl) {
      setSelectedPhotoUrl(normalizeAssetUrl(initialEvent.imageUrl));
      setUsePhotoBg(true);
    }
  }, [initialEvent, lang, presets]);

  useEffect(() => {
    if (!initialNotice) return;
    setUsePhotoBg(false);
    setTemplate('royal_navy');
    setTitle(initialNotice.title);
    setHub(initialNotice.hub);
    setCongregation(initialNotice.congregation);
    setMessage(initialNotice.message);
    setDateVenue(initialNotice.dateVenue);
  }, [initialNotice]);

  useEffect(() => {
    const resolvedPhoto = normalizeAssetUrl(selectedPhotoUrl);
    if (!usePhotoBg || !resolvedPhoto) {
      setLoadedBgImg(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    if (!isSameOriginOrInlineUrl(resolvedPhoto)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (!cancelled) setLoadedBgImg(img);
    };
    img.onerror = () => {
      if (!cancelled) setLoadedBgImg(null);
    };
    img.src = resolvedPhoto;
    return () => {
      cancelled = true;
    };
  }, [usePhotoBg, selectedPhotoUrl]);

  useEffect(() => {
    const resolvedLogo = normalizeAssetUrl(logoUrl);
    if (!resolvedLogo) {
      setLoadedLogoImg(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    if (!isSameOriginOrInlineUrl(resolvedLogo)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (!cancelled) setLoadedLogoImg(img);
    };
    img.onerror = () => {
      if (!cancelled) setLoadedLogoImg(null);
    };
    img.src = resolvedLogo;
    return () => {
      cancelled = true;
    };
  }, [logoUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    const showingPhoto = usePhotoBg && loadedBgImg !== null;

    if (showingPhoto && loadedBgImg) {
      // Draw cover-fitted background photo
      const scale = Math.max(width / loadedBgImg.width, height / loadedBgImg.height);
      const drawW = loadedBgImg.width * scale;
      const drawH = loadedBgImg.height * scale;
      const drawX = (width - drawW) / 2;
      const drawY = (height - drawH) / 2;
      ctx.drawImage(loadedBgImg, drawX, drawY, drawW, drawH);

      // Dark royal navy gradient overlay for crisp white & gold scripture legibility
      const overlay = ctx.createLinearGradient(0, 0, 0, height);
      overlay.addColorStop(0, 'rgba(8, 20, 38, 0.84)');
      overlay.addColorStop(0.45, 'rgba(16, 37, 66, 0.72)');
      overlay.addColorStop(1, 'rgba(8, 20, 38, 0.92)');
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, width, height);
    } else if (template === 'royal_navy') {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#0B1A30');
      grad.addColorStop(0.55, '#102542');
      grad.addColorStop(1, '#17345E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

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

    const isLight = !showingPhoto && template === 'clean_poster';
    const primaryInk = isLight ? '#102542' : '#FFFFFF';
    const accentInk = isLight ? '#A87D14' : '#E8C052';
    const bodyInk = isLight ? '#2B3D55' : '#F3F6FA';
    const frameStroke = isLight ? 'rgba(16, 37, 66, 0.2)' : 'rgba(212, 167, 44, 0.55)';

    // Subtle Official Varwi Crest Watermark centered behind text
    if (showCrestWatermark && loadedLogoImg) {
      const wmSize = aspect === 'status' ? 560 : 480;
      const wmX = width / 2;
      const wmY = height * 0.54;
      const insetX = loadedLogoImg.width * 0.06;
      const insetY = loadedLogoImg.height * 0.06;
      const srcW = Math.max(1, loadedLogoImg.width - insetX * 2);
      const srcH = Math.max(1, loadedLogoImg.height - insetY * 2);
      ctx.save();
      ctx.globalAlpha = isLight ? 0.08 : 0.1;
      ctx.beginPath();
      ctx.arc(wmX, wmY, wmSize / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        loadedLogoImg,
        insetX,
        insetY,
        srcW,
        srcH,
        wmX - wmSize / 2,
        wmY - wmSize / 2,
        wmSize,
        wmSize,
      );
      ctx.restore();
    }

    // Outer liturgical border frame
    const pad = 54;
    ctx.strokeStyle = frameStroke;
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

    ctx.strokeStyle = isLight ? 'rgba(212, 167, 44, 0.55)' : 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad + 14, pad + 14, width - (pad + 14) * 2, height - (pad + 14) * 2);

    // Official Varwi Crest Emblem at top center
    const emblemY = aspect === 'status' ? 210 : 134;
    const crestRadius = aspect === 'status' ? 54 : 44;
    if (loadedLogoImg) {
      const insetX = loadedLogoImg.width * 0.06;
      const insetY = loadedLogoImg.height * 0.06;
      const srcW = Math.max(1, loadedLogoImg.width - insetX * 2);
      const srcH = Math.max(1, loadedLogoImg.height - insetY * 2);
      ctx.save();
      ctx.beginPath();
      ctx.arc(width / 2, emblemY, crestRadius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        loadedLogoImg,
        insetX,
        insetY,
        srcW,
        srcH,
        width / 2 - crestRadius,
        emblemY - crestRadius,
        crestRadius * 2,
        crestRadius * 2,
      );
      ctx.restore();

      ctx.strokeStyle = accentInk;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(width / 2, emblemY, crestRadius, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = accentInk;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(width / 2, emblemY, 42, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = accentInk;
      ctx.fillRect(width / 2 - 4, emblemY - 25, 8, 50);
      ctx.fillRect(width / 2 - 17, emblemY - 9, 34, 8);
    }

    // Ministry Header Eyebrow & Editable Banner Tag
    ctx.textAlign = 'center';
    ctx.fillStyle = accentInk;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('VARWI VOKUNYENGETERA INTERNATIONAL', width / 2, emblemY + 92);

    ctx.fillStyle = isLight ? '#4A5D75' : 'rgba(255,255,255,0.85)';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      (bannerTag || 'REFORMED CHURCH IN ZIMBABWE (RCZ) · MEDIA DEPT').toUpperCase(),
      width / 2,
      emblemY + 128,
    );

    if (hub.trim() || congregation.trim()) {
      ctx.fillStyle = accentInk;
      ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
      const hubText = hub.trim() ? `${hub.trim()}` : '';
      const congText = congregation.trim()
        ? `${lang === 'sn' ? 'Ungano' : 'Host'}: ${congregation.trim()}`
        : '';
      const combinedLine =
        hubText && congText ? `${hubText} · ${congText}` : hubText || congText;
      ctx.fillText(combinedLine, width / 2, emblemY + 168);
    }

    // Divider line
    ctx.strokeStyle = accentInk;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 110, emblemY + 192);
    ctx.lineTo(width / 2 + 110, emblemY + 192);
    ctx.stroke();

    // Headline Title
    const contentWidth = width - 200;
    ctx.fillStyle = primaryInk;
    const titleFontSize = aspect === 'status' ? 74 : 60;
    ctx.font = `700 ${titleFontSize}px "Playfair Display", Georgia, serif`;
    if (showingPhoto) {
      ctx.shadowColor = 'rgba(5, 12, 24, 0.75)';
      ctx.shadowBlur = 14;
    }
    const titleLines = wrapLines(ctx, title || 'Ministry Alert', contentWidth);
    let cursorY = emblemY + (aspect === 'status' ? 285 : 246);

    for (const line of titleLines.slice(0, 4)) {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += titleFontSize * 1.18;
    }

    // Message / Scripture Body
    cursorY += aspect === 'status' ? 38 : 20;
    ctx.fillStyle = bodyInk;
    const bodyFontSize = aspect === 'status' ? 38 : 32;
    ctx.font = `400 ${bodyFontSize}px "Plus Jakarta Sans", sans-serif`;
    const msgLines = wrapLines(ctx, message || '', contentWidth - 20);

    for (const line of msgLines.slice(0, aspect === 'status' ? 10 : 5)) {
      if (line === '') {
        cursorY += bodyFontSize * 0.7;
        continue;
      }
      ctx.fillText(line, width / 2, cursorY);
      cursorY += bodyFontSize * 1.44;
    }
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    // Bottom Date & Venue Banner Box
    const footerBoxY = height - (aspect === 'status' ? 316 : 208);
    ctx.fillStyle =
      showingPhoto
        ? 'rgba(9, 21, 38, 0.85)'
        : template === 'dawn_worship'
          ? 'rgba(16, 37, 66, 0.88)'
          : isLight
            ? '#102542'
            : 'rgba(255, 255, 255, 0.12)';
    const boxW = width - 190;
    const boxH = 114;
    const boxX = (width - boxW) / 2;
    ctx.beginPath();
    ctx.roundRect(boxX, footerBoxY, boxW, boxH, 20);
    ctx.fill();

    if (showingPhoto) {
      ctx.strokeStyle = 'rgba(212, 167, 44, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = showingPhoto || template === 'dawn_worship' || isLight ? '#F8E39A' : '#FFFFFF';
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
      !showingPhoto && template === 'dawn_worship'
        ? '#102542'
        : isLight
          ? '#475569'
          : 'rgba(255,255,255,0.82)';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      'Reformed Church in Zimbabwe (RCZ) · Varwi Vokunyengetera Media Hub',
      width / 2,
      height - 88,
    );
  }, [
    title,
    bannerTag,
    hub,
    congregation,
    message,
    dateVenue,
    template,
    aspect,
    width,
    height,
    lang,
    usePhotoBg,
    loadedBgImg,
    loadedLogoImg,
    showCrestWatermark,
  ]);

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

  const applyPreset = (preset: FlyerPreset) => {
    setActivePresetId(preset.id);
    setPresetName(lang === 'sn' ? preset.labelSn : preset.labelEn);
    setTitle(preset.title);
    setHub(preset.hub || inferRegionalHub(preset.congregation));
    setCongregation(preset.congregation);
    setMessage(preset.message);
    setDateVenue(preset.dateVenue);
    setTemplate(preset.template);
  };

  const handleSavePreset = () => {
    const next = presets.map((p) => {
      if (p.id !== activePresetId) return p;
      return {
        ...p,
        labelEn: lang === 'en' ? presetName.trim() || p.labelEn : p.labelEn,
        labelSn: lang === 'sn' ? presetName.trim() || p.labelSn : p.labelSn,
        title,
        hub,
        congregation,
        message,
        dateVenue,
        template,
      };
    });
    setPresets(next);
    try {
      localStorage.setItem(FLYER_PRESETS_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
    setPresetSaved(true);
    window.setTimeout(() => setPresetSaved(false), 2200);
  };

  const handleCustomPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1280, 0.85);
      setSelectedPhotoUrl(compressed);
      setUsePhotoBg(true);
    } finally {
      e.target.value = '';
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

      {/* Editable Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        {presets.map((preset) => {
          const isActive = preset.id === activePresetId;
          const isFlagship = preset.id === 'annual_seminar' || preset.id === 'main_conference';
          const label = lang === 'sn' ? preset.labelSn : preset.labelEn;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542]'
                  : isFlagship
                    ? 'border border-[#D4A72C]/70 bg-white dark:bg-[#102038] text-[#102542] dark:text-[#E5B942] hover:bg-[#D4A72C]/10'
                    : 'border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4A72C]" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="preset-name-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.renamePresetLabel}
              </label>
              <input
                id="preset-name-input"
                type="text"
                maxLength={40}
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={handleSavePreset}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {presetSaved ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{t.presetSavedToast}</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{t.savePresetBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>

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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="flyer-hub"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.flyerHubLabel}
              </label>
              <select
                id="flyer-hub"
                value={hub}
                onChange={(e) => setHub(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              >
                {hubs.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="flyer-congregation"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.congregationLabel}
              </label>
              <input
                id="flyer-congregation"
                type="text"
                list="flyer-congregation-list"
                maxLength={80}
                value={congregation}
                onChange={(e) => setCongregation(e.target.value)}
                placeholder={t.congregationPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
              <datalist id="flyer-congregation-list">
                {CONGREGATION_PRESETS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div>
              <label
                htmlFor="flyer-banner-tag"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.flyerBannerTagLabel}
              </label>
              <input
                id="flyer-banner-tag"
                type="text"
                maxLength={60}
                value={bannerTag}
                onChange={(e) => setBannerTag(e.target.value)}
                placeholder={t.flyerBannerTagPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
            </div>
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
              maxLength={480}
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

          {/* Template & Team Photo Background Picker */}
          <div className="space-y-3">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.flyerTemplateLabel}
            </span>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'royal_navy', label: t.templateRoyalNavy },
                  { id: 'dawn_worship', label: t.templateDawnWorship },
                  { id: 'clean_poster', label: t.templateCleanPoster },
                ] as const
              ).map((item) => {
                const active = !usePhotoBg && template === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setUsePhotoBg(false);
                      setTemplate(item.id);
                    }}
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

              <button
                type="button"
                aria-pressed={usePhotoBg}
                onClick={() => {
                  if (!selectedPhotoUrl && heroOrFirstPhoto) {
                    setSelectedPhotoUrl(heroOrFirstPhoto);
                  }
                  setUsePhotoBg(true);
                }}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  usePhotoBg
                    ? 'bg-[#102542] text-[#E5B942] dark:bg-[#D4A72C] dark:text-[#102542]'
                    : 'border border-[#D4A72C]/55 text-[#102542] dark:text-[#E5B942] hover:bg-[#D4A72C]/10'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.flyerUsePhotoBg}</span>
              </button>
            </div>

            <div className="rounded-xl border border-[#D4A72C]/45 bg-[#FAF8F5] dark:bg-[#091322] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {t.flyerSelectPhoto}
                </p>

                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleCustomPhotoUpload(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-[#D4A72C]/60 bg-white dark:bg-[#102038] text-xs font-semibold text-[#102542] dark:text-[#E5B942] hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.flyerUploadCustomPhoto}</span>
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {selectedPhotoUrl &&
                !gallery.some(
                  (photo) =>
                    normalizeAssetUrl(photo.imageUrl) === normalizeAssetUrl(selectedPhotoUrl),
                ) ? (
                  <button
                    type="button"
                    onClick={() => {
                      setUsePhotoBg(true);
                    }}
                    className={`relative h-14 overflow-hidden rounded-lg border-2 transition-all ${
                      usePhotoBg
                        ? 'border-[#D4A72C]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={normalizeAssetUrl(selectedPhotoUrl)}
                      alt="Custom background"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ) : null}

                {gallery.map((photo) => {
                  const normalizedUrl = normalizeAssetUrl(photo.imageUrl);
                  const selected =
                    usePhotoBg && normalizeAssetUrl(selectedPhotoUrl) === normalizedUrl;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => {
                        setSelectedPhotoUrl(normalizedUrl);
                        setUsePhotoBg(true);
                      }}
                      className={`relative h-14 overflow-hidden rounded-lg border-2 transition-all ${
                        selected
                          ? 'border-[#D4A72C]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={normalizedUrl}
                        alt={photo.title}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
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

            <label className="mt-3 inline-flex items-center gap-2.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-xs font-semibold text-[#102542] dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={showCrestWatermark}
                onChange={(e) => setShowCrestWatermark(e.target.checked)}
                className="w-4 h-4 accent-[#D4A72C]"
              />
              <span>{t.flyerShowWatermarkLabel}</span>
            </label>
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
