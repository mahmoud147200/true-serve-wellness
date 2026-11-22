import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Camera,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  CheckCircle2,
} from 'lucide-react';
import { useLang } from '../hooks/useAppContext';
import { galleryImages } from '../i18n/translations';

const GALLERY_CATEGORIES = ['all', 'exterior', 'lounge', 'decor', 'facilities'];

export function Gallery() {
  const { lang, isRtl, t } = useLang();
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const dialogRef = useRef(null);
  const touchStartX = useRef(null);

  const filteredImages = useMemo(
    () =>
      activeCategory === 'all'
        ? galleryImages
        : galleryImages.filter((img) => img.category === activeCategory),
    [activeCategory]
  );

  const isOpen = lightboxIndex !== null;

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setZoomed(false);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    setZoomed(false);
  }, []);

  const showPrev = useCallback(() => {
    setZoomed(false);
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev - 1 + filteredImages.length) % filteredImages.length
    );
  }, [filteredImages.length]);

  const showNext = useCallback(() => {
    setZoomed(false);
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev + 1) % filteredImages.length
    );
  }, [filteredImages.length]);

  // Keyboard navigation + Focus Trap inside Lightbox
  useEffect(() => {
    if (!isOpen) return;

    const prevFocused = document.activeElement;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      const firstBtn = dialogRef.current?.querySelector('button');
      firstBtn?.focus();
    }, 30);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        isRtl ? showPrev() : showNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        isRtl ? showNext() : showPrev();
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      if (prevFocused && prevFocused.focus) {
        prevFocused.focus();
      }
    };
  }, [isOpen, isRtl, closeLightbox, showPrev, showNext]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > 45) {
      if (deltaX > 0) {
        isRtl ? showNext() : showPrev();
      } else {
        isRtl ? showPrev() : showNext();
      }
    }
    touchStartX.current = null;
  };

  const currentPhoto = isOpen ? filteredImages[lightboxIndex] : null;

  const getAspectClass = (orientation) => {
    if (orientation === 'landscape') return 'aspect-[4/3]';
    if (orientation === 'tall') return 'aspect-[9/14]';
    return 'aspect-[3/4]';
  };

  return (
    <section
      id="gallery"
      className="relative py-20 sm:py-28 bg-[#FBF9F5] dark:bg-[#06101E] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0A8F4A]/12 dark:bg-[#00C853]/15 border border-[#0A8F4A]/30 text-[#0A8F4A] dark:text-[#00C853] text-xs sm:text-sm font-bold mb-4">
            <Camera className="w-4 h-4" />
            <span>{t.gallery.eyebrow}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
            {t.gallery.title}
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            {t.gallery.subtitle}
          </p>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-[#C9A66B]/35 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-[#0A8F4A] dark:text-[#00C853] shrink-0" />
            <span>{t.gallery.realPhotosNote}</span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label={t.gallery.title}
          className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10"
        >
          {GALLERY_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => {
                  setActiveCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`min-h-[44px] px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#0A5CBA] to-[#0A8F4A] text-white shadow-glow scale-[1.02]'
                    : 'glass-panel text-slate-700 dark:text-slate-300 hover:border-[#0A5CBA] dark:hover:border-[#38BDF8]'
                }`}
              >
                {t.gallery.categories[cat]}
              </button>
            );
          })}
        </div>

        {/* Orientation-Aware Masonry Showcase of All 21 Real Center Photos */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {filteredImages.map((img, idx) => (
            <div
              key={img.id}
              className="break-inside-avoid group relative rounded-3xl overflow-hidden shadow-xl border-2 border-[#C9A66B]/35 hover:border-[#0A5CBA] dark:hover:border-[#38BDF8] bg-slate-900 transition-all duration-500"
            >
              <button
                type="button"
                onClick={() => openLightbox(idx)}
                aria-label={`${t.gallery.viewLarger}: ${img.title[lang]}`}
                className={`w-full block text-start focus:outline-none relative ${getAspectClass(
                  img.orientation
                )}`}
              >
                <picture>
                  <source srcSet={img.srcWebp} type="image/webp" />
                  <img
                    src={img.srcJpg}
                    alt={img.title[lang]}
                    width={img.width}
                    height={img.height}
                    loading="lazy"
                    className={`w-full h-full object-cover ${
                      img.objectPosition || 'object-center'
                    } group-hover:scale-105 transition-transform duration-700`}
                  />
                </picture>

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#06101E]/88 via-[#06101E]/18 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

                {/* Top Tag & Expand Icon */}
                <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white/90 dark:bg-[#0C1B30]/90 backdrop-blur-md text-slate-900 dark:text-white text-[11px] font-extrabold border border-[#C9A66B]/40 shadow-sm">
                    {img.tag[lang]}
                  </span>

                  <span className="w-9 h-9 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-slate-900 dark:text-white flex items-center justify-center shadow-md group-hover:scale-110 group-hover:bg-[#0A5CBA] group-hover:text-white transition-all">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </div>

                {/* Bottom Title & Caption */}
                <div className="absolute bottom-3.5 inset-x-4">
                  <h3 className="text-sm sm:text-base font-extrabold text-white mb-0.5 leading-snug">
                    {img.title[lang]}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-200 line-clamp-2 leading-relaxed">
                    {img.caption[lang]}
                  </p>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Accessible Full-Screen Lightbox Dialog */}
      {isOpen && currentPhoto && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={currentPhoto.title[lang]}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-[110] bg-[#06101E]/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 animate-[fadeIn_0.2s_ease-out]"
        >
          {/* Top Bar: Counter, Zoom Toggle, Close Button */}
          <div className="max-w-6xl mx-auto w-full flex items-center justify-between gap-4 z-20">
            <span className="px-4 py-2 rounded-full bg-slate-900/90 text-white text-xs sm:text-sm font-bold border border-[#C9A66B]/45 shadow-md">
              {t.gallery.counterText(lightboxIndex + 1, filteredImages.length)}
            </span>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={t.gallery.zoomIn}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-slate-900/90 hover:bg-[#0A5CBA] text-white border border-[#C9A66B]/45 shadow-md transition-colors"
              >
                {zoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label={t.gallery.closeLightbox}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-slate-900/90 hover:bg-rose-600 text-white border border-[#C9A66B]/45 shadow-md transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center Image Stage + Prev/Next Controls */}
          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            <button
              type="button"
              onClick={isRtl ? showNext : showPrev}
              aria-label={isRtl ? t.gallery.nextImage : t.gallery.prevImage}
              className="absolute left-2 sm:left-6 z-20 inline-flex items-center justify-center min-h-[48px] min-w-[48px] rounded-full bg-white/15 hover:bg-[#0A5CBA] text-white border border-white/25 backdrop-blur-md transition-all"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div
              onClick={() => setZoomed((z) => !z)}
              className={`max-h-[70vh] max-w-[88vw] rounded-2xl overflow-hidden shadow-2xl border border-[#C9A66B]/40 transition-transform duration-300 cursor-zoom-in ${
                zoomed ? 'scale-125 cursor-zoom-out' : 'scale-100'
              }`}
            >
              <picture>
                <source srcSet={currentPhoto.srcWebp} type="image/webp" />
                <img
                  src={currentPhoto.srcJpg}
                  alt={currentPhoto.title[lang]}
                  className="max-h-[70vh] w-auto object-contain select-none"
                />
              </picture>
            </div>

            <button
              type="button"
              onClick={isRtl ? showPrev : showNext}
              aria-label={isRtl ? t.gallery.prevImage : t.gallery.nextImage}
              className="absolute right-2 sm:right-6 z-20 inline-flex items-center justify-center min-h-[48px] min-w-[48px] rounded-full bg-white/15 hover:bg-[#0A5CBA] text-white border border-white/25 backdrop-blur-md transition-all"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Bottom Caption & Horizontally Scrollable Thumbnail Strip */}
          <div className="max-w-5xl mx-auto w-full text-center z-20">
            <h3 className="text-base sm:text-lg font-extrabold text-white mb-1">
              {currentPhoto.title[lang]}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mb-3">
              {currentPhoto.caption[lang]}
            </p>

            <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 px-2">
              {filteredImages.map((thumb, idx) => (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => {
                    setLightboxIndex(idx);
                    setZoomed(false);
                  }}
                  aria-label={thumb.title[lang]}
                  className={`w-12 h-12 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                    idx === lightboxIndex
                      ? 'border-[#00C853] scale-110 shadow-glow-green'
                      : 'border-white/25 opacity-55 hover:opacity-100'
                  }`}
                >
                  <img
                    src={thumb.srcWebp}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
