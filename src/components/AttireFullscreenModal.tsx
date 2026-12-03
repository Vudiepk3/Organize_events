import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { AttirePhoto } from '../types/attire';

interface AttireFullscreenModalProps {
  photos: AttirePhoto[];
  currentIndex: number;
  isAutoPlay: boolean;
  tiktokUrl: string;
  onToggleAutoPlay: () => void;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export const AttireFullscreenModal: React.FC<AttireFullscreenModalProps> = ({
  photos,
  currentIndex,
  isAutoPlay,
  tiktokUrl,
  onToggleAutoPlay,
  onChangeIndex,
  onClose,
}) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);

  const safeIndex =
    photos.length > 0 ? ((currentIndex % photos.length) + photos.length) % photos.length : 0;
  const activePhoto = photos[safeIndex];

  useEffect(() => {
    setIsZoomed(false);
  }, [safeIndex]);

  useEffect(() => {
    if (activeThumbRef.current) {
      activeThumbRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [safeIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        onChangeIndex((safeIndex - 1 + photos.length) % photos.length);
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        onChangeIndex((safeIndex + 1) % photos.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, onChangeIndex, photos.length, safeIndex]);

  if (!activePhoto) return null;

  const handlePrev = () => {
    if (photos.length <= 1) return;
    onChangeIndex((safeIndex - 1 + photos.length) % photos.length);
  };

  const handleNext = () => {
    if (photos.length <= 1) return;
    onChangeIndex((safeIndex + 1) % photos.length);
  };

  const scrollStrip = (dir: 'prev' | 'next') => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir === 'prev' ? -360 : 360,
      behavior: 'smooth',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between p-2.5 sm:p-5 select-none bg-[#090807] bg-gradient-to-b from-[#16110D] via-[#0B0908] to-[#050505] overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Sàn diễn trang phục toàn màn hình"
      onClick={onClose}
    >
      {/* Ambient Runway Spotlight Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[360px] rounded-full bg-amber-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 w-[520px] h-[180px] rounded-full bg-amber-600/10 blur-3xl"
      />

      {/* Top Runway Header Bar */}
      <div
        className="relative z-10 flex flex-col md:grid md:grid-cols-[1fr_auto_1fr] items-center gap-2.5 sm:gap-4 text-stone-100 max-w-7xl w-full mx-auto bg-[#14100E]/95 border border-amber-500/25 rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-3 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hidden md:flex items-center text-xs font-medium tracking-wider uppercase text-stone-400">
          <span>Sàn Diễn Trang Phục</span>
        </div>

        <div className="min-w-0 text-center flex flex-col items-center justify-self-center">
          <div className="flex items-center justify-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-amber-400">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-mono">Mã SP: {activePhoto.productCode}</span>
            <span className="text-stone-600">·</span>
            <span className="font-mono text-stone-300">
              {safeIndex + 1} / {photos.length}
            </span>
          </div>
          <h3 className="text-sm sm:text-lg font-serif font-bold text-white truncate mt-0.5 max-w-full">
            {activePhoto.title}
          </h3>
        </div>

        <div className="flex items-center justify-center md:justify-self-end gap-1.5 sm:gap-2 shrink-0">
          <a
            href={tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-stone-950 text-xs font-bold shadow-md transition-all hover:scale-[1.03] whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Tư Vấn</span>
          </a>

          <button
            type="button"
            onClick={onToggleAutoPlay}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isAutoPlay
                ? 'bg-amber-900/50 border-amber-500/60 text-amber-200 hover:bg-amber-800/60'
                : 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
            }`}
          >
            {isAutoPlay ? (
              <Pause className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Play className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span className="hidden md:inline">{isAutoPlay ? 'Đang trình diễn' : 'Trình diễn'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsZoomed((z) => !z)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold border border-stone-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label={isZoomed ? 'Thu nhỏ ảnh' : 'Phóng to ảnh'}
          >
            {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
            <span className="hidden md:inline">{isZoomed ? 'Thu gọn' : 'Phóng to'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-stone-900 hover:bg-rose-700 text-white border border-stone-700 transition-colors cursor-pointer shrink-0"
            aria-label="Đóng chế độ toàn màn hình"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Runway Spotlight Stage */}
      <div
        className="relative z-10 flex-1 min-h-0 flex items-center justify-center my-2 sm:my-3 overflow-hidden max-w-7xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {photos.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-1 sm:left-4 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#181310]/95 hover:bg-amber-500 hover:text-stone-950 text-white border border-amber-400/35 shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
            aria-label="Ảnh trước"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}

        <div
          className={`group relative h-full max-h-full max-w-full flex items-center justify-center ${
            isZoomed ? 'overflow-auto cursor-zoom-out' : 'cursor-zoom-in'
          }`}
          onClick={() => setIsZoomed((z) => !z)}
        >
          <div className="relative p-1 sm:p-1.5 rounded-2xl bg-gradient-to-b from-amber-400/50 via-amber-200/20 to-amber-500/40 shadow-[0_28px_80px_rgba(0,0,0,0.95)] overflow-hidden">
            <div className="relative overflow-hidden rounded-xl bg-black">
              <img
                key={activePhoto.id}
                src={activePhoto.imageUrl}
                alt={`${activePhoto.productCode} - ${activePhoto.title}`}
                referrerPolicy="no-referrer"
                className={`rounded-xl object-contain transition-transform duration-700 ease-out ${
                  isZoomed
                    ? 'max-h-[76vh] scale-125 sm:scale-150'
                    : 'max-h-[60vh] sm:max-h-[66vh] w-auto group-hover:scale-110'
                }`}
              />
            </div>

            {!isZoomed && (
              <div className="pointer-events-none absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/75 border border-white/15 text-[11px] font-medium text-stone-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-1.5">
                <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
                <span>Nhấn để phóng to 1.5x</span>
              </div>
            )}
          </div>
        </div>

        {photos.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-1 sm:right-4 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#181310]/95 hover:bg-amber-500 hover:text-stone-950 text-white border border-amber-400/35 shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
            aria-label="Ảnh tiếp theo"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}
      </div>

      {/* Bottom Runway Thumbnail Strip (List ảnh dưới) */}
      <div
        className="relative z-10 max-w-7xl w-full mx-auto bg-[#14100E]/95 border border-stone-800 rounded-2xl px-2.5 py-2 sm:px-4 sm:py-2.5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollStrip('prev')}
            className="hidden sm:flex w-8 h-16 rounded-xl bg-stone-900 hover:bg-amber-600 hover:text-stone-950 text-stone-200 border border-stone-700 items-center justify-center shrink-0 cursor-pointer transition-colors"
            aria-label="Cuộn danh sách ảnh sang trái"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={stripRef}
            className="flex-1 flex items-center gap-2.5 overflow-x-auto py-1.5 px-1 scroll-smooth"
          >
            {photos.map((photo, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={photo.id}
                  ref={isActive ? activeThumbRef : null}
                  type="button"
                  onClick={() => onChangeIndex(idx)}
                  className={`group relative shrink-0 w-14 h-18 sm:w-16 sm:h-20 rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'border-amber-400 ring-2 ring-amber-400 scale-105 opacity-100 z-10 shadow-lg shadow-amber-950/60'
                      : 'border-stone-700 opacity-75 hover:opacity-100 hover:border-amber-400 hover:-translate-y-0.5'
                  }`}
                  title={`${photo.productCode} · ${photo.title}`}
                >
                  <img
                    src={photo.imageUrl}
                    alt={`${photo.productCode} - ${photo.title}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-115"
                  />
                  <span
                    className={`absolute inset-x-0 bottom-0 text-[9px] font-mono font-bold text-center py-0.5 truncate px-0.5 ${
                      isActive ? 'bg-amber-500 text-stone-950' : 'bg-black/80 text-stone-200'
                    }`}
                  >
                    {photo.productCode}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollStrip('next')}
            className="hidden sm:flex w-8 h-16 rounded-xl bg-stone-900 hover:bg-amber-600 hover:text-stone-950 text-stone-200 border border-stone-700 items-center justify-center shrink-0 cursor-pointer transition-colors"
            aria-label="Cuộn danh sách ảnh sang phải"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
