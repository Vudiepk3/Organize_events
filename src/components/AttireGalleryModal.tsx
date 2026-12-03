import React, { useEffect } from 'react';
import { X, Sparkles, Maximize2 } from 'lucide-react';
import { AttirePhoto } from '../types/attire';

interface AttireGalleryModalProps {
  title: string;
  subtitle: string;
  photos: AttirePhoto[];
  activePhotoId?: string;
  onSelectForStage: (photo: AttirePhoto) => void;
  onOpenFullscreen: (photo: AttirePhoto) => void;
  onClose: () => void;
}

export const AttireGalleryModal: React.FC<AttireGalleryModalProps> = ({
  title,
  subtitle,
  photos,
  activePhotoId,
  onSelectForStage,
  onOpenFullscreen,
  onClose,
}) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="bg-[#FCF9F6] border border-[#E4DCD3] rounded-2xl shadow-2xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-[#EADFD5] bg-white">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-800">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Bộ Sưu Tập Đầy Đủ · {photos.length} mẫu</span>
            </div>
            <h3 className="text-lg sm:text-xl font-serif font-bold text-stone-900 truncate mt-0.5">
              {title}
            </h3>
            <p className="text-xs text-stone-500 mt-0.5 truncate">{subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Đóng thư viện"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {photos.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-5">
              {photos.map((photo, idx) => {
                const isActive = photo.id === activePhotoId;
                return (
                  <div
                    key={photo.id}
                    className={`group rounded-2xl bg-white border overflow-hidden transition-all duration-300 shadow-xs hover:-translate-y-1 hover:shadow-lg ${
                      isActive ? 'border-amber-600 ring-2 ring-amber-500/30' : 'border-[#E6DDD4] hover:border-amber-400'
                    }`}
                  >
                    <div className="relative aspect-[3/4] bg-[#F3ECE4] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectForStage(photo);
                          onClose();
                        }}
                        className="w-full h-full block cursor-pointer text-left"
                      >
                        <img
                          src={photo.imageUrl}
                          alt={photo.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top group-hover:scale-112 transition-transform duration-500 ease-out"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenFullscreen(photo)}
                        className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-stone-900/70 hover:bg-amber-600 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Xem toàn màn hình"
                        aria-label="Xem toàn màn hình"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectForStage(photo);
                        onClose();
                      }}
                      className="w-full p-2.5 sm:p-3 text-left cursor-pointer hover:bg-amber-50/40 transition-colors"
                    >
                      <p className="text-[11px] font-mono font-bold text-amber-800 uppercase tracking-wider">
                        Mã SP: {photo.productCode}
                      </p>
                      <p className="text-xs sm:text-sm font-medium text-stone-900 truncate mt-0.5">
                        {photo.title}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center text-stone-500 text-sm">
              Chưa có hình ảnh nào trong danh mục này.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
