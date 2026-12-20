import { useState } from 'react';
import { signInWithGoogle } from '../firebase';
import { InstagramWordmark, ResilientImage } from './InstagramIcons';

interface AuthScreenProps {
  externalError?: string;
  onClearExternalError?: () => void;
}

export function AuthScreen({ externalError = '', onClearExternalError }: AuthScreenProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGoogleLogin() {
    setLoading(true);
    setError('');
    onClearExternalError?.();
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Giriş yapılamadı.';
      if (msg.includes('popup-closed') || msg.includes('cancelled-popup-request')) {
        setError('Giriş penceresi kapatıldı. Lütfen tekrar dene.');
      } else if (msg.includes('popup-blocked')) {
        setError('Tarayıcı açılır pencereyi engelledi. Lütfen izin verip tekrar dene.');
      } else {
        setError('Giriş sırasında bir hata oluştu. Lütfen tekrar dene.');
      }
    } finally {
      setLoading(false);
    }
  }

  const displayError = error || externalError;

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-black flex flex-col justify-between">
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-[880px] w-full flex items-center justify-center gap-12">
          {/* Desktop phone showcase */}
          <div className="hidden lg:block relative w-[380px] h-[540px] shrink-0">
            <div className="absolute left-0 top-6 w-[250px] h-[470px] rounded-[34px] border-[8px] border-neutral-900 dark:border-neutral-800 bg-black overflow-hidden shadow-xl -rotate-3">
              <ResilientImage
                src="/src/assets/images/ig_bosphorus_sunset_1797081011954.jpg"
                alt="Boğazda gün batımı paylaşımı"
              />
            </div>
            <div className="absolute right-0 top-0 w-[265px] h-[500px] rounded-[36px] border-[9px] border-neutral-900 dark:border-neutral-700 bg-white dark:bg-neutral-950 overflow-hidden shadow-2xl flex flex-col">
              <div className="px-4 py-3 flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800">
                <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  kahve.ritueli
                </span>
                <span className="text-[11px] text-neutral-500">Moda</span>
              </div>
              <div className="flex-1">
                <ResilientImage
                  src="/src/assets/images/ig_specialty_coffee_1797081014619.jpg"
                  alt="Kahve ve kruvasan paylaşımı"
                />
              </div>
              <div className="p-3 bg-white dark:bg-neutral-950 space-y-1">
                <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  289 beğenme
                </p>
                <p className="text-[11px] text-neutral-600 dark:text-neutral-400 line-clamp-2">
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100 mr-1">
                    kahve.ritueli
                  </span>
                  Pazar sabahı ritüeli: flat white ve sıcak kruvasan.
                </p>
              </div>
            </div>
          </div>

          {/* Login card */}
          <div className="w-full max-w-[360px] space-y-3">
            <div className="bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 px-9 py-10 flex flex-col items-center text-center">
              <InstagramWordmark className="h-12 text-neutral-950 dark:text-white mb-6" />

              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-7 leading-relaxed">
                Arkadaşlarının fotoğraf ve hikayelerini görmek, anlık mesajlaşmak için giriş yap.
              </p>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0095f6] hover:bg-[#1877f2] active:scale-[0.99] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2.5 transition-all cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                  />
                </svg>
                <span>{loading ? 'Giriş yapılıyor...' : 'Google ile Giriş Yap'}</span>
              </button>

              {displayError && (
                <p className="mt-4 text-xs text-[#ed4956] font-medium" role="alert">
                  {displayError}
                </p>
              )}

              <div className="flex items-center gap-4 w-full my-6">
                <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                <span className="text-xs font-semibold text-neutral-400">VEYA</span>
                <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
              </div>

              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Google hesabınla güvenli oturum açtığında profilin otomatik oluşturulur ve gerçek zamanlı DM aktif olur.
              </p>
            </div>

            <div className="bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 px-6 py-4 text-center">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Çoklu kullanıcı desteği · Anlık mesajlaşma · Aktif durum takibi
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-5 px-4 text-center text-xs text-neutral-400 dark:text-neutral-500">
        <span>Türkçe · © {new Date().getFullYear()} Instagram</span>
      </footer>
    </div>
  );
}
