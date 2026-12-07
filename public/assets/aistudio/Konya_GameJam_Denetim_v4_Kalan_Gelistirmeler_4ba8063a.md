# GençTEK Konya Game Jam 2026 — İkinci denetim ve kalan geliştirmeler

8 Aralık 2026 | v4.0 | Mevcut projeye uygulanacak fark planı

## 1. Karar ve kapsam

Önceki v3 planını tümüyle tekrar uygulama. Güncel `main` kodu üzerine küçük, test edilebilir değişiklikler yap. React/Vite, Canvas 2D, Web Audio, özgün NES estetiği, onaylı logolar ve etkinlik verileri korunacak. Teknik stabilizasyon büyük ölçüde uygulanmış; bundan sonraki ana yatırım oyun tasarımı, kullanıcı deneyimi ve gerçek cihaz doğrulaması olmalı.

Kaynaklar: [Repo](https://github.com/adeministratorr/Konya-GameJam-Web), [canlı site](https://konyagamejam.web.app), önceki `Konya_GameJam_Web_Denetim_ve_Gelistirme_Plani_v3.md`. GitHub ana sayfası eski bir görünüm döndürdüğü için güncel dosyalar `https://raw.githubusercontent.com/adeministratorr/Konya-GameJam-Web/refs/heads/main/` üzerinden incelendi. Commit SHA, CI sonuçları, canlı sürüm ile main eşitliği, gerçek cihaz testi ve build çalıştırması bağımsız olarak doğrulanamadı. Bu belge statik incelemedir; testlerin geçtiği iddia edilmez.

## 2. V3 teknik işlerinin karşılığı

| İş | Durum | Kanıt ve kalan iş |
|---|---|---|
| TECH-01 | Kaynakta uygulanmış | GameSection lazy import, engine stopLoop/syncLoopState; geçiş ve sonuç kenar durumlarını test et |
| TECH-02 | Uygulanmış | firebase.json: build-assets immutable, assets 1 saat; canlı HTTP başlıklarını doğrula |
| TECH-03 | Büyük ölçüde uygulanmış | IntroStartMode, global jest dinleyicisinin kaldırılması; replay ve mute senaryoları test edilmeli |
| TECH-04 | Test altyapısı var, sonuç doğrulanmadı | README dört kombinasyon ve fizik testlerini bildiriyor; gerçek tarayıcı e2e gerekir |
| TECH-05 | Büyük ölçüde uygulanmış | inert, focus trap, input izolasyonu; intro dışındaki skip link, geçiş ve genişletilmiş konsol sınırları |
| TECH-06 | Uygulanmış | event.ts kaynaklı ipuçları; EventHero dakika/focus/visibility güncellemesi |
| TECH-07 | Uygulanmış | Vite build-time semantik fallback ve JSON-LD; canlı çıktı ayrıca doğrulanmalı |
| TECH-08 | Kısmi | Vitest, jsdom, Testing Library, Oxlint, CI; Playwright/axe/Lighthouse CI henüz doğrulanmadı |
| TECH-09 | Uygulanmış | GameSection Canvas kontrolü, Suspense, ErrorBoundary; yeniden deneme akışı test edilmeli |
| TECH-10 | Açık | BonusGame 1344, engine 1056 satır. Önce test; sonra küçük refactor |
| TECH-11 | Kısmi | Master gain/compressor ve iOS audio priming var; 16 adımlı müzik ve setInterval sürüyor |
| TECH-12 | Kısmi / doğrulanmadı | Fontlar README'de Google Fonts; yerel font, görsel ölçümü ve varlık envanteri denetlenmeli |

Ek olarak sitemap, statik Event/Course/FAQPage grafı, Firebase güvenlik başlıkları ve CI çıktı kontrolü eklenmiş. CSP Report-Only koruyucu uygulama değil, geçiş aşaması. Güncel README gerçek cihaz testlerini otomatik testlerden doğru biçimde ayırıyor.

## 3. Önce yayın güvenliği: regresyon işleri

### R-01 — Oyun fazlarının tam yaşam döngüsü (P0)
`src/game/engine.ts`: pauseIfPlaying yalnız PLAYING/MICRO_GAME durumlarında çalışır. LEVEL_TRANSITION sırasında blur, scroll ve Esc davranışını incele; görünürlük geri geldiğinde kontrolsüz otomatik devam etme. DIALOG durumunda arka plan/çıkış davranışı da tanımlı olsun. Geçişi duraklatıp kaldığı yerden açık kullanıcı eylemiyle devam ettir veya güvenli biçimde önceki checkpoint'e dön. Tek RAF invariant'ı, reset ve input temizliği korunacak. Test: her fazda blur, hidden, görünürlük, Esc, resume; yanlış oyun müziği ve otomatik karakter hareketi yok.

### R-02 — Sonuç animasyonunun bütçesi (P1)
COMPLETE konfeti parçaları aşağı geçince yukarı dönüyor; shouldRunLoop parçalar varken true. 2–3 saniyelik tek seferlik konfeti, sonra boş dizi ve statik son render. Reduced motion halinde sıfır konfeti. Test: tamamlanmadan 4 saniye sonra RAF aktif değil; tekrar oyna çalışıyor.

### R-03 — Kalıcı oyun bölümü ve HUD gözlemcisi (P1)
App mount sırasında #play düğümünü IntersectionObserver'a kaydediyor. GameSection poster/Suspense/BonusGame/error farklı kök section düğümleri oluşturuyor. Gözlemcinin eski düğümde kalmasını önle: kalıcı `section#play` ve içinde içerik değişimi; tek ID; scroll-margin; fallback başlıkları. Test: poster→oyun→hata/tekrar sonrası aktif dünya doğru; deep-link doğru konuma ve odağa gider.

### R-04 — Ses ve intro yeniden oynatma (P1)
Intro doğrudan geçiş yeni unlock yapmıyor, fakat daha önce unlocked ses tekrar intro açıldığında sürüyor olabilir. Replay sırasında site track'i askıya al; sesli/sessiz/doğrudan seçeneklerini açıkça tanımla, önceki mute tercihine zarar verme. Master mute aktif ses kuyruklarını da susturmalı. AudioContext running ve gerçek unlock ayrımını denetle; timer cleanup. iOS Safari'de sessiz mod, dönüş, sekme değişimi ve başarısız resume senaryolarını test et.

### R-05 — Klavye ve dokunmatik izolasyonu (P1)
Intro dışındaki skip link de inert kapsamına alınmalı veya intro sırasında tab dışı tutulmalı. Genişletilmiş oyun ekranında gerçek modal odak yönetimi, safe-area, dinamik viewport ve geri dönüş odağı. Joystick/jump aynı anda, pointercancel, ekran yönü, uzun basma, R onayı, Esc ve tab. Intro/oyun kısayolları form, menü, link ve normal kaydırmayı engellemesin. React StrictMode effect yeniden kurulumunda autoStart ref nedeniyle yeni engine'in TITLE'da kalma riskini test et; doğrulanırsa idempotent başlangıç uygula.

### R-06 — Build, güvenlik, 404 (P1)
Firebase `**` rewrite bilinmeyen yollarda soft 404 üretebilir. Gerçek tek sayfalı hash navigasyonu için gereksiz catch-all kaldırma ve özel 404.html seçeneğini preview'da doğrula. CSP Report-Only ihlallerini incele; testten sonra enforcement, güvenli font/inline stratejisi; JSON-LD davranışını kontrol et. Node engine değerini Vite ve jsdom dahil gerçek bağımlılıkların minimumuyla eşitle; README ve CI aynı olsun. Lockfile sürümünü sabitle, npm ci ve npm audit çalıştır; deploy öncesi verify zorunlu olsun. CI başarısı ve branch protection kontrol edilmeli. Repo veya public altında gereksiz özel doküman/kişisel veri bulunmasın.

## 4. UI/UX: mevcut kimliği koruyarak geliştir

- Açılış: NES estetiği ve PRESS P TO START korunur. Sesli/sessiz/doğrudan seçeneklerin görsel ağırlığı net, mobilde ilk ekranda erişilebilir. Tekrar oynatma hiçbir zaman zorunlu olmasın.
- Hero: tarih, yer, 48 saat, 28 erkek öğrenci kamp kontenjanı ve tüm GençTEK öğrencilerine açık çevrim içi eğitim ayrımı. Müracaat CTA doğrudan okul danışman öğretmeni açıklamasına gider. 360 ve 390 px ekranlarda başlık/özet/CTA öncelikli; soru bloğu dekorasyonu aşağı taşınabilir. Logo boyutlarını gerçek ekran görüntüsüyle dengele.
- Mobil konsol: landscape önerisi isteğe bağlı; portrait de oynanabilir. Canvas görüntüsü okunaklı, joystick ve zıplama hedefleri yaklaşık 44×44 CSS px veya büyük. Safe area, çentik ve adres çubuğu değişimi; 2 parmak ve solak kontrol düzeni seçeneği. FPS/latency düşük cihazda ölçülsün.
- Görevler: oyuncuya kalıcı “Şimdi ne yapmalıyım?” satırı; eksik NPC/fragment sayısı, yön göstergesi, kapı kilidi nedeni. 4 saniyelik geçici banner tek bilgi kaynağı olmasın. Dialog metni kısa, büyük ve Türkçe. Oyun HUD'ı ile site HUD'ı ayrı.
- Konya sanat yönetimi: özgün silüet, Selçuklu geometrik motiflerinden esinlenen sınırlı piksel varlıkları, atölye, devre zindanı ve final sahnesi; onaylı kurumsal logolara CRT uygulanmaz. Harici lisanssız Mario sprite/ses kullanılmaz. Konya kimliği yalnız dekor değil, dünya atmosferine yansır.
- Erişilebilirlik: CRT ve hareket azaltma, kontrast, odak sırası, Türkçe karakterler; dekoratif öğeler aria-hidden. JS kapalı içerik ve Canvas metin özeti korunur.

## 5. Oyun senaryosu: GAME JAM QUEST — BUILD YOUR GAME

Mevcut dört modül iyi bir temel. microGame.ts güncel sürümünde tek 56×14 harita, sabit platform ve düşmanlar kullanıyor. Gündüz/gece ve bayrak/yıldız seçimi var; farklı parkur yok. Önceki v3 senaryosunun ana genişletmeleri uygulanmamış. Hedef, oyun oynamayı oyun geliştirmeye dönüştürmek; gereksiz uzun diyalog veya ders ekranları eklemek değil.

### WORLD 1-1: FİKİR (30–50 sn hedef)
Güvenli başlangıç alanında yürü, zıpla, blokla etkileş; ardından ilk düşman. Terminal: “Oyuncu ne yaptığında kazanır?” Bayrak veya üç yıldız + çıkış. Seçeneklerin görsel önizlemesi. Fikir kartuşu seçilen kazanma kuralını gösterir. Yanlış cevap yok; oyuncu kendi tasarım kararını verir. Çıkış koşulu mevcut gibi korunur.

### WORLD 1-2: TASARIM (35–60 sn hedef)
Tasarımcı iki rota önerir: düz, güvenli rota / yükselen platform rotası. Piksel sanatçısı gündüz/gece önizlemesi sunar. Yazılımcı hedef kuralını kısa görsel mantık şemasında gösterir. Üç NPC ile konuşma ve tema seçimi korunur; rota feature flag açıldığında ek zorunlu seçim olur. Son kararlar HUD ve kartuşta görünür. NPC etkileşimi yakınında zorunlu düşman riski olmasın.

### WORLD 1-3: KOD + TEST (45–75 sn hedef)
Mevcut iki kod parçası → köprü, üçüncü parça → kapı dağılımı korunur. Onar butonu yerine güvenli koşul seçimi: “2 parça varsa köprüyü etkinleştir”; “3 parça varsa kapıyı aç”. Yanlış seçim can kaybettirmez; kısa geri bildirim verir. Doğru seçim gerçek collision grid'i değiştirir. İsteğe bağlı test düzeneği: kapı koşulu eksik yıldızla açılıyor mu? Oyuncu yanlış kuralı teşhis edip düzeltir. Gerçek eval veya kullanıcı kodu çalıştırma yok. TEST modülü yalnız gerçek test parkuru ve kurallar sağlandığında kazanılır.

### FINAL WORLD: GAME READY (30–50 sn hedef)
Kartuş özeti: hedef, tema, rota, modüller. İki tema × iki hedef × iki rota = 8 kombinasyon. İki gerçek tile/entity şablonu; her biri küçük/büyük karakter, yıldız toplama ve çıkış açısından test edilecek. Rota B sadece kozmetik değil, gerçek geometri değişikliği. Kazanma kuralları ayrıdır. Sonuç ekranı skor, süre, modüller, tema ve rotayı gösterir. “Mikro oyunu tekrar oyna”, “Yeni tasarım dene”, “Macera baştan”, “Müracaat bilgileri” ayrı eylemler. Oyun başarısı gerçek etkinlik kabulü değildir.

### Uygulama kuralları
`MicroConfig` sürümlü veri modeli: theme, goal, route. Mevcut 4 kombinasyon geriye uyumlu varsayılan rota ile korunur. Rota flag kapalıyken eski davranış aynı. Level builder deterministic; yıldızlar ulaşılabilir; checkpoint her rota için güvenli. Tasarım seçimi yapılmadan final yok; hatalı konfigürasyon default ile sessizce başarı üretmesin. Şimdilik 81 kombinasyon, procedural random harita, ayrı motor, hesap sistemi, sunucu leaderboard ekleme. Önce 8 güvenli varyasyon.

## 6. Ek özellikler (öncelikli sıra)

1. Kısa etkileşimli öğretici ve kolay mod: sınırsız deneme veya daha yumuşak düşme cezası; normal mod aynı. Görev kuralları değişmez.
2. Yerel checkpoint/save: sürümlü küçük state, yeniden başlatma onayı, bozuk storage toleransı. Set'leri JSON serileştir; skor/coin tekrar ödülü yok.
3. Mikro oyun konfigürasyonu paylaşımı: doğrulanmış sürümlü parametre veya seed; yalnız izinli enum; kişisel bilgi yok. Paylaşılan oyunun tamamlanması ana eğitim macerası başarısı gibi sayılmaz.
4. Gamepad desteği: oyun odaklı poll, dead-zone, disconnect ve aynı klavye/dokunma state modeli.
5. Game Lab: ayrı isteğe bağlı bölüm düzenleyici; hazır güvenli tile şablonları ve test modu. Etkinlik öncesi zorunlu değil.
6. Kamp sonrası oyun vitrini: yalnız onaylı öğrenci projeleri ve izinli görseller. Harici oyunlar ayrı origin/sandbox; kullanıcı HTML/JS ana origin'de çalışmaz. Hesap veya öğrenci verisi toplama yok.

## 7. Ses ve performans

Master bus/compressor iyileştirmesi korunur. Ana tema 16×210 ms = 3,36 saniye, diğer parçalar da kısa. Özgün 30–60 saniyelik müzik, 8-bit pulse/triangle/noise karakteri, bölüm motifleri ve kısa başarı melodisi. AudioContext.currentTime look-ahead scheduler, crossfade ve yeniden kullanılabilir noise buffer; mute/hidden durumunda scheduler durur. Ses açıkken bile beklenmeyen yüksek ses yok. iOS sessiz mod davranışına ilişkin kullanıcı beklentisini gerçek cihazda doğrula. Fontları lisansla yerel barındırma ve görselleri optimize etme seçeneklerini ölçerek uygula.

## 8. Doğrulama planı / yayın kapısı

- npm ci, npm run verify; gerçek sonuç, test sayısı ve build boyutunu raporla. CI linki ve commit SHA kaydet.
- Playwright Chromium, WebKit, Firefox: intro/3 seçenek, tekrar intro, hash, HUD, klavye, pause/resume, dialog, game over ve sonuç. Mobile Safari fiziksel cihaz ve Android Chrome çoklu dokunma; 360/390/768/1440 px; portrait/landscape.
- 4 mevcut + feature flag açıkken 8 yeni konfigürasyon: tüm zorunlu görevler, küçük/büyük karakter, her yıldız, checkpoint, başarısız final, yanlış debug seçimi. E2E gerçek giriş kullanır, doğrudan state atlayarak geçmez.
- Performans: oyun başlamadan game chunk ağdan yüklenmemeli; ekran dışı, PAUSED, TITLE durumlarında oyun RAF 0; COMPLETE 4 sn içinde 0; geçişte tek loop. Lighthouse hedef Performance 95+, Accessibility 95+, SEO 100; LCP ≤2,5 sn, INP ≤200 ms, CLS ≤0,1 (hedef, ölçüm değil). Mobil ağ profili ve ölçüm koşullarını raporla.
- SEO: JS kapalı etkinlik verisi, tek H1, canonical, sitemap, robots, yapılandırılmış veri ve 404. OG 1200×630 onaylı sosyal görsel. Etkinlik bitiminde geçmiş etkinlik durumu; uydurma son müracaat tarihi yok.
- İçerik değişmezleri: 18–20 Aralık 2026, 48 saat, Mehmet Tuza Pakpen MTAL Pansiyonu, 28 erkek öğrenci kamp kontenjanı; çevrim içi eğitim tüm GençTEK öğrencilerine açık; müracaat okul GençTEK danışman öğretmenine. Bilinmeyen saat/tarih ve koşulları uydurma. Gerçek başvuru formu veya veri toplama yok.

## 9. AI Studio/Codex uygulama emri

Önce mevcut HEAD'i ve değişiklikleri oku; tamamlanan v3 maddelerini yeniden yazma. R-01..06 için reproducer/test yaz, yalnız doğrulanmış sorunları düzelt. Sonra UI/UX ve kısa öğretici/kolay mod. 8 kombinasyonlu oyun genişletmesini feature flag altında ayrı değişiklikte gerçekleştir. Etkinlik öncesi yalnız testleri geçen düşük riskli işleri canlıya al; büyük sanat/ses refactor ve Game Lab sonraki aşama. Her işte dosya değişikliği, gerçek test çıktısı, manuel test ihtiyacı, açık sorun, rollback yöntemi raporla. Onaysız deploy yapma.

## 10. Kaynak dosyaları

Güncel raw kökü: https://raw.githubusercontent.com/adeministratorr/Konya-GameJam-Web/refs/heads/main/
- `package.json`, `.github/workflows/ci.yml`, `README.md`, `firebase.json`, `vite.config.ts`
- `src/App.tsx`, `src/components/GameSection.tsx`, `src/components/BonusGame.tsx`, `src/components/IntroScreen.tsx`, `src/components/EventHero.tsx`
- `src/game/engine.ts`, `src/game/input.ts`, `src/game/audio.ts`, `src/game/microGame.ts`, `src/seo/staticPrerender.ts`, `public/sitemap.xml`

Bu aşamada kaynak kod değiştirilmedi; canlı site ile repo sürümü eşleşmesi ve testlerin başarılı çalıştığı teyit edilmedi. Öncelik ve senaryo süreleri öneridir; gerçek öğrenci playtest'i ile ayarlanmalıdır.
