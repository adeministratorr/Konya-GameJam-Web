import React, { useEffect, useRef, useState } from 'react';
import { EVENT_DATA } from '../data/event';
import { CartridgeIcon, PixelCloud } from './PixelArt';
import { QrCodeSvg } from './QrCodeSvg';
import { RoamingParade } from './RoamingSprites';

type CopyStatus = 'idle' | 'copied' | 'error';

export function TrainingWorld() {
  const { training } = EVENT_DATA;
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const scheduleReset = () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
      copyTimerRef.current = null;
    }, 2500);
  };

  const handleCopyMeetingLink = async () => {
    if (!training.meetingUrl) return;

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(training.meetingUrl);
        setCopyStatus('copied');
        scheduleReset();
        return;
      }

      const textarea = document.createElement('textarea');
      textarea.value = training.meetingUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const succeeded = document.execCommand('copy');
      document.body.removeChild(textarea);

      setCopyStatus(succeeded ? 'copied' : 'error');
      scheduleReset();
    } catch {
      setCopyStatus('error');
      scheduleReset();
    }
  };

  const platformLabel = training.platform ?? 'Çevrim İçi';

  return (
    <section
      id="training"
      aria-labelledby="training-heading"
      className="relative overflow-hidden bg-[#E8F1FF] text-[#141426] pt-14 sm:pt-18 pb-0 border-b-4 border-[#141426]"
    >
      {/* Decorative drifting clouds */}
      <div className="pointer-events-none absolute right-8 top-8 opacity-75" aria-hidden="true">
        <PixelCloud className="w-24 h-12 animate-cloud-drift" />
      </div>
      <div className="pointer-events-none absolute left-1/3 top-4 opacity-50 hidden md:block" aria-hidden="true">
        <PixelCloud className="w-20 h-10 animate-cloud-drift" />
      </div>

      <div className="section-container relative z-10">
        {/* Header Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <p className="font-hud text-[11px] bg-[#43A047] text-white inline-block px-3 py-1.5 border-4 border-[#141426]">
              TRAINING · AŞAMA 1 — ÇEVRİM İÇİ EĞİTİM
            </p>
            <h2
              id="training-heading"
              className="mt-4 font-pixel text-3xl sm:text-4xl font-bold text-[#141426] [text-wrap:balance]"
            >
              {training.title}
            </h2>
            <p className="mt-4 font-body text-sm sm:text-base leading-relaxed text-[#393B57]">
              Eğitimler, <strong className="text-[#141426]">{training.provider}</strong> iş birliğiyle çevrim içi eğitim ve mentörlük desteği kapsamında verilecektir. İlk aşama{' '}
              <strong className="text-[#141426]">{training.eligibility.toLowerCase()}</strong> olup{' '}
              <strong className="text-[#256829]">{training.quotaLabel.toLowerCase()}</strong>.
            </p>
          </div>

          {/* Verified Key Facts Card */}
          <div className="lg:col-span-5 pixel-box bg-white p-5">
            <div className="flex items-center gap-3 pb-4 border-b-2 border-[#141426]/15">
              <CartridgeIcon stage={1} className="w-11 h-11 shrink-0" />
              <div>
                <p className="font-hud text-[10px] text-[#256829]">EĞİTİM BİLGİLERİ</p>
                <p className="font-pixel text-lg font-bold text-[#141426]">
                  {training.eligibility}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-3 font-body text-xs sm:text-sm">
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#141426]/10 pb-2">
                <dt className="text-[#393B57]">Eğitim Ekibi</dt>
                <dd className="font-semibold sm:text-right text-[#141426]">
                  KTÜN Dijital Oyun Tasarımı Topluluğu
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#141426]/10 pb-2">
                <dt className="text-[#393B57]">Kontenjan</dt>
                <dd className="font-bold sm:text-right text-[#256829]">
                  {training.quotaLabel}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#141426]/10 pb-2">
                <dt className="text-[#393B57]">Eğitim Tarihleri</dt>
                <dd className="font-bold sm:text-right text-[#141426] tabular-nums">
                  {training.dates ?? training.announcementFallback}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#141426]/10 pb-2">
                <dt className="text-[#393B57]">Eğitim Saatleri</dt>
                <dd className="font-bold sm:text-right text-[#256829] tabular-nums">
                  {training.hours ?? training.announcementFallback}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                <dt className="text-[#393B57]">Eğitim Platformu</dt>
                <dd className="font-bold sm:text-right text-[#141426]">
                  {training.platform ?? training.announcementFallback}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Zoom Live Session, Meeting ID/Passcode & QR Code Card */}
        {training.meetingUrl && (
          <div
            aria-labelledby="training-join-heading"
            className="mt-8 pixel-box bg-white p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
          >
            <div className="md:col-span-8">
              <p className="font-hud text-[10px] text-[#256829]">
                CANLI EĞİTİM KATILIMI · {platformLabel.toUpperCase()}
              </p>
              <h3
                id="training-join-heading"
                className="mt-2 font-pixel text-2xl sm:text-3xl font-bold text-[#141426] [text-wrap:balance]"
              >
                Zoom Oturumuna Katıl
              </h3>
              <p className="mt-2 font-body text-sm text-[#393B57] leading-relaxed">
                <strong className="text-[#141426] tabular-nums">{training.dates}</strong> tarihlerinde her akşam{' '}
                <strong className="text-[#256829] tabular-nums">{training.hours}</strong> saatleri arasında aşağıdaki bağlantıdan, Toplantı Kimliği ve Parola ile ya da sağdaki QR kodu telefonunuzla okutarak eğitime doğrudan katılabilirsiniz.
              </p>

              {/* Meeting ID & Passcode */}
              {(training.meetingId || training.meetingPasscode) && (
                <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {training.meetingId && (
                    <div className="bg-[#FFF1C1] border-2 border-[#141426] px-3.5 py-2.5">
                      <dt className="font-hud text-[9px] text-[#256829]">TOPLANTI KİMLİĞİ</dt>
                      <dd className="mt-1 font-mono text-sm sm:text-base font-bold text-[#141426] tabular-nums select-all">
                        {training.meetingId}
                      </dd>
                    </div>
                  )}
                  {training.meetingPasscode && (
                    <div className="bg-[#FFF1C1] border-2 border-[#141426] px-3.5 py-2.5">
                      <dt className="font-hud text-[9px] text-[#256829]">PAROLA</dt>
                      <dd className="mt-1 font-mono text-sm sm:text-base font-bold text-[#141426] select-all">
                        {training.meetingPasscode}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {/* Verified Meeting URL Preview */}
              <div className="mt-3 bg-[#F5F8FF] border-2 border-[#141426]/20 px-3 py-2.5 font-mono text-xs text-[#141426] break-all select-all">
                {training.meetingUrl}
              </div>

              {/* Action Controls */}
              <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <a
                  href={training.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pixel-btn pixel-btn-gold text-sm sm:text-base whitespace-nowrap shrink-0"
                >
                  ZOOM İLE KATIL
                </a>
                <button
                  type="button"
                  onClick={handleCopyMeetingLink}
                  className="pixel-btn pixel-btn-cream text-sm sm:text-base whitespace-nowrap shrink-0"
                >
                  {copyStatus === 'copied' ? 'BAĞLANTI KOPYALANDI' : 'BAĞLANTIYI KOPYALA'}
                </button>
              </div>

              <output
                aria-live="polite"
                className="block mt-2.5 min-h-[20px] font-body text-xs font-semibold text-[#256829]"
              >
                {copyStatus === 'copied' && 'Zoom toplantı bağlantısı panoya kopyalandı.'}
                {copyStatus === 'error' && (
                  <span className="text-[#B94C20]">
                    Pano erişimi engellendi; yukarıdaki bağlantıyı seçerek kopyalayabilir veya Zoom ile Katıl butonunu kullanabilirsiniz.
                  </span>
                )}
              </output>
            </div>

            {/* Scannable Zoom QR Code Column */}
            <div className="md:col-span-4 flex flex-col items-center md:items-end">
              <div className="w-full max-w-[236px] bg-white border-4 border-[#141426] p-3 flex flex-col items-center text-center">
                <QrCodeSvg
                  value={training.meetingUrl}
                  label="GençTEK Konya Çevrim İçi Eğitim Zoom QR Kodu"
                  className="w-44 h-44 sm:w-48 sm:h-48"
                />
                <p className="mt-2 font-pixel text-xs font-bold text-[#141426]">
                  QR KODU OKUT · ZOOM&apos;A KATIL
                </p>
                <p className="mt-0.5 font-body text-[11px] text-[#393B57] tabular-nums">
                  9–13 Aralık · 19:30–22:30
                </p>
              </div>
            </div>
          </div>
        )}

        {/* General Illustrative Learning Themes */}
        <div className="mt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <h3 className="font-pixel text-2xl font-bold text-[#141426]">
              Genel Öğrenme Temaları
            </h3>
            <p className="font-body text-xs text-[#393B57] max-w-xl">
              {training.themesNote}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {training.themes.map((item) => (
              <article key={item.id} className="pixel-box bg-[#FFF1C1] p-4 flex flex-col">
                <span className="font-hud text-[10px] text-[#256829]">{item.code}</span>
                <h4 className="mt-2 font-pixel text-lg font-bold text-[#141426]">
                  {item.title}
                </h4>
                <p className="mt-2 font-body text-xs leading-relaxed text-[#393B57]">
                  {item.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Overworld Roaming Characters & Grass Floor */}
      <div className="mt-8">
        <RoamingParade preset="training" />
        <div className="tile-grass-top w-full" aria-hidden="true" />
      </div>
    </section>
  );
}
