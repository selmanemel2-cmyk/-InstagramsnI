import { useRef, useState } from 'react';
import { ArrowLeft, ImagePlus, MapPin, X } from 'lucide-react';
import { createPost, createStory } from '../services/instagramService';
import type { UserProfile } from '../types/instagram';
import { compressImageFile, INSTAGRAM_FILTERS } from '../utils/imageCompress';
import { Avatar } from './InstagramIcons';

interface CreateModalProps {
  currentUser: UserProfile;
  initialMode?: 'post' | 'story';
  onClose: () => void;
  onSuccess: (mode: 'post' | 'story') => void;
}

export function CreateModal({
  currentUser,
  initialMode = 'post',
  onClose,
  onSuccess,
}: CreateModalProps) {
  const [mode, setMode] = useState<'post' | 'story'>(initialMode);
  const [step, setStep] = useState<'pick' | 'edit' | 'details'>('pick');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('Normal');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      const compressed = await compressImageFile(file, 960, 320000);
      setImageUrl(compressed);
      setStep(mode === 'story' ? 'details' : 'edit');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fotoğraf işlenemedi.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePublish() {
    if (!imageUrl || busy) return;
    setBusy(true);
    setError('');
    try {
      if (mode === 'story') {
        await createStory(currentUser, { imageUrl, caption });
      } else {
        await createPost(currentUser, {
          imageUrl,
          caption,
          location,
          filterName: selectedFilter,
        });
      }
      onSuccess(mode);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Paylaşım sırasında hata oluştu.');
      setBusy(false);
    }
  }

  const activeFilterCss =
    INSTAGRAM_FILTERS.find((f) => f.name === selectedFilter)?.cssFilter || 'none';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Kapat"
        className="fixed top-4 right-4 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
      >
        <X className="w-6 h-6" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-white dark:bg-[#262626] rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 dark:border-neutral-700 w-full transition-all ${
          step === 'pick' ? 'max-w-[460px]' : 'max-w-[780px]'
        }`}
      >
        {/* Top Modal Header */}
        <div className="h-11 px-4 border-b border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
          {step === 'pick' ? (
            <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800 p-0.5 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('post')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'post'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-950 dark:text-white shadow-xs'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                Gönderi
              </button>
              <button
                type="button"
                onClick={() => setMode('story')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'story'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-950 dark:text-white shadow-xs'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                Hikaye
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (step === 'details' && mode === 'post') setStep('edit');
                else setStep('pick');
              }}
              aria-label="Geri"
              className="text-neutral-900 dark:text-white cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
            {step === 'pick'
              ? mode === 'story'
                ? 'Yeni hikaye oluştur'
                : 'Yeni gönderi oluştur'
              : step === 'edit'
                ? 'Düzenle'
                : 'Paylaş'}
          </h2>

          {step === 'edit' ? (
            <button
              type="button"
              onClick={() => setStep('details')}
              className="text-sm font-semibold text-[#0095f6] hover:text-[#1877f2] cursor-pointer"
            >
              İleri
            </button>
          ) : step === 'details' ? (
            <button
              type="button"
              onClick={handlePublish}
              disabled={busy}
              className="text-sm font-semibold text-[#0095f6] hover:text-[#1877f2] disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Paylaşılıyor...' : 'Paylaş'}
            </button>
          ) : (
            <div className="w-8" />
          )}
        </div>

        {/* Step 1: Pick Image */}
        {step === 'pick' && (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileSelect(e.dataTransfer.files[0]);
            }}
            className="p-8 min-h-[380px] flex flex-col items-center justify-center text-center gap-4"
          >
            <div className="w-16 h-16 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-300">
              <ImagePlus className="w-8 h-8" strokeWidth={1.6} />
            </div>
            <div className="space-y-1">
              <p className="text-base font-medium text-neutral-900 dark:text-neutral-100">
                Fotoğrafları buraya sürükle
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                JPEG, PNG veya WebP formatında yüksek kaliteli görseller
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-[#0095f6] hover:bg-[#1877f2] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {busy ? 'Hazırlanıyor...' : 'Bilgisayardan seç'}
            </button>

            {error && (
              <p className="text-xs text-[#ed4956] font-medium" role="alert">
                {error}
              </p>
            )}
          </div>
        )}

        {/* Step 2 & 3: Preview + Filters or Details */}
        {step !== 'pick' && (
          <div className="flex flex-col md:flex-row min-h-[420px]">
            <div className="md:w-[58%] bg-black flex items-center justify-center aspect-square md:aspect-auto">
              <img
                src={imageUrl}
                alt="Önizleme"
                style={{ filter: activeFilterCss }}
                className="w-full h-full max-h-[460px] object-contain"
              />
            </div>

            <div className="md:w-[42%] border-t md:border-t-0 md:border-l border-neutral-200 dark:border-neutral-700 p-4 flex flex-col justify-between">
              {step === 'edit' ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                    Filtreler
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {INSTAGRAM_FILTERS.map((f) => {
                      const active = selectedFilter === f.name;
                      return (
                        <button
                          key={f.name}
                          type="button"
                          onClick={() => setSelectedFilter(f.name)}
                          className="flex flex-col items-center gap-1.5 cursor-pointer group"
                        >
                          <div
                            className={`w-full aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                              active
                                ? 'border-[#0095f6]'
                                : 'border-transparent group-hover:border-neutral-300'
                            }`}
                          >
                            <img
                              src={imageUrl}
                              alt={f.name}
                              style={{ filter: f.cssFilter }}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span
                            className={`text-xs ${
                              active
                                ? 'font-semibold text-[#0095f6]'
                                : 'text-neutral-600 dark:text-neutral-300'
                            }`}
                          >
                            {f.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <Avatar src={currentUser.avatarUrl} alt={currentUser.username} size="sm" />
                    <span className="text-sm font-semibold text-neutral-950 dark:text-white">
                      {currentUser.username}
                    </span>
                  </div>

                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder={
                      mode === 'story' ? 'Hikayene kısa bir yazı ekle...' : 'Açıklama yaz...'
                    }
                    maxLength={mode === 'story' ? 200 : 2200}
                    rows={5}
                    className="w-full bg-transparent text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none resize-none"
                  />

                  <div className="text-right text-xs text-neutral-400 tabular-nums">
                    {caption.length}/{mode === 'story' ? 200 : 2200}
                  </div>

                  {mode === 'post' && (
                    <div className="flex items-center gap-2 border-t border-b border-neutral-200 dark:border-neutral-700 py-2.5">
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Konum ekle"
                        maxLength={80}
                        className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none"
                      />
                      <MapPin className="w-4 h-4 text-neutral-400" />
                    </div>
                  )}

                  {error && (
                    <p className="text-xs text-[#ed4956] font-medium" role="alert">
                      {error}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
