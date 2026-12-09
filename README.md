# GençTEK Konya — Dijital Oyun Tasarımı Eğitimi ve Konya Game Jam 2026

**WORLD 1-1 — KONYA** konseptiyle hazırlanmış, 8-bit NES döneminden ilham alan özgün piksel sanat web sitesi ve tarayıcı içinde gerçek zamanlı oynanabilir Canvas 2D mini platform oyunu (*GENÇTEK: GAME JAM QUEST — THE 48-HOUR CHALLENGE*).

> **Ana Slogan:** Bu kez oyunu oynayan değil, tasarlayan sen ol!
>
> **Canlı Yayın:** [https://konyagamejam.web.app](https://konyagamejam.web.app)

---

## Öne Çıkan Özellikler

- **Retro 8-Bit Açılış ve CRT Deneyimi:** İlk açılışta `PRESS P TO START` ekranı, CRT tarama çizgisi (scanline) geçişi, `Sesli Başlat`, `Sessiz Başlat` ve `Doğrudan Siteye Geç` seçenekleri; `prefers-reduced-motion` desteği.
- **Gerçek Zamanlı Oynanabilir Mini Oyun (*GENÇTEK: GAME JAM QUEST*):**
  - 4 bölümlü (`WORLD 1-1`, `WORLD 1-2`, `WORLD 1-3`, `FINAL WORLD`) 8-bit Canvas 2D platform deneyimi.
  - Klavye (`A/D`, `←/→`, `Space/W/↑`, `E`, `P`, `R`, `Esc`) ve mobil çoklu dokunmatik joystick/ped kontrol desteği (dokunsal geri bildirim dahil).
  - Oyuncunun verdiği fikir, tema ve rota kararlarının final mikro oyuna yansıdığı dinamik oynanış.
- **Web Audio API 8-Bit Ses Motoru:** Haricî ses dosyasına bağımlı kalmadan pulse/square, triangle ve noise kanallarıyla sentezlenen özgün müzik ve efektler, `localStorage` düzey kalıcılığı, iOS ses oturumu hazırlığı ve sekme gizlendiğinde otomatik duraklama.
- **Tek Merkezden Doğrulanmış Etkinlik İçeriği:** 9–13 Aralık 2026 (19:30–22:30, Microsoft Teams) çevrim içi dijital oyun tasarımı eğitimleri, 18–20 Aralık 2026 (Mehmet Tuza Pakpen MTAL Pansiyonu, 30 erkek öğrenci) 48 saatlik Konya Game Jam kampı, kurumsal paydaşlar, müracaat süreci ve SSS.
- **Statik SEO & Erişilebilirlik:** Build aşamasında `dist/index.html` içine enjekte edilen semantik HTML fallback ve Schema.org JSON-LD (`Event`, `Course`, `FAQPage`), klavye odak halkaları, atlama bağlantısı (*Ana içeriğe geç*), 360px mobil ve 1440px masaüstü uyumu.

---

## Teknoloji Yığını

| Katman | Teknoloji |
| :--- | :--- |
| Arayüz | React 19, TypeScript 7 |
| Derleme & Stil | Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`) |
| Oyun & Görseller | HTML5 Canvas 2D, Özel Piksel SVG Bileşenleri |
| Ses Sentezi | Web Audio API (`src/game/audio.ts`) |
| Test & Statik Analiz | Vitest 5, Testing Library, jsdom, Oxlint |
| CI & Yayınlama | GitHub Actions (`CI Verify`), Firebase Hosting (`konyagamejam.web.app`) |

---

## Proje Yapısı

```text
.
├── .github/workflows/ci.yml   # GitHub Actions doğrulama hattı (lint + test + build + SEO)
├── docs/
│   └── PROMPTS.md             # AI Studio ile 0'dan site yapım rehberi ve ana promptlar
├── public/
│   ├── assets/
│   │   ├── aistudio/          # Onaylı kurumsal logolar, etkinlik afişleri ve Teams QR kodu (PNG)
│   │   └── logos/             # Konya Game Jam resmî logosu
│   ├── 404.html               # Bilinmeyen yollar için özel 404 sayfası
│   ├── robots.txt
│   └── sitemap.xml            # Kanonik kök URL site haritası
├── src/
│   ├── components/            # Sayfa bölümleri, HUD, açılış ekranı, lazy oyun sarmalayıcı (GameSection), SSS ve testler
│   ├── data/                  # Tüm etkinlik verileri, tarihler, paydaşlar ve SSS tek kaynağı (event.ts) + testler
│   ├── game/                  # Canvas 2D oyun motoru, fizik, bölümler, ses, durum yönetimi ve testler
│   ├── seo/                   # Build-time statik HTML fallback ve Schema.org JSON-LD üreteci + testler
│   ├── styles/                # Tasarım token'ları, piksel stil kuralları ve responsive düzen
│   ├── test/                  # Vitest / jsdom test kurulumu
│   ├── App.tsx
│   └── main.tsx
├── .oxlintrc.json             # TypeScript 7 uyumlu statik analiz kuralları (oxlint)
├── firebase.json              # Firebase Hosting yapılandırması (dist/, build-assets immutable, güvenlik başlıkları)
├── .firebaserc                # Varsayılan Firebase projesi (konyagamejam)
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

---

## Kurulum ve Çalıştırma

Gereksinimler: **Node.js 22.22.2+** (`engines.node: ">=22.22.2"`, Vite 8 / Vitest 5 / jsdom 31 alt sınırı) ve **npm**.

```bash
# Kilit dosyasından temiz kurulum (önerilen)
npm ci

# veya standart kurulum
npm install

# Yerel geliştirme sunucusunu başlat (http://localhost:3000)
npm run dev

# TypeScript tip kontrolü
npm run typecheck

# Statik kod ve erişilebilirlik analizi (oxlint — TypeScript 7 ile uyumlu)
npm run lint:static

# Tip kontrolü + statik lint birlikte
npm run lint

# Otomatik birim ve entegrasyon testleri (Vitest)
npm run test

# Tam doğrulama hattı (lint + test + build)
npm run verify

# Üretim derlemesi (dist/ — statik HTML fallback ve JSON-LD gömülü)
npm run build

# Üretim derlemesini yerel olarak önizle
npm run preview
```

---

## Firebase Hosting ile Yayınlama

Proje [Firebase Hosting](https://firebase.google.com/docs/hosting) üzerinde `konyagamejam` projesi altında yayınlanacak şekilde yapılandırılmıştır (`firebase.json` ve `.firebaserc`). Canlı yayın öncesi `npm run verify` ile tüm testlerin ve derlemenin geçtiği doğrulanmalıdır.

```bash
# Firebase CLI ile oturum aç (ilk kurulumda)
firebase login

# Derle ve canlıya al
npm run deploy
```

> `firebase.json`, `dist/` klasörünü yayınlar; bilinmeyen yollarda soft-404 oluşturmamak için catch-all SPA yönlendirmesi yerine özel `404.html` sayfasını HTTP 404 ile sunar. Hash'li üretim paketlerini `/build-assets/**` altında 1 yıllık `immutable` önbellekle, hash'siz statik logo/afiş dosyalarını ise `/assets/**` altında yeniden doğrulanabilir kısa önbellekle (`max-age=3600, must-revalidate`) sunar. `index.html`, `404.html`, `robots.txt` ve `sitemap.xml` için `no-cache` uygulanır; temel güvenlik başlıkları (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Content-Security-Policy-Report-Only`) tanımlıdır ve `public/assets/aistudio/` altındaki `.pdf` / `.md` belgeleri yayın paketinin dışında bırakılır.

---

## Etkinlik Verilerini Düzenleme

Tüm etkinlik tarihleri, kontenjanlar, çevrim içi eğitim bağlantısı, müracaat metni, kurumsal paydaşlar, logo yolları ve SSS yanıtları tek merkezden yönetilir:

- **`src/data/event.ts`**
  - **Çevrim İçi Eğitim (`training`):** `9–13 Aralık 2026` (`19:30–22:30`), `Microsoft Teams` platformu, `meetingUrl` ve `qrCodePath` alanları. Tüm GençTEK öğrencilerine açıktır.
  - **Konaklamalı Kamp (`camp`):** `18–20 Aralık 2026` (`48 saat`), `Mehmet Tuza Pakpen MTAL Pansiyonu`, `quotaCount: 30` (`30 erkek öğrenci`).
  - **Müracaat (`application`):** `applicationMethod: "school_genctek_advisor"`, `applicationDeadline: null`, `applicationUrl: null`, `collectPersonalData: false`.
  - **Görsel Yolları:** `eventLogoPath`, `training.qrCodePath` ve `stakeholders.*.logoPath` alanları yerel varlıklara (`/assets/logos/...`, `/assets/aistudio/...`) işaret eder; `logoPath` değeri `null` bırakıldığında okunabilir kurum adı gösterilir.
  - **Sayaç Kuralı:** 18 Aralık 2026 kamp başlangıcına kalan tam takvim günü sayısı Türkiye saat dilimine (`Europe/Istanbul`) göre hesaplanır; açıklanmamış saat/dakika verisi uydurulmaz.

---

## Özgün Varlık ve Font Envanteri

| Varlık Türü | Kaynak / Yöntem | Lisans / Not |
| :--- | :--- | :--- |
| Piksel Sprite & Sahneler | `src/components/PixelArt.tsx` & `src/game/renderer.ts` | Proje için sıfırdan üretilmiş özgün 8-bit SVG ve Canvas çizimleri. Haricî hotlink veya Nintendo/Mario kopya görseli içermez. |
| 8-Bit Müzik & Efektler | `src/game/audio.ts` (Web Audio API) | Pulse/square, triangle ve noise kanallarıyla tarayıcıda gerçek zamanlı sentezlenen özgün besteler. İlk etkileşime kadar sessizdir. |
| Resmî Logolar & Etkinlik Görselleri | `public/assets/logos/` & `public/assets/aistudio/*.png` | Onaylı etkinlik/kurum logoları, EğitiJAM rozeti ve Microsoft Teams eğitim QR kodu. |
| Başlık & Piksel Yazı Tipi | Google Fonts — `Press Start 2P` + `Pixelify Sans` (`latin-ext`) | SIL Open Font License (OFL). Türkçe `İ/ı/Ş/ş/Ğ/ğ/Ç/ç/Ö/ö/Ü/ü` karakter desteği doğrulanmıştır. |
| Gövde Yazı Tipi | Google Fonts — `IBM Plex Mono` (`latin-ext`) | SIL Open Font License (OFL). |

---

## Doğrulama ve Test Ayrımı

### Otomatik Doğrulama (`npm run verify` & GitHub Actions CI)
- **Tip & Statik Analiz (`npm run lint`)**: `tsc --noEmit` ve TypeScript 7 ile uyumlu `oxlint` (`typescript`, `react`, `jsx-a11y` kuralları; `typescript-eslint` TS 7.0 desteğine sahip olmadığı için `oxlint` kullanılmaktadır).
- **Birim & Entegrasyon Testleri (`npm run test`)**: Vitest + Testing Library + jsdom üzerinde **13 test dosyası (58 test)** ile İstanbul tarih/gece yarısı sınırı, `EVENT_DATA` değişmez kuralları, çevrim içi eğitim / toplantı aksiyonları, 4 mikro oyun kombinasyonu için deterministik fizik/bölüm geçilebilirliği, RAF yaşam döngüsü, ses/intro niyet ayrımı, klavye izolasyonu, modal `inert`/odak koruması ve build-time SEO/JSON-LD çıktısı doğrulanır.
- **Üretim Derlemesi (`npm run build`)**: `BonusGame` bileşeninin lazy chunk olarak ayrılması, `dist/index.html` içine statik HTML + JSON-LD gömülmesi ve `dist/404.html` / `dist/sitemap.xml` / `dist/robots.txt` üretimi doğrulanır.

### Manuel Tarayıcı ve Gerçek Cihaz Kontrol Listesi
Aşağıdaki görsel, çoklu dokunmatik ve tarayıcıya bağlı akışlar gerçek cihaz / tarayıcı üzerinde ayrıca doğrulanmalıdır:

1. **Açılış Ekranı (`PRESS P TO START`)**: İlk açılışta CRT geçişi, `P` / `Enter` / dokunma ile tek seferlik başlangıç, `Sesli Başlat`, `Sessiz Başlat` ve `Doğrudan Siteye Geç` seçenekleri, URL hash ile doğrudan bölüm açılışında intro atlama, üst menü ve footer üzerinden `Açılışı Tekrar Oynat`.
2. **Ses Yönetimi**: İlk kullanıcı etkileşiminden önce tam sessizlik; etkileşim sonrası düşük sesli 8-bit müzik + efektler; ses kapatma ve düzey ayarlarının `localStorage` kalıcılığı; oyun açıldığında site arka plan müziğinin oyun müziğine yol vermesi; sekme gizlendiğinde otomatik duraklama.
3. **Gezinme ve Erişilebilirlik**: Tüm üst menü bağlantıları, mobil menü, klavye odak halkası (`Tab`), `Ana içeriğe geç` atlama bağlantısı, SSS akordeonları, `prefers-reduced-motion` altında CRT/animasyon/konfeti sadeleşmesi.
4. **Mini Oyun (`GENÇTEK: GAME JAM QUEST`)**:
   - Yön (`A/D`, `←/→`), zıplama (`Space/W/↑`), etkileşim (`E`), duraklatma (`P`), onaylı yeniden başlatma (`R`), çıkış (`Esc`) ve mobil çoklu dokunmatik pedler.
   - `WORLD 1-1`: `?` bloğundan `FİKİR` modülü + terminalde `Bayrağa Ulaş` / `3 Yıldız Topla` seçimi.
   - `WORLD 1-2`: 3 NPC etkileşimi + terminalde `Gündüz` / `Gece` tema seçimi → `TASARIM` modülü.
   - `WORLD 1-3`: 3 kod parçası, köprü ve kapı geometrisinin terminalden gerçekten onarılması → `KOD` modülü; test parkuru bayrağı → `TEST` modülü.
   - `FINAL WORLD`: 4 modül tamamlanmadan açılmaması; 4 kombinasyonun (`Gündüz/Gece × Bayrak/3 Yıldız`) gerçek oynanabilir mikro oyunda doğrulanması; 0 canda `GAME OVER` açılıp `GAME READY` gösterilmemesi.
5. **Oyundan Çıkış & Kaydırma**: `Esc` veya `Oyundan Çık` ile normal sayfa kaydırması ve klavye davranışına temiz dönüş.
6. **Responsive & Veri Tutarlılığı**: 360px mobil ve 1440px masaüstünde sıfır yatay taşma; tüm müracaat noktalarının (hero, menü, kamp kartı, SSS, oyun sonuç ekranı, footer) aynı okul GençTEK danışman öğretmeni bilgisini göstermesi.

---

## AI Studio ile Sıfırdan Yapım Rehberi ve Promptlar

Öğrenci ve öğretmenlerin bu depodaki referans belgeleri ve görselleri kullanarak Google AI Studio'da bu siteyi ve mini oyunu **0'dan adım adım** nasıl oluşturabilecekleri, birleştirilmiş başlangıç promptu ve ana v3/v4 geliştirme promptlarıyla birlikte [`docs/PROMPTS.md`](docs/PROMPTS.md) dosyasında anlatılmıştır.

