import React, { Component, ReactNode, Suspense, lazy, useState } from 'react';
import { AudioSettings, retroAudio } from '../game/audio';
import { CartridgeIcon, DeveloperSprite, PixelIcon } from './PixelArt';

const LazyBonusGame = lazy(() => import('./BonusGame'));

interface GameSectionProps {
  audio: AudioSettings;
  onToggleMute: () => void;
}

interface GameErrorBoundaryProps {
  children: ReactNode;
  onReset: () => void;
}

interface GameErrorBoundaryState {
  hasError: boolean;
}

class GameErrorBoundary extends Component<GameErrorBoundaryProps, GameErrorBoundaryState> {
  constructor(props: GameErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): GameErrorBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <section
          id="play"
          aria-labelledby="game-fallback-heading"
          className="bg-[#141426] text-[#FFF1C1] py-12 sm:py-16 border-b-4 border-[#090914]"
        >
          <div className="section-container">
            <div className="pixel-box-gold bg-[#1E1E38] p-6 max-w-3xl">
              <p className="font-hud text-[10px] text-[#FFD34E]">
                PLAY · ERİŞİLEBİLİR METİN ÖZETİ
              </p>
              <h2
                id="game-fallback-heading"
                className="mt-2 font-pixel text-2xl sm:text-3xl font-bold text-white"
              >
                Mini Oyun Bu Cihazda Başlatılamadı
              </h2>
              <p className="mt-3 font-body text-xs sm:text-sm leading-relaxed text-[#FFF1C1]/90">
                Tarayıcı Canvas 2D desteği kapalı olabilir veya geçici bir grafik hatası oluştu.
                Sitedeki tüm etkinlik, eğitim, kamp ve müracaat bilgilerine oyunu oynamadan
                erişebilirsiniz.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    this.setState({ hasError: false });
                    this.props.onReset();
                  }}
                  className="pixel-btn pixel-btn-gold text-xs sm:text-sm"
                >
                  Tekrar Dene
                </button>
                <a href="#muracaat" className="pixel-btn pixel-btn-cream text-xs sm:text-sm">
                  Müracaat Bilgileri
                </a>
              </div>
            </div>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}

function supportsCanvas2D(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(testCanvas && typeof testCanvas.getContext === 'function' && testCanvas.getContext('2d'));
  } catch {
    return false;
  }
}

const QUEST_TEXT_STAGES = [
  {
    world: 'WORLD 1-1 — LEARN THE GAME',
    module: 'FİKİR',
    summary:
      'Soru bloğunu bularak oyun fikrini keşfet, ardından Hedef Terminali üzerinden final oyununun kazanma kuralını seç (Bayrağa Ulaş veya 3 Yıldız Topla).',
  },
  {
    world: 'WORLD 1-2 — BUILD YOUR TEAM',
    module: 'TASARIM',
    summary:
      'Tasarımcı, Piksel Sanatçısı ve Yazılımcı ekip üyeleriyle konuş; Tema Terminali üzerinden Gündüz veya Gece atmosferini belirle.',
  },
  {
    world: 'WORLD 1-3 — THE DEBUG DUNGEON',
    module: 'KOD & TEST',
    summary:
      '3 kod parçasını topla; önce eksik köprüyü, ardından kilitli kapıyı terminalden onar ve test parkurunu tamamlayarak bayrağa ulaş.',
  },
  {
    world: 'FINAL WORLD — GAME READY',
    module: 'MİKRO OYUN',
    summary:
      '4 modüllü kartuşunu konsola takarak kendi seçtiğin tema ve hedefle oluşturulan oynanabilir mikro oyunu tamamla.',
  },
];

