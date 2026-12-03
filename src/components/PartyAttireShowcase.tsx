import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  Image as ImageIcon,
  MessageCircle,
  ZoomIn,
} from 'lucide-react';
import { SITE_BRAND_INFO } from '../config/siteConfig';
import { AttireCategory, AttirePhoto } from '../types/attire';
import { fetchAllAttirePhotos, getInitialAttirePhotos } from '../utils/attireStorage';
import { AttireFullscreenModal } from './AttireFullscreenModal';
import { AttireGalleryModal } from './AttireGalleryModal';

interface PartyAttireShowcaseProps {
  tiktokUrl?: string;
}

interface CategoryShelfProps {
  title: string;
  subtitle: string;
  photos: AttirePhoto[];
  activePhotoId?: string;
  brokenIds: Set<string>;
  onImageError: (id: string) => void;
  onSelectPhoto: (photo: AttirePhoto) => void;
  onViewMore: () => void;
}

const CategoryShelf: React.FC<CategoryShelfProps> = ({
  title,
  subtitle,
  photos,
  activePhotoId,
  brokenIds,
  onImageError,
  onSelectPhoto,
  onViewMore,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const handleScrollShelf = (direction: 'prev' | 'next') => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.72, 260);
    el.scrollBy({
      left: direction === 'prev' ? -step : step,
      behavior: 'smooth',
    });
  };

  return (
    <section
      aria-label={title}
      className="bg-white rounded-2xl border border-[#E6DDD4] p-4 sm:p-6 shadow-xs"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4 sm:mb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-800">
            Bộ Sưu Tập · {photos.length} mẫu
          </p>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-0.5">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => handleScrollShelf('prev')}
            disabled={photos.length === 0}
            className="w-9 h-9 rounded-xl border border-stone-300 bg-[#FCF9F6] hover:bg-amber-50 hover:border-amber-400 text-stone-700 disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={`Cuộn trước ${title}`}
            title="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleScrollShelf('next')}
            disabled={photos.length === 0}
            className="w-9 h-9 rounded-xl border border-stone-300 bg-[#FCF9F6] hover:bg-amber-50 hover:border-amber-400 text-stone-700 disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={`Cuộn sau ${title}`}
            title="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onViewMore}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Xem thêm</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Framed Cards */}
      {photos.length > 0 ? (
        <div
          ref={scrollRef}
          className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-2.5 pt-1 px-0.5 snap-x snap-mandatory scroll-smooth"
        >
          {photos.map((photo) => {
            const isSelected = photo.id === activePhotoId;
            const isBroken = brokenIds.has(photo.id);
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => onSelectPhoto(photo)}
                className={`group snap-start shrink-0 w-44 sm:w-52 rounded-2xl border bg-[#FCF9F6] overflow-hidden text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl cursor-pointer ${
                  isSelected
                    ? 'border-amber-600 ring-2 ring-amber-500/35 shadow-md'
                    : 'border-[#E6DDD4] hover:border-amber-500/80 shadow-xs'
                }`}
              >
                <div className="relative aspect-[3/4] w-full bg-[#F3ECE4] overflow-hidden">
                  {isBroken ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-stone-400">
                      <ImageIcon className="w-8 h-8 mb-2" />
                      <span className="text-xs font-medium text-stone-500 line-clamp-2">
                        {photo.title}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={photo.imageUrl}
                      alt={`${photo.productCode} - ${photo.title}`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => onImageError(photo.id)}
                      className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-112"
                    />
                  )}

                  {/* Subtle hover zoom cue */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-2.5">
                    <span className="text-[11px] font-semibold text-white">Xem trình diễn</span>
                    <ZoomIn className="w-4 h-4 text-amber-300" />
                  </div>
                </div>

                <div className="p-2.5 sm:p-3 bg-white">
                  <p className="text-[11px] font-mono font-bold text-amber-800 truncate">
                    Mã SP: {photo.productCode}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-stone-900 truncate mt-0.5">
                    {photo.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="py-10 text-center rounded-xl border border-dashed border-stone-300 bg-[#FCF9F6]">
          <p className="text-xs sm:text-sm text-stone-500">
            Chưa có ảnh trong mục {title}.
          </p>
        </div>
      )}
    </section>
  );
};

export const PartyAttireShowcase: React.FC<PartyAttireShowcaseProps> = ({
  tiktokUrl = SITE_BRAND_INFO.tiktokUrl,
}) => {
  const [photos, setPhotos] = useState<AttirePhoto[]>(() => getInitialAttirePhotos());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [galleryModalCategory, setGalleryModalCategory] = useState<AttireCategory | null>(null);
  const [brokenIds, setBrokenIds] = useState<Set<string>>(new Set());

  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageStripRef = useRef<HTMLDivElement | null>(null);
  const activeStageThumbRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchAllAttirePhotos().then((livePhotos) => {
      if (isMounted && livePhotos.length > 0) {
        setPhotos(livePhotos);
        setCurrentIndex((prev) => Math.min(prev, livePhotos.length - 1));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-slideshow timer
  useEffect(() => {
    if (!isAutoPlay || photos.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % photos.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isAutoPlay, photos.length]);

  const safeIndex =
    photos.length > 0 ? ((currentIndex % photos.length) + photos.length) % photos.length : 0;
  const activePhoto = photos[safeIndex] || null;

  useEffect(() => {
    if (activeStageThumbRef.current) {
      activeStageThumbRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [safeIndex]);

  const aoDaiPhotos = useMemo(
    () => photos.filter((p) => p.category === 'aodai'),
    [photos]
  );

  const damVayPhotos = useMemo(
    () => photos.filter((p) => p.category === 'dam_vay'),
    [photos]
  );

  const handleImageError = useCallback((id: string) => {
    setBrokenIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const handlePrevStage = () => {
    if (photos.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleNextStage = () => {
    if (photos.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % photos.length);
  };

  const handleSelectPhotoForStage = (photo: AttirePhoto, scrollToStage = true) => {
    const idx = photos.findIndex((p) => p.id === photo.id);
    if (idx !== -1) {
      setCurrentIndex(idx);
    }
    if (scrollToStage && stageRef.current) {
      stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const galleryModalPhotos =
    galleryModalCategory === 'aodai'
      ? aoDaiPhotos
      : galleryModalCategory === 'dam_vay'
      ? damVayPhotos
      : [];

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* =================================================================
          1. KHU VỰC ẢNH TRÌNH DIỄN CHÍNH (RUNWAY SHOWCASE)
         ================================================================= */}
      <section
        ref={stageRef}
        aria-label="Sân khấu trình diễn trang phục đi tiệc cưới"
        className="relative overflow-hidden rounded-3xl border border-amber-800/35 bg-[#110D0B] bg-gradient-to-b from-[#1A130F] via-[#110D0B] to-[#0A0807] text-stone-100 p-4 sm:p-6 lg:p-8 shadow-2xl"
      >
        {/* Subtle Runway Top Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[620px] h-[280px] rounded-full bg-amber-500/14 blur-3xl"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 mb-5 border-b border-stone-800">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-400">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Fashion Show · Đi Tiệc Mặc Gì</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-serif font-bold text-white mt-1">
              Sàn Diễn Trang Phục Đi Tiệc Cưới
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs sm:text-sm font-mono font-bold text-amber-200 px-3 py-1.5 bg-stone-900 border border-stone-700 rounded-xl">
              {photos.length > 0 ? `${safeIndex + 1} / ${photos.length}` : '0 / 0'}
            </span>

            <button
              type="button"
              onClick={() => setIsAutoPlay((prev) => !prev)}
              disabled={photos.length <= 1}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40 ${
                isAutoPlay
                  ? 'bg-amber-700 text-white border-amber-500 hover:bg-amber-600'
                  : 'bg-stone-900 text-stone-200 border-stone-700 hover:bg-stone-800'
              }`}
            >
              {isAutoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isAutoPlay ? 'Đang trình diễn' : 'Trình diễn tự động'}</span>
            </button>

            <button
              type="button"
              onClick={() => activePhoto && setIsFullscreen(true)}
              disabled={!activePhoto}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white border border-stone-600 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Phóng to</span>
            </button>

            <a
              href={tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-stone-950 text-xs font-bold shadow-md transition-all hover:scale-[1.03] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Tư Vấn (TikTok)</span>
            </a>
          </div>
        </div>

        {activePhoto ? (
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative w-full max-w-2xl mx-auto">
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={handlePrevStage}
                  className="absolute left-2 sm:-left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#191411]/95 hover:bg-amber-500 hover:text-stone-950 text-white border border-amber-400/40 shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
                  aria-label="Ảnh trình diễn trước"
                  title="Previous"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              )}

              <div
                onClick={() => setIsFullscreen(true)}
                className="group relative aspect-[3/4] sm:aspect-[4/5] max-h-[600px] w-full mx-auto rounded-2xl overflow-hidden bg-black border border-amber-400/35 shadow-[0_24px_65px_rgba(0,0,0,0.75)] cursor-zoom-in"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsFullscreen(true);
                  }
                }}
                aria-label={`Mở toàn màn hình: ${activePhoto.productCode} - ${activePhoto.title}`}
              >
                {brokenIds.has(activePhoto.id) ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-stone-400">
                    <ImageIcon className="w-12 h-12 text-stone-500 mb-3" />
                    <p className="text-sm font-medium">{activePhoto.title}</p>
                  </div>
                ) : (
                  <img
                    src={activePhoto.imageUrl}
                    alt={`${activePhoto.productCode} - ${activePhoto.title}`}
                    referrerPolicy="no-referrer"
                    onError={() => handleImageError(activePhoto.id)}
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4 sm:p-6 text-white">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-300">
                        Mã SP: {activePhoto.productCode}
                      </p>
                      <h3 className="text-base sm:text-xl font-serif font-bold text-white truncate mt-0.5">
                        {activePhoto.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-100 bg-black/65 border border-white/15 px-3 py-1.5 rounded-lg shrink-0 self-start sm:self-auto group-hover:border-amber-400/60 transition-colors">
                      <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
                      <span>Nhấn để phóng to</span>
                    </span>
                  </div>
                </div>
              </div>

              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={handleNextStage}
                  className="absolute right-2 sm:-right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#191411]/95 hover:bg-amber-500 hover:text-stone-950 text-white border border-amber-400/40 shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer"
                  aria-label="Ảnh trình diễn tiếp theo"
                  title="Next"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              )}
            </div>

            {/* Bottom Stage Navigation + Quick Runway Filmstrip */}
            <div className="w-full max-w-4xl mx-auto mt-4 space-y-3">
              <div
                ref={stageStripRef}
                className="flex items-center gap-2.5 overflow-x-auto py-1.5 px-1 scroll-smooth"
              >
                {photos.map((photo, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={photo.id}
                      ref={isActive ? activeStageThumbRef : null}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`group relative shrink-0 w-14 h-18 sm:w-16 sm:h-20 rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'border-amber-400 ring-2 ring-amber-400 scale-105 opacity-100'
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

              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={handlePrevStage}
                  disabled={photos.length <= 1}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-semibold disabled:opacity-40 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <span className="text-xs font-mono font-semibold text-stone-300">
                  {safeIndex + 1} / {photos.length}
                </span>

                <button
                  type="button"
                  onClick={handleNextStage}
                  disabled={photos.length <= 1}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-700 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-semibold disabled:opacity-40 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition-all hover:scale-[1.03] whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Tư Vấn Mẫu {activePhoto.productCode}</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 py-16 text-center rounded-2xl border border-dashed border-stone-700 bg-stone-900/50">
            <ImageIcon className="w-10 h-10 text-stone-500 mx-auto mb-2" />
            <p className="text-sm text-stone-400 font-medium">
              Hiện chưa có ảnh trang phục nào được tải lên.
            </p>
          </div>
        )}
      </section>

      {/* =================================================================
          2. DANH MỤC ÁO DÀI
         ================================================================= */}
      <CategoryShelf
        title="Danh Mục Áo Dài"
        subtitle="Những mẫu áo dài lụa, nhung và cách tân duyên dáng cho khách mời dự lễ cưới hỏi"
        photos={aoDaiPhotos}
        activePhotoId={activePhoto?.id}
        brokenIds={brokenIds}
        onImageError={handleImageError}
        onSelectPhoto={(photo) => handleSelectPhotoForStage(photo, true)}
        onViewMore={() => setGalleryModalCategory('aodai')}
      />

      {/* =================================================================
          3. DANH MỤC ĐẦM - VÁY
         ================================================================= */}
      <CategoryShelf
        title="Danh Mục Đầm - Váy"
        subtitle="Thiết kế đầm lụa, váy dạ hội và váy cocktail thanh lịch phù hợp mọi không gian tiệc cưới"
        photos={damVayPhotos}
        activePhotoId={activePhoto?.id}
        brokenIds={brokenIds}
        onImageError={handleImageError}
        onSelectPhoto={(photo) => handleSelectPhotoForStage(photo, true)}
        onViewMore={() => setGalleryModalCategory('dam_vay')}
      />

      {/* =================================================================
          MODALS: FULLSCREEN RUNWAY & VIEW MORE GALLERY
         ================================================================= */}
      {isFullscreen && photos.length > 0 && (
        <AttireFullscreenModal
          photos={photos}
          currentIndex={safeIndex}
          isAutoPlay={isAutoPlay}
          tiktokUrl={tiktokUrl}
          onToggleAutoPlay={() => setIsAutoPlay((prev) => !prev)}
          onChangeIndex={setCurrentIndex}
          onClose={() => setIsFullscreen(false)}
        />
      )}

      {galleryModalCategory && (
        <AttireGalleryModal
          title={
            galleryModalCategory === 'aodai'
              ? 'Toàn Bộ Thư Viện Áo Dài'
              : 'Toàn Bộ Thư Viện Đầm - Váy'
          }
          subtitle="Nhấn vào bất kỳ ảnh nào để trình diễn lớn trên sân khấu chính"
          photos={galleryModalPhotos}
          activePhotoId={activePhoto?.id}
          onSelectForStage={(photo) => handleSelectPhotoForStage(photo, true)}
          onOpenFullscreen={(photo) => {
            handleSelectPhotoForStage(photo, false);
            setGalleryModalCategory(null);
            setIsFullscreen(true);
          }}
          onClose={() => setGalleryModalCategory(null)}
        />
      )}
    </div>
  );
};
