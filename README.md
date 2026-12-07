# GençTEK Konya — Dijital Oyun Tasarımı Eğitimi ve Konya Game Jam 2026

**WORLD 1-1 — KONYA** konseptiyle hazırlanmış, 8-bit NES döneminden ilham alan özgün piksel sanat web sitesi ve gerçek zamanlı oynanabilir Canvas 2D mini platform oyunu (*GENÇTEK: GAME JAM QUEST — THE 48-HOUR CHALLENGE*).

> **Ana Slogan:** Bu kez oyunu oynayan değil, tasarlayan sen ol!

## Etkinlik Verilerini Düzenleme

Tüm etkinlik tarihleri, kontenjanlar, müracaat metni, kurumsal paydaşlar, logo yolları ve SSS yanıtları tek merkezden yönetilir:

- **`src/data/event.ts`**
  - `applicationMethod: "school_genctek_advisor"`
  - `applicationDeadline: null`, `applicationUrl: null`, `collectPersonalData: false`
  - Kurum logoları onaylı dosyalarla eklendiğinde `stakeholders.*.logoPath` alanlarına yerel yol (ör. `/assets/logos/...`) yazılabilir; `null` bırakıldığında okunabilir kurum adı gösterilir.
  - 18 Aralık 2026 kamp başlangıcına kalan tam takvim günü sayısı Türkiye saat dilimine (`Europe/Istanbul`) göre hesaplanır; açıklanmamış saat/dakika verisi uydurulmaz.

## Özgün Varlık ve Font Envanteri

| Varlık Türü | Kaynak / Yöntem | Lisans / Not |
| :--- | :--- | :--- |
| Piksel Sprite & Sahneler | `src/components/PixelArt.tsx` & `src/game/renderer.ts` | Proje için sıfırdan üretilmiş özgün 8-bit SVG ve Canvas çizimleri. Haricî hotlink veya Nintendo/Mario kopya görseli içermez. |
| 8-Bit Müzik & Efektler | `src/game/audio.ts` (Web Audio API) | Pulse/square, triangle ve noise kanallarıyla tarayıcıda gerçek zamanlı sentezlenen özgün besteler. İlk etkileşime kadar sessizdir. |
| Başlık & Piksel Yazı Tipi | Google Fonts — `Press Start 2P` + `Pixelify Sans` (`latin-ext`) | SIL Open Font License (OFL). Türkçe `İ/ı/Ş/ş/Ğ/ğ/Ç/ç/Ö/ö/Ü/ü` karakter desteği doğrulanmıştır. |
| Gövde Yazı Tipi | Google Fonts — `IBM Plex Mono` (`latin-ext`) | SIL Open Font License (OFL). |

## Çalıştırma ve Derleme

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Doğrulama ve Manuel Test Kontrol Listesi

Üretim derlemesi (`npm run build`) ve TypeScript/lint kontrolü (`npm run lint`) derleme ortamında doğrulanmıştır. Aşağıdaki etkileşimli tarayıcı testlerinin canlı önizlemede manuel olarak doğrulanması önerilir:

1. **Açılış Ekranı (`PRESS P TO START`)**: İlk açılışta CRT geçişi, `P` / `Enter` / dokunma ile tek seferlik başlangıç, `Sesi Kapat` ve `Doğrudan Siteye Geç` seçenekleri, URL hash ile doğrudan bölüm açılışında intro atlama, üst menü ve footer üzerinden `Açılışı Tekrar Oynat`.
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