export function GameSection({ audio, onToggleMute }: GameSectionProps) {
  const [mounted, setMounted] = useState(false);
  const [startExpanded, setStartExpanded] = useState(false);
  const [showTextAlternative, setShowTextAlternative] = useState(false);
  const [canvasUnavailable, setCanvasUnavailable] = useState(false);

  const handleLaunch = (expanded = false) => {
    if (!supportsCanvas2D()) {
      setCanvasUnavailable(true);
      setShowTextAlternative(true);
      return;
    }
    retroAudio.unlock();
    setStartExpanded(expanded);
    setMounted(true);
  };

  if (mounted) {
    return (
      <GameErrorBoundary
        onReset={() => {
          setMounted(false);
          setStartExpanded(false);
        }}
      >
        <Suspense
          fallback={
            <section
              id="play"
              aria-labelledby="game-loading-heading"
              className="bg-[#141426] text-[#FFF1C1] py-12 sm:py-16 border-b-4 border-[#090914]"
            >
              <div className="section-container">
                <div className="pixel-box-gold bg-[#1E1E38] p-8 text-center">
                  <CartridgeIcon stage={2} className="w-12 h-12 mx-auto mb-3" />
                  <h2
                    id="game-loading-heading"
                    className="font-pixel text-2xl font-bold text-[#FFD34E]"
                  >
                    OYUN KARTUŞU YÜKLENİYOR...
                  </h2>
                  <p className="mt-2 font-body text-xs text-[#FFF1C1]/80">
                    GENÇTEK: GAME JAM QUEST motoru hazırlanıyor.
                  </p>
                </div>
              </div>
            </section>
          }
        >
          <LazyBonusGame
            audio={audio}
            onToggleMute={onToggleMute}
            autoStart={true}
            initialExpanded={startExpanded}
          />
        </Suspense>
      </GameErrorBoundary>
    );
  }

  return (
    <section
      id="play"
      aria-labelledby="game-section-heading"
      className="bg-[#141426] text-[#FFF1C1] py-12 sm:py-18 border-b-4 border-[#090914]"
    >
      <div className="section-container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
          <div>
            <p className="font-hud text-[10px] sm:text-[11px] bg-[#FFD34E] text-[#141426] inline-block px-3 py-1.5 border-2 border-[#FFF1C1]">
              PLAY · OYNANABİLİR 8-BİT MİNİ OYUN
            </p>
            <h2
              id="game-section-heading"
              className="mt-3 font-pixel text-2xl sm:text-4xl font-bold text-white [text-wrap:balance]"
            >
              GENÇTEK: GAME JAM QUEST
            </h2>
            <p className="font-hud text-[10px] sm:text-[11px] text-[#FFD34E] mt-1">
              THE 48-HOUR CHALLENGE
            </p>
          </div>
          <p className="font-body text-xs text-[#FFF1C1]/85 max-w-md leading-relaxed">
            Telefon veya bilgisayardan oyna! <strong>FİKİR · TASARIM · KOD · TEST</strong>{' '}
            modüllerini topla ve kendi seçtiğin mikro oyunu oyna. Tamamen isteğe bağlıdır; kamp
            müracaatıyla ilişkili değildir.
          </p>
        </div>

        {/* Lightweight Static Arcade Poster (zero Canvas/RAF overhead until launched) */}
        <div className="pixel-box-gold bg-[#1E1E38] p-4 sm:p-6">
          <div className="relative overflow-hidden bg-[#0E132B] border-4 border-[#090914] p-6 sm:p-10 text-center">
            <div className="mx-auto max-w-2xl flex flex-col items-center">
              <div className="flex items-center justify-center gap-4 mb-4">
                <DeveloperSprite pose="idle" className="w-14 h-14 sm:w-16 sm:h-16" />
                <CartridgeIcon stage={3} className="w-12 h-12 sm:w-14 sm:h-14" />
              </div>

              <p className="font-hud text-[9px] sm:text-xs text-[#74D378]">
                4 BÖLÜM · 4 MODÜL · 4 OYNANABİLİR FİNAL VARYANTI
              </p>
              <h3 className="mt-2 font-pixel text-2xl sm:text-4xl font-bold text-[#FFD34E]">
                KENDİ MİKRO OYUNUNU TASARLA VE OYNA
              </h3>
              <p className="mt-3 font-body text-xs sm:text-sm text-[#FFF1C1]/90 leading-relaxed max-w-xl">
                Oyun motoru yalnızca sen başlattığında yüklenir. Klavye (A/D, Ok Tuşları, Space, E,
                P, Esc) ve mobil dokunmatik joystick ile oynanabilir.
              </p>

              {canvasUnavailable && (
                <div
                  role="alert"
                  className="mt-4 w-full max-w-lg bg-[#3A171B] border-2 border-[#FFD34E] p-3 text-xs font-body text-[#FFF1C1]"
                >
                  Bu tarayıcıda HTML5 Canvas 2D kullanılamıyor. Aşağıdaki metin alternatifinden oyun
                  akışını inceleyebilir veya doğrudan etkinlik bilgilerine geçebilirsiniz.
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleLaunch(false)}
                  className="pixel-btn pixel-btn-gold text-sm sm:text-base"
                >
                  <PixelIcon kind="play" className="w-4 h-4" />
                  <span>OYUNU BAŞLAT</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTextAlternative((prev) => !prev)}
                  aria-expanded={showTextAlternative}
                  className="pixel-btn pixel-btn-night text-xs sm:text-sm"
                >
                  {showTextAlternative ? 'Metin Akışını Gizle' : 'Canvas Alternatifi (Metin Akışı)'}
                </button>
              </div>
            </div>
          </div>

          {showTextAlternative && (
            <div className="mt-4 bg-[#141426] border-2 border-[#6488FF] p-4 sm:p-5 text-left">
              <h3 className="font-pixel text-lg font-bold text-[#FFD34E]">
                GENÇTEK: GAME JAM QUEST — Erişilebilir Görev Özeti
              </h3>
              <p className="mt-1 font-body text-xs text-[#FFF1C1]/80">
                Oyun görsel tabanlı olduğu için tüm 4 üretim aşamasının metin özeti aşağıdadır.
                Sitedeki etkinlik ve müracaat bilgilerine ulaşmak için oyunu oynamak gerekmez.
              </p>
              <ol className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 list-none p-0 m-0">
                {QUEST_TEXT_STAGES.map((stage) => (
                  <li
                    key={stage.world}
                    className="bg-[#1E1E38] border-2 border-[#FFF1C1]/20 p-3.5"
                  >
                    <p className="font-hud text-[9px] text-[#74D378]">{stage.module}</p>
                    <p className="mt-1 font-pixel text-base font-bold text-white">{stage.world}</p>
                    <p className="mt-1.5 font-body text-xs leading-relaxed text-[#FFF1C1]/85">
                      {stage.summary}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
