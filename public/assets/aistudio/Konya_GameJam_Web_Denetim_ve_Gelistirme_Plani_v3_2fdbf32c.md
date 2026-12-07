# GençTEK Konya Game Jam 2026
## Uygulama denetimi, UI/UX ve oyun tasarımı geliştirme planı

**Sürüm:** 3.0 · **Tarih:** 8 Aralık 2026 · **Tür:** Mevcut projeyi geliştirme şartnamesi

**Canlı site:** https://konyagamejam.web.app/  
**Kaynak depo:** https://github.com/adeministratorr/Konya-GameJam-Web  
**Referans:** `Genctek_Konya_GameJam_2026_Google_AI_Studio_Master_Prompt_v2.md` (7 Aralık 2026).

> Bu belge önceki üretim planının yerine sıfırdan bir site yaptırmak için değil, mevcut React/Vite ve Canvas 2D uygulamasını kontrollü biçimde geliştirmek için hazırlanmıştır. Etkinlik bilgilerinin doğruluğu, erişilebilirliği ve çalışan oyunun korunması yeni özelliklerden önce gelir.

## 1. Yönetici özeti

Google AI Studio ilk planın ana konseptini başarılı biçimde uygulamış. NES dönemini çağrıştıran açılış, kaydırılan oyun dünyası, ses motoru, merkezi etkinlik verisi ve dört modüllü mini oyun yalnızca bir tasarım maketi olarak kalmamış; kaynak kodda somut karşılıkları bulunuyor. Vite/React ile özel Canvas motoru seçimi bu büyüklükteki proje için yeterli. Phaser, Next.js veya yeni bir backend'e geçiş gerekli değil.

Bununla birlikte üretim seviyesinde doğrulanması gereken işler var. Özellikle oyunun görünür değilken de çizim döngüsünü sürdürmesi, sabit isimli varlıkların uzun süre önbelleğe alınması, açılışta ses tercihinin ayrıştırılması, klavye odağı ve otomatik test eksikliği önem taşıyor. Görsel sonuç, ses kalitesi, gerçek mobil oynanabilirlik ve tüm seviyelerin tamamlanabilirliği etkileşimli tarayıcıyla ölçülmedi. README'de bildirilmiş derleme/tip kontrolü ile bağımsız olarak çalıştırılmış testleri birbirinden ayır.

**Tasarım kararı:** Ana deneyim korunacak. En büyük yaratıcı iyileştirme, oyuncunun yalnızca bir platform macerasını bitirmesi değil, kendi oyununda anlamlı bir tasarım kararı vermesi, bu kararı test etmesi ve bitmiş oyununu görmesi olacak. Konya'ya özgü sanat yönetimi, kontrol hissi, daha iyi final ve erişilebilir bilgi mimarisi bu hedefe hizmet edecek.

## 2. İlk plan ne ölçüde uygulanmış?

Durumlar: **Mevcut** = kaynakta karşılığı görüldü, testin geçtiği anlamına gelmez; **Kısmi** = temel karşılık var ama kapsam/kalite eksik veya riskli; **Test gerekli** = çalıştırmadan doğrulanamaz; **Yeni** = v3 önerisi.

| İlk planın gereksinimi | Değerlendirme | Kanıt / sonraki iş |
|---|---|---|
| 1985 NES atmosferi, WORLD 1-1 — KONYA | Mevcut | `IntroScreen`, `PixelArt`, `renderer`, tema CSS; gerçek ekran görüntüsüyle sanat tutarlılığı denetlenmeli. |
| PRESS P TO START, P/Enter/dokunma, CRT boot | Mevcut / test gerekli | Intro 280 ms boot, 880 ms geçiş; tekrarlı tetikleme koruması. Mobilde ilk ekran ve focus test edilmeli. |
| Sessiz başlatma ve doğrudan giriş | Kısmi | `triggerStart(skipAudio)` var; global ses kilidi açma davranışıyla birlikte denetlenmeli. Geçişte müzik otomatik açılmamalı. |
| Oturum içi tekrar intro yok, deep-link atlama | Mevcut | `App.tsx` sessionStorage ve hash kontrolü. Hash hedefinin gerçekten odaklanması ayrıca test edilmeli. |
| Site kartuşunun scroll ile tamamlanması | Mevcut | `App.tsx` IntersectionObserver ile dört kartuş aşaması; eşzamanlı girişlerde kararlılığı test edilmeli. |
| TRAINING / GAME JAM / PLAY / NEXT WORLD ayrımı | Mevcut | Bölüm bileşenleri ve scroll state. Oyun içi WORLD numaralarıyla karıştırılmamalı. |
| Etkinlik verileri, doğru müracaat yöntemi | Mevcut | `src/data/event.ts` ve README. Hero ipuçları ve metadata gibi sabit tekrarlar azaltılmalı. |
| Eğitimin herkese açık olması / kamp 28 erkek öğrenci | Mevcut | Repo içeriğiyle uyumlu; tüm sayfa CTA ve metadata eşleşmeleri test edilmeli. |
| Onaylı paydaş logoları, doğru roller | Mevcut / test gerekli | Yerel logo yolları ve Partners bileşeni; logo kaynak dosyaları, boşluk ve kontrast gözle kontrol edilmeli. |
| Site bilgilerine oyun oynamadan erişim | Mevcut / test gerekli | Bağımsız bölümler var. Intro, klavye ve expanded mode'un engel olmadığı doğrulanmalı. |
| WORLD 1-1: fikir ve hedef seçimi | Mevcut | Soru bloğuyla fikir modülü, bayrak/yıldız terminali. Kararın görünür etkisini erkene al. |
| WORLD 1-2: üç NPC ve tema seçimi | Mevcut | Tasarımcı, sanatçı, yazılımcı; gündüz/gece terminali. NPC'lere küçük görev eklenebilir. |
| WORLD 1-3: kod parçaları, köprü, kapı ve test | Mevcut | Harita ve terminal mantığı mevcut; onarımlar fiziksel geometriyi değiştirmeyi hedefliyor. Geçiş koşulları ve softlock testi şart. |
| FINAL WORLD: çalışan mikro oyun | Mevcut | `microGame.ts` gerçek bölüm tanımlıyor. Dört kombinasyonun geometrisi aynı, hedef ve tema değişiyor. Tamamlanabilirlik henüz bağımsız doğrulanmadı. |
| Modüller, skor, can, checkpoint, pause, retry | Mevcut / test gerekli | Engine ve questState; yeni güç mantarı ve düşmanlar için regresyon testleri eklenmeli. |
| Mobil çoklu dokunma | Mevcut / test gerekli | Joystick, jump pointer, expanded mode ve touch temizliği var. iOS/Android gerçek cihaz denetimi gerekli. |
| Coyote time, jump buffer, fixed timestep | Mevcut / test gerekli | Fizik modülü ve 60 Hz döngü; zıplama erişilebilirliği ölçülmeli. |
| Özgün 8-bit ses / mute / tercih kalıcılığı | Mevcut / kısmi | Web Audio sentezi; kısa müzik döngüleri, tetikleme ve sekme geçişi denetlenmeli. |
| Reduced motion, erişilebilir klavye, odak | Kısmi | Bazı altyapılar var; modal focus trap, oyun dışına çıkış ve Canvas'a alternatif deneyim güçlendirilmeli. |
| Ekran dışı animasyon ve render durdurma | Kısmi | IntersectionObserver oyunu duraklatıyor; engine RAF çizimi sürüyor. |
| SEO, Event JSON-LD, prerender | Kısmi | Meta altyapısı var; başlangıç HTML'i içerik taşımıyor, gerçek statik içerik ve sitemap öneriliyor. |
| Build, lint, manuel test listesi, asset envanteri | Kısmi | README'de kayıt var; `lint` yalnızca tip kontrolü, otomatik test komutları yok. |

### AI Studio'nun eklediği yararlı özellikler

Güç mantarıyla büyüme, düşman üzerine zıplayarak etkisizleştirme, güç kaybederek hasar absorbe etme, mobil joystick/expanded mode, hero soru bloğundan dönüşümlü ipucu ve animasyonlar. Bunlar retro hissi destekliyor. Ancak büyüme hitbox'ı veya düşmanlar eğitim görevini engellememeli. Düşman ve güçlendirme tasarımları özgün olmalı; tanınmış bir oyunun sprite veya müziğini kopyalama.

### Karar: Neyi değiştirmemeli?

- Ana slogan: **Bu kez oyunu oynayan değil, tasarlayan sen ol!**
- NES benzeri oyun kartuşu konsepti, piksel estetiği, P ile açılış, özgün ses motoru.
- HTML içerik ile gerçek oyunun birbirinden bağımsız erişilebilirliği.
- FİKİR / TASARIM / KOD / TEST modülleri, gerçek oynanabilir final, Türkçe anlatım.
- Merkezi etkinlik verisi, mevcut React/TypeScript/Vite/Firebase mimarisi, onaylı logolar.

## 3. Değiştirilemeyecek etkinlik kuralları

- Yürüten ekip GençTEK Konya. Eğitim ve mentörlük: Konya Teknik Üniversitesi Dijital Oyun Tasarımı Topluluğu.
- Çevrim içi dijital oyun tasarımı ve yazılım eğitimleri **tüm GençTEK öğrencilerine açık**, kontenjan sınırsız.
- Konya Game Jam kampı **18–20 Aralık 2026**, 48 saat, yüz yüze ve konaklamalı; **Mehmet Tuza Pakpen MTAL Pansiyonu**, **28 erkek öğrenci**.
- **Müracaatlar öğrencilerin kendi okullarındaki GençTEK danışman öğretmenlerine yapılacaktır.** Site formu, otomatik kayıt, onay, ödeme, uydurma telefon, okul listesi veya başvuru bağlantısı oluşturma.
- Kurumsal paydaşlar: Konya İl Millî Eğitim Müdürlüğü, Konya Teknik Üniversitesi, MEB Yenilik ve Eğitim Teknolojileri Genel Müdürlüğü (YEĞİTEK). Onaylı varlıkları koru; yeni logo üretme. Güncel paydaş rolleri ve resmî yazımlar etkinlik sahibinin verisine tabi.
- TEKNO-SEL ve EğitiJAM/EĞİTİJAMe yarışma hedefleri/fırsatlarıdır; kesin katılım/başarı vaadi verme. Resmî yazımı güncel onaylı kaynaktan doğrula.
- Eğitim saati/platformu, son müracaat tarihi, seçim ölçütü ve saatlik kamp programı açıklanmadan eklenmeyecek. Oyun içindeki 0→12→24→36→48 saat gerçek kamp programı değildir.
- `applicationMethod: school_genctek_advisor`, `applicationDeadline: null`, `applicationUrl: null`, `collectPersonalData: false` korunacak.
- Yayımlanmamış öğrenci isimleri, fotoğrafları, oyunları, başarıları veya jüri sonuçları gerçekmiş gibi gösterilmeyecek.

## 4. UI/UX geliştirme şartnamesi

### 4.1 Kullanıcı yolculukları

| Ziyaretçi | İlk 10–20 saniyedeki ihtiyaç | Önerilen yol |
|---|---|---|
| Öğrenci | Nedir? Katılabilir miyim? | Hero → eğitim/kamp ayrımı → müracaat → isterse oyun |
| Danışman öğretmen | Kimler, nerede, ne zaman? | Müracaat bağlantısı → doğrulanmış bilgiler ve SSS |
| Veli | Yer, konaklama, kontenjan | Kamp bilgi kartı → SSS; bilinmeyen güvenlik/izin detayları uydurulmaz |
| Oyun meraklısı | Hızlıca oynamak | PLAY → kontrol eğitimi → görevler → oyun sonucu → etkinlik bilgileri |
| Tekrar gelen | İstediği içeriğe doğrudan erişmek | Intro yok → deep-link / menü / güncel duyuru |

### 4.2 Açılış ekranı — title screen

Özgün NES hissi korunmalı, ancak mobil ve erişilebilir alternatif daha anlaşılır olmalı.

```text
GENÇTEK KONYA      WORLD 1-1      JAM 48H

              [ONAYLI GAME JAM LOGOSU]
                 18–20 ARALIK 2026

              ▶ PRESS P TO START
             P / Enter / ekrana dokun

       [Sesli başlat]   [Sessiz başlat]
               Doğrudan siteye geç
```

- İlk ziyaret için kısa CRT boot; flash/strobe yok. Yatay pixel-wipe ve cartridge insert animasyonu 0.6–1.2 sn içinde biter. Reduced-motion için anlık veya sade geçiş.
- Sesli başlatma, sessiz başlatma ve doğrudan geçiş ayrı niyetlerdir. Doğrudan geçişte başlangıç melodisi veya arka plan müziği tetiklenmemeli. Sonraki ses kontrolü açıkça kullanıcı tarafından değiştirilir. İlk tıklama otomatik ses başlatma gerekçesi değildir.
- Logo gerçek dosya, başlık canlı metin; mobilde güvenli alan, `100dvh` ve gerektiğinde scroll. Intro açıkken arka içerik odaklanamaz (`inert`); modal focus trap ve Escape; kapanınca ana başlığa odak aktar.
- Deep-link intro'yu atlar; tekrar oynatma menü/footer üzerinden mümkündür. Kullanıcı siteye ulaşmak için mini oyun oynamaz.

### 4.3 Hero ve mobil üst menü

Öncelik: etkinlik adı, slogan, tarih, yer, kontenjan ve müracaat. Dekoratif soru bloğu ikincil.

```text
[GENÇTEK KONYA] [Ses] [Menü]
[KONYA GAME JAM 2026 LOGOSU]
Bu kez oyunu oynayan değil, tasarlayan sen ol!
[18–20 Aralık] [48 saat]
[Mehmet Tuza Pakpen MTAL Pansiyonu]
[Kamp: 28 erkek öğrenci]
Çevrim içi eğitim: tüm GençTEK öğrencilerine açık.
[Etkinliği keşfet]  [Mini oyunu oyna]
[Müracaat bilgileri →]
```

- Başvuru/katılım yönlendirmesi ilk mobil ekranda veya ilk kısa kaydırmada okunmalı. Hero metninin uzun kısmı aşağı taşınabilir; bu bir tasarım önerisidir, mevcut ekranın taşması ölçülmedi.
- Mobil menü kısa ve açık: Etkinlik, Eğitim, Kamp, Mini oyun, Müracaat, SSS; Paydaşlar erişilebilir. Sticky HUD içerik veya focus halkasını örtmesin; `scroll-margin-top` kullan.
- Ana CTA'lar gerçek link/button. Question block sürpriz içerik sağlar, zorunlu bilgileri saklamaz. İpucu metinleri `EVENT_DATA` üzerinden türetilir.
- Kamp ve eğitim için ayrı kartlar; özellikle 28 kişilik kontenjan yanlışlıkla çevrim içi eğitime taşınmasın.
- Uzun metin için okunur mono/gövde fontu; piksel fontu kısa başlıklarda. Türkçe glifleri fallback ile tek tek kontrol et. Mobil gövde hedefi en az 16 px; dokunma hedefi tercihen 44–48 px. WCAG 2.2 AA kontrast, görünür odak, 200% zoom ve reflow testi.

### 4.4 Sanat yönetimi: Konya kartuşu

Tasarım sadece Super Mario çağrışımı yapan rastgele borular ve bloklardan ibaret kalmasın. Özgün karakter: sırt çantası/oyun kartuşu taşıyan genç geliştirici, renk kodlu takım üyeleri, glitch/bug düşmanları. Power-up isteğe bağlı; mantar yerine ileride özgün `ENERJİ MODÜLÜ` veya `DEBUG KALKANI` tasarımı düşünülebilir. Mevcut mekanik bozulmadan sprite değiştirilebilir.

| Bölüm | Atmosfer | İşlevsel dekor |
|---|---|---|
| Hero / Overworld | Gökyüzü, piksel Konya silüeti, sıcak tuğla | Question block: 4 doğrulanmış bilgi |
| TRAINING | Açık mavi/yeşil, okul ve atölye | Fikir kartuşu, terminal pencereleri |
| GAME JAM | Gece veya yeraltı, devre/tuğla | Fikir→takım→tasarım→kod→test şeridi |
| PLAY | Arcade konsolu, okunur HUD | Gerçek oyun ve kontrol kılavuzu |
| NEXT WORLD | Bayrak, özgün kartuş kapıları | Yarışma hedeflerine yönlendirme |
| Müracaat | Aydınlık okul atölyesi | Danışman öğretmene ulaşma adımları |
| Paydaşlar | Açık krem, sade ve kurumsal | Onaylı logo ve rol; piksel filtre yok |

Konya öğelerini dekoratif, telifsiz/özgün biçimde kullan: Alaeddin Tepesi çevresini çağrıştıran topoğrafya, Selçuklu mimarisi motifleri, şehir silüeti. Bunlar gerçek konum haritası değildir. GençTEK logosunu değiştirme veya kurum logosuna yeni sembol ekleme. Yeni piksel sprite'ları 16/32 tile tabanına hizala; integer-scale mümkün olduğunda, `image-rendering: pixelated`; kurumsal logolar ve metin bu filtreye tabi değil.

Ana palet: #6488FF, #B94C20, #FFD34E, #43A047, #243F89, #141426, #FFF1C1. Renk yalnızca atmosfer ve yardımcı anlam taşır; contrast gerçek metin/zemin çiftine göre ayarlanır. CRT çizgileri ana içerik üzerinde düşük yoğunlukta, kapatılabilir.

### 4.5 Dünya haritası ve mikro etkileşimler

Site haritası TRAINING → GAME JAM → PLAY → NEXT WORLD olarak kalmalı. Oyun haritası ayrı WORLD 1-1 / 1-2 / 1-3 / FINAL WORLD. Bilgi düğümleri kilitlenmez. Aktif site bölümü scroll sırasında kararlı biçimde işaretlenir (`aria-current`); kartuş ilerlemesi simgesel, oyun puanı değildir. NPC dekorları gezinmeyi kapatmasın. Parallax, coin dönüşü, karakter yürüyüşü, boru geçişi yalnız görünürken; reduced-motion ve sekme gizlenmesi kuralları.

Müracaat bölümünde metin tek bakışta anlaşılır. Üç adım: okul danışman öğretmenine ulaş → katılmak istediğini bildir → ayrıntıları öğretmeninle takip et. Gerçek başvuru işlemi simüle edilmez.

## 5. Oyun senaryosu denetimi

Mevcut senaryo tematik olarak güçlü: fikir edin, takım kur, kodu topla, hata gider, mikro oyunu bitir. `levels.ts`, `engine.ts` ve `microGame.ts` bu yapıyı gerçekten kodluyor. Birçok tanıtım sitesindeki amaçsız coin toplama oyunundan daha anlamlı.

Asıl eksik, oyuncunun yaratıcı rolünün sığ kalması. Fikir bloğuyla modül otomatik kazanılıyor; hedef terminali iki seçenekli. Takım aşamasında üç NPC konuşması ve renk paleti seçimi var; bu seçimler oyuncunun kendi oyunundaki bölüm tasarımını derinleştirmiyor. Debug Dungeon fiziksel köprü/kapı onarımıyla iyi bir görsel metafor sunuyor fakat kod parçalarını toplamak tek başına algoritma kurmak anlamına gelmiyor. Finalde aynı 56×14 tile düzeni kullanılıyor, gündüz/gece görseli ve bayrak/yıldız hedefi değişiyor. Dört varyant ilk planı karşılıyor; ancak yorumlanmış `guaranteed` ifadesi test sonucu değildir.

Eklenen düşman, mantar ve büyüme mekaniği oyunu daha eğlenceli yapabilir. Buna karşılık ilk öğretici bölümde veya takım NPC'lerinin bulunduğu yerde sürekli hasar almak, yeni başlayan öğrencinin öğrenme hedefini gölgeleyebilir. Zorunlu görev alanlarını güvenli tut; riskli rotalar bonus coin için isteğe bağlı olsun. Büyük karakterin dar geçitlerde sıkışması ve güçlendirme sonrası checkpoint durumları test edilmeli.

## 6. Önerilen yeni oyun senaryosu — GAME JAM QUEST: BUILD YOUR GAME

**Korunacak resmî oyun başlığı:** GENÇTEK: GAME JAM QUEST — THE 48-HOUR CHALLENGE. `BUILD YOUR GAME` bu sürümün anlatı odağı/alt etiketi olabilir.

**Logline:** Boş bir oyun kartuşuyla yola çıkan genç geliştirici, 48 saatin temsili dört üretim aşamasında kendi oyununu tasarlar, hatalarını düzeltir, test eder ve gerçekten oynanabilir bir oyun kartuşu olarak tamamlar.

Ana rota hedefi 2–4 dakika (yeni görevlerle 3–5 dakika tasarım hedefi; playtest ile ayarla). İsteğe bağlı görevler ve tekrar oynama daha uzun olabilir. Gerçek süre limiti yok; 48H yalnızca temsili üretim ilerlemesi. Dört modül tamamlanmadan üretim finali açılmaz. Oyuncu başarısı kamp seçimi veya resmî yarışma derecesi değildir.

| Aşama | Oyuncunun kararı / eylemi | Öğrenme kazanımı | Gözle görülen sonuç |
|---|---|---|---|
| WORLD 1-1 — LEARN THE GAME | Yürü, zıpla, soru bloğu; hedef seç ve küçük hedef önizlemesini gör | Bir oyun hedefi ve kazanma kuralı belirlemek | Kartuşta FİKİR modülü, seçilen hedef ikonuyla |
| WORLD 1-2 — BUILD YOUR TEAM | Üç NPC ile çalış; tema ve (v3 genişletme) bölüm rotası seç | Roller, sanat yönetimi, bölüm düzeni | Kartuşta TASARIM, iki küçük bölüm önizlemesi |
| WORLD 1-3 — DEBUG DUNGEON | Kod parçaları + basit kural seçimi; köprü/kapıyı onar | Koşul, eylem, hata ve test ilişkisi | Harita geometrisi değişir, KOD; testten sonra TEST |
| FINAL WORLD — GAME READY | Kartuşu konsola tak; kendi tasarladığı mini seviyeyi tamamla | Prototip, test ve yayınlama | Oynanabilir kartuş, tasarım özeti, tekrar dene/paylaş |

### 6.1 Açılış — boş kartuş

2–4 saniyelik, atlanabilir kısa animasyon. Karakter boş kartuşla atölye kapısına gelir. Mentor NPC: “Bir oyunun ilk adımı bir fikir. Kendi oyununu hazırlamaya başlayalım.” Dört modül HUD'da boş. `OYUNA BAŞLA`, `KONTROLLER`, `KOLAY MOD`, `ETKİNLİK BİLGİLERİ`. Hiçbiri gerçek müracaat değildir.

### 6.2 WORLD 1-1 — Fikir ve oyun kuralı (30–50 sn)

İlk güvenli zeminde yön tuşu / joystick görseli, sonra zıplama hedefi, ardından soru bloğu. İlk düşman ancak hareket ve zıplama öğrenildikten sonra; tehlikesiz alternatif geçiş bulunur. Blok fikri keşfettirir; terminalde iki kazanma kuralı seçilir. FİKİR modülünün tamamlanması seçilen hedefle birlikte görünür, mevcut kayıtlarla uyumlu geçiş yapılır.

Terminal metni: “Oyuncu ne yaptığında kazanacak?” Seçenek 1: Bayrağa ulaş. Seçenek 2: Üç yıldız topla ve çıkışa ulaş. Her seçeneğin küçük gerçek kurallı önizlemesi (statik piksel şema + metin) gösterilir. Seçimden sonra HUD simgesi güncellenir. Çıkış kilidinde eksik görev ve yön göster.

### 6.3 WORLD 1-2 — Takım ve bölüm tasarımı (35–60 sn)

Mevcut üç NPC korunur, konuşmalar 1–2 kısa cümleyi geçmez. Üçüyle konuşmak bir takım listesi işaretler, ancak tasarım kararı oyuncuya aittir:

- Tasarımcı: “Oyuncunun yolu okunaklı olmalı. Düz rota mı, yükselen platformlar mı?” İki güvenli rotadan birini seçtir (v3 genişletme).
- Piksel sanatçısı: “Aynı oyun farklı atmosferlerde farklı hissettirir.” Gündüz/gece tema seçimi; aynı küçük sahnenin iki paletli önizlemesi.
- Yazılımcı: “Kuralları çalışan sisteme dönüştürürüm.” Seçilen kazanma kuralının kısa şeması: `hedefe_ulaştı → kazan` veya `yıldız == 3 VE çıkışta → kazan`.

NPC'lerin etrafındaki zorunlu etkileşim alanları tehlikesiz. Takım kartları HUD'da 0/3→3/3. Yanlış seçim yok; çıkışa kadar değiştirilebilir. Tasarım modülünü tüm zorunlu görevler tamamlanınca ver. Rota seçimi ilk v3 oyun sürümünde isteğe bağlı özellik bayrağıyla eklenebilir.

### 6.4 WORLD 1-3 — Gerçek debug (45–75 sn)

Önceki planın köprü ve kapı onarımı korunur. Terminali sadece “Onar” butonu olmaktan çıkarıp anlamlı, fakat kısa bir kural seçimine dönüştür:

1. Köprü terminali: iki kod parçası hazır olunca `köprü_hazır ise → köprüyü etkinleştir` mantığını göster. Oyuncu doğru davranışı seçer: “Köprüyü oluştur” / “Oyuncuyu başa döndür”. Hatalı seçim can kaybettirmez; “Boşluğu kapatmak için köprü bloklarını etkinleştir.” ipucu verir. Doğru seçim gerçekten collision grid'i günceller.
2. Kapı terminali: “3 kod parçası toplandıysa kapıyı aç.” Oyuncu koşulu seçer. Yanlış seçenek güvenli hata mesajı; doğru seçenek kapının fiziksel bloklarını kaldırır.
3. Test parkuru: test bayrağından önce bir güvenli kontrol noktası. Bir doğrulama kartı göster: “Hareket / geçit / hedef kontrol edildi.” Test modülü parkur tamamlanmadan kazanılmaz.

Köprü ve kapı onarımı için mevcut kod parçası dağılımını koru. İki parça köprüden önce, üçüncü parça köprüden sonra; kapıdan önce erişilebilir. Her konfigürasyonda zorunlu öğe erişilebilirliği fizik simülasyonuyla kontrol edilmeli. Hata, AI tarafından rastgele üretilen kod değil; önceden tasarlanmış kurallar ve güvenli seçimler. Eval veya gerçek kod çalıştırma yok.

### 6.5 FINAL WORLD — üretilen oyun (30–50 sn)

Oyuncu bitmiş kartuşu konsola takmadan önce tasarım özeti göster: hedef, tema, rota, dört modül, test durumu. “Bu oyunu senin seçimlerin oluşturdu.” Tek tıkla oyna. Dört modül ve geçerli konfigürasyon yoksa final açılmasın.

**Aşama 1:** Mevcut dört kombinasyonun tamamını test et ve koru. **Aşama 2:** İki doğrulanmış rota ekle; iki tema × iki hedef × iki rota = 8 oyun konfigürasyonu. Rota A düz ve düşük riskli, rota B yükselen platformlu ama normal zıplama fiziğiyle erişilebilir. Tema paleti değişir, hedef gerçekten kazanma kuralını değiştirir, rota gerçek tile/entity düzenini değiştirir. Yıldızların konumu rotaya uyarlanır; hiçbir zorunlu yıldız çukurda/duvarda değildir. Zorluk seçimi ayrıca asist parametresi olarak kalabilir; başlangıçta 81 kombinasyonla kapsamı büyütme.

Final sonucu yalnızca gerçek kazanma koşulu sağlandığında göster:

```text
GAME READY!
[Özgün piksel kartuşu]
Tasarımın: GECE · 3 YILDIZ · YÜKSELEN ROTA
FİKİR ✓  TASARIM ✓  KOD ✓  TEST ✓
Süre: 03:12  |  Skor: 850  (örnek değerler; canlı state'ten üret)
[Oyunu tekrar oyna] [Yeni tasarım dene]
[Etkinliği keşfet] [Müracaat bilgileri]
```

“Yeni tasarım dene” önceki kararları değiştirerek mikro oyun oluşturur; eğitim macerasını yeniden oynamak ayrı seçenek. Sonuçta başarısız final `GAME READY` göstermemeli. Kalıcı başarı kartı ve paylaşılabilir oyun bağlantısı sonraki fazda. Başarılı final ile gerçek etkinlik katılımı ayrımını kısa cümleyle belirt.

### 6.6 Oyun dengesi ve kontrol hissi

- Girdi gecikmesini azalt; mevcut 60 Hz fixed timestep, coyote time ve jump buffer korunur. Kamera önden oyuncuya alan açar; platform kenarları okunur; hareket/ivme/jump-height mevcut değerler ölçülerek ayarlanır.
- 3 can normal mod; kolay modda sınırsız deneme veya checkpoint'ten can eksiltmeden dönüş, daha geniş etkileşim alanı ve ipuçları. Kolay modda öğrenme görevleri yine gerekli.
- Güçlendirme yalnız bonus avantaj; zorunlu sıçrama veya kapı büyüklüğe bağlı değil. Hitbox değişiminde tavana gömülmeme; güç kaybı sonrası invulnerability; aynı coin/modülden tekrar puan alınmaması. Düşmanlar, checkpoint ve güçlendirmelerden skor üretirken farming/regresyon kontrolü.
- Çukur ve düşman teması görsel/sesli feedback verir. Öğretici ve NPC etkileşimleri sırasında zaman/physics durur. Oyun duraklatılırsa ses, zaman ve hareket birlikte durur. Sekme/odak kaybında otomatik duraklat, kullanıcı yeniden başlatmadan hareket etme.
- Mobil joystick + zıplama + etkileşim ayrı pointer ID ile çalışır; `pointercancel`, `lostpointercapture`, `blur`, orientation ve visibility durumlarında temizlenir. Expanded mode gerçek veya CSS fullscreen olabilir; iOS güvenli alanlarını ve geri çıkışı denetle. Sayfanın geri kalanında touch-action: none kullanma.
- Klavye: ok/A-D, Space/W/yukarı, E, P, R, Esc. Oyun odak dışındayken sayfa tuşlarına karışma. R için onay ve iptal sonrası doğru focus/phase dönüşü. Ekran okuyuculara sürekli skor güncellemelerini okutma; önemli görev olaylarını `aria-live=polite` ile seyrek bildir. Canvas'a alternatif olarak aynı fikri öğreten metin tabanlı görev akışı sonraki aşamada.

## 7. Ek özelliklerin önceliği

| Özellik | Değer | Öncelik / sınır |
|---|---|---|
| Görev yönü ve eksik modül ipucu | Softlock algısını azaltır | P0, özellikle ilk oyun |
| Kolay mod ve kısa öğretici | Daha fazla öğrencinin bitirmesi | P1 |
| 2 gerçek rota / 8 varyant | Üretim hissini güçlendirir | P1, mevcut 4 varyant geçmeden başlamaz |
| Debug kural seçimi | Kodlama kavramı öğretir | P1; yalnız hazır seçenekler |
| Bölüm checkpoint kaydı ve devam | Mobil kesintilerde rahatlık | P1; v2'de yalnız rekor/tercih vardı, bu yeni kapsam |
| Kartuş özeti, yeniden tasarlama | Finalin hatırlanabilirliği | P1 |
| Gamepad API | Retro konsol hissi | P2; klavye/touch alternatifi |
| Yerel paylaşılabilir tasarım kodu | Kişisel veri olmadan arkadaşla oynama | P2; URL doğrulaması ve sürümleme |
| 3. tema (atölye), ek hedef, mekanik | Çeşitlilik | P2; sadece bitirilebilir yeni şablonlarla |
| Basit görsel bölüm düzenleyici | Gerçek üretim deneyi | P3; ana oyundan bağımsız Game Lab |
| Öğrenci oyun vitrini | Kamp sonrası kalıcı değer | P3; onaylı içerik, güvenli sandbox |

Yerel checkpoint: `schemaVersion`, `levelId`, modüller, seçimler, checkpoint ID, skor, can, süre gibi gerekli alanları sınırlı bir JSON'da sakla; Set alanlarını array olarak serileştir ve doğrula. Fizik gövdesinin rastgele ara koordinatını geri yükleme. Sürüm uyumsuz/bozuk veride güvenli başlangıç, “Kaydı sil” seçeneği. Kişisel veri veya cihaz kimliği yok. Paylaşım kodu yalnız izinli konfigürasyon enum değerleri ve versiyon içerir; arbitrary URL, HTML veya JS çalıştırmaz. Seed kullanılırsa aynı sürüm + aynı seed aynı level üretmeli; her seed test edilmiş şablon kısıtlarını korumalı.

## 8. Teknik sorunlar ve çözüm şartları

| ID | Öncelik | Dosya / bulgu | Yapılacak | Kabul kriteri |
|---|---|---|---|---|
| TECH-01 | P0 | `App.tsx`, `BonusGame.tsx`, `engine.ts`: eager import/mount, constructor RAF başlatıyor; görünürlük sadece pause/engagement | Statik title/poster; oyun kodunu dinamik import; görünürlük ve phase bazlı idempotent `startLoop/stopLoop`; resume'da accumulator/time reset; paused render on demand | İlk yüklemede engine yok; oyun dışında sürekli RAF çizimi 0; görünürlük/resume çift döngü veya fizik sıçraması üretmez |
| TECH-02 | P0 | `firebase.json`: tüm `/assets/**` immutable 1 yıl | Hash'li build assetlerini ayrı yola al veya tüm statik public dosyalara revizyonlu isim; sabit logolarda revalidate/kısa cache | Güncellenen logo hard-refresh olmadan makul sürede görünür; hash'li JS/CSS uzun cache |
| TECH-03 | P0 | `IntroScreen.tsx`, `audio.ts`, `App.tsx`: sesli start/skip ile global gesture unlock birlikte ele alınmalı | Açık ses niyeti, tek audio state; timer cleanup; mute preference; oyun müziği site müziğini devralır | İlk jest öncesi ses yok; sessiz/geçiş hiçbir ses başlatmaz; mute kalıcı; çift müzik yok |
| TECH-04 | P0 | Oyun fizik ve geçişler | Unit/otomatik e2e; tüm 4 kombinasyon + büyük/küçük player; zorunlu objeler, çıkış guard'ları, checkpoint | Her kombinasyon kazanılabilir; dört modül yoksa final kapalı; 0 can başarı değil; softlock yok |
| TECH-05 | P1 | `IntroScreen`, `BonusGame`, `input.ts`: modal/odak ve global handler riskleri | `inert`, focus trap/restore, editable/control target guard; oyun engaged/focused state; dialog Escape; R onay; gamepad focus | Tab intro dışına çıkmaz; oyun dışında ok/Space normal çalışır; oyun çıkınca scroll ve focus geri gelir |
| TECH-06 | P1 | `EventHero.tsx`: `useMemo(..., [])` ve sabit BLOCK_TIPS | Merkezi veri; İstanbul takvim günü durumu, gün değişiminde ve visibility dönüşünde güncelle | 17/18/20/21 Aralık ve yıl sınırı unit testleri; açıklanmamış saat yok |
| TECH-07 | P1 | `index.html`, `main.tsx`: CSR shell | Prerender/SSG ile bilgi HTML'i; metadata ve Event JSON-LD tek data modelinden üret | JS kapalıyken tarih, yer, kamp/eğitim ve müracaat okunur; JS açıkken hydration hatası yok |
| TECH-08 | P1 | `package.json`: lint = tsc, test script yok | `typecheck`, gerçek ESLint, Vitest, Playwright, axe, Lighthouse CI; CI'da npm ci + build | Başarısız test merge'i durdurur; README gerçek komut/Node engine gereksinimi gösterir |
| TECH-09 | P1 | Canvas desteklenmeme/storage hatası | Error boundary, poster ve metin alternatif; storage try/catch; giriş/çıkış cleanup | Canvas yoksa site/etkinlik bilgileri çalışır, oyuna açıklayıcı fallback |
| TECH-10 | P2 | `BonusGame.tsx` 1161, `engine.ts` 958 satır (inceleme anı) | Önce test, sonra HUD/controls/dialog/lifecycle ve görev/transition/physics modüllerini küçük PR'larla ayır | Davranış regresyonu yok; tek sorumluluk; gereksiz framework yok |
| TECH-11 | P2 | `audio.ts`: kısa chiptune döngüleri | Özgün 30–60 sn ana müzik; farklı motifler, audio-clock look-ahead, master gain, crossfade, buffer reuse | Görünürlük/track geçişinde çakışma yok; ses kapalıyken gereksiz scheduling yok; ses clip yapmaz |
| TECH-12 | P2 | Assets ve fontlar | Kullanılmayan üretim dokümanlarını public dışına taşı; optimize edilmiş görseller, yerel lisanslı fontlar, manifest; onaylı logo orijinalini arşivle | Türkçe glifler, font fallback, görsel boyutları; lisans envanteri ve build boyutu ölçümü |

Güvenlik: public repo ve build içinde API key/özel doküman/kişisel bilgi araması; `npm audit` ve lockfile incelemesi. Bu statik uygulama için Gemini API veya Firebase veritabanı gerekmiyor. Firebase security headers (CSP önce Report-Only/preview, sonra uygun policy; nosniff, referrer policy) eklerken mevcut ses/font/canvas davranışı test edilmeli. Hiçbir gerçek deploy işlemi izinsiz yapılmasın.

## 9. SEO, paylaşım ve etkinlik yaşam döngüsü

- Ana sayfanın mevcut tek sayfalık oyunlaştırılmış deneyimi koru. Önce Vite ile statik ön üretim; yeni framework'e geçme. Açılış overlay'i bilgi HTML'inin indekslenmesini engellemez; JS kapalıysa overlay gösterilmez.
- `title`, description, canonical ve OG/Twitter metadata `event.ts` üzerinden oluşturulsun; özel 1200×630 sosyal görsel (onaylı logo, tarih, yer, etkinlik adı). Mümkünse öğrenci görseli yerine özgün piksel kompozisyonu.
- `robots.txt`, gerçek canonical URL'leri içeren `sitemap.xml`, geçerli 404. Yalnız hash tabanlı bölümler varsa sahte ayrı sayfa URL'lerini sitemap'e yazma. İhtiyaç halinde `/egitim/`, `/game-jam/2026/`, `/muracaat/`, `/oyun/`, `/sss/` ayrı anlamlı statik sayfalar; birbirini kopyalayan zayıf sayfalar oluşturma. `/llms.txt` opsiyonel, SEO garantisi değildir.
- Kamp için ayrı `Event` yapılandırılmış verisi; eğitim zaman/konum belirsizse uygun şekilde ayrı ve eksik bilgileri uydurmadan temsil et. Google Rich Results Test; zengin sonuç görünümü garantisi yok. Etkinlikte açıklanmamış başlangıç saatini gece yarısı olarak sunma. `Europe/Istanbul` takvim tarihine göre kalan gün hesabı.
- 18 Aralık öncesi duyuru ve müracaat yönlendirmesi; 18–20 Aralık kamp durumu; 21 Aralık ve sonrası geçmiş etkinlik/arşiv görünümü. Müracaat son tarihi açıklanmadıysa otomatik olarak “başvurular açık/kapalı” iddiası üretme. Resmî durum ayrı onaylı alanla yönetilsin.
- Duyuru eklemek için isteğe bağlı `announcements` veri alanı: yayın tarihi, metin, doğrulanmış URL (nullable), görünürlük. Boşsa bölüm gizlenir. Sahte geri sayım, canlı yarışma skoru veya gerçek olmayan katılımcı listesi yok.

## 10. Kamp sonrası: kalıcı Game Jam platformu

Etkinlik bitince ana siteyi çöpe atma. `2026` arşivi, onaylı oyun vitrini, eğitim materyalleri, galeri ve TEKNO-SEL/EğitiJAM yönlendirmeleri. Şimdilik boş durumlar veya kapalı feature flag yeterli. Oyun kartı alanları: oyun adı, kısa amaç, tür, ekran görüntüsü, platform, onaylı takım adı, oynama ve izinli kaynak bağlantısı. Öğrenci adı/fotoğrafı yayınlamak için kurum ve gerekli izinlerin doğrulanması. Haricî oyunları ayrı origin/sandbox ile çalıştır; iframe izinlerini kısıtla; kullanıcı tarafından gönderilen HTML/JS ana origin'de çalışmasın. Yükleme sistemi ve öğrenci hesabı bu sürüme dahil değil.

## 11. Uygulama sırası

| Faz | İş paketi | Bitti sayılma koşulu |
|---|---|---|
| A — Yayın güvenliği | P0: TECH-01..04; etkinlik verisi denetimi; test baseline | Dört mevcut mikro oyun akışı test edilmiş; intro/mute/cache/RAF sorunları düzeltilmiş; preview build |
| B — UX ve erişilebilirlik | TECH-05..09, mobil hero, menü, doğru odak, SEO, güncel içerik | 360–1440 px kontrolü; klavye/telefon; JS'siz içerik; resmî veri tutarlı |
| C — Oyun senaryosu | Öğretici/kolay mod, NPC görevleri, debug kuralı, 2 rota ve final kartuş | Mevcut modüller korunur; 8 konfigürasyon test edilir; 3–5 dk playtest hedefi |
| D — Sanat ve ses | Özgün Konya piksel seti, chiptune varyasyonları, performance tuning | Onaylı logo korunur; ses/animasyon azaltılabilir; perf regresyonu yok |
| E — Etkinlik sonrası | Oyun vitrini, onaylı duyurular ve arşiv, paylaşım kodu, Game Lab | Gerçek onaylı içerik; güvenlik ve kişisel veri kontrolleri |

**Etkinlik öncesi tercih:** Önce A+B. C fazının kısa öğretici ve kolay mod gibi düşük riskli parçaları testle eklenebilir; iki rota ve debug değişimi feature flag arkasında ve ancak e2e geçerse açılmalı. D ve E, sürüm riskine göre sonraya bırakılabilir. Bu sıra benim önerimdir; kullanıcıdan ayrıca bir teslim tarihi/ekip kapasitesi alınmadı.

## 12. Test matrisi ve ölçülebilir kabul kriterleri

### 12.1 Tarayıcı / cihaz

- Playwright Chromium, Firefox, WebKit; masaüstü 1440×900, 1280×720, tablet 768 px; mobil 360×800, 390×844 ve yatay mobil. Playwright WebKit, gerçek iOS Safari cihaz testinin yerine geçmez.
- Gerçek Android Chrome ve iOS Safari: iki parmak eşzamanlı yön+zıplama, safe-area, orientation, scroll/expanded mode, ses kilidi, arka plan ve geri dönüş. Düşük donanımda CPU/pil örneklemesi.
- Reduced-motion, klavye ile tüm sayfa, ekran okuyucu, 200% zoom, yüksek kontrast; axe otomasyonu + manuel kontrol. Oyun görsel olduğu için Canvas'a erişilebilir bilgi alternatifi, açıklamalı kontroller ve kolay mod.

### 12.2 Zorunlu otomasyon senaryoları

| Test ID | Senaryo | Beklenen |
|---|---|---|
| T01 | Yeni oturum, intro P/Enter/touch, arka arkaya start | Tek geçiş, doğru focus, konsol hatası yok |
| T02 | Sessiz başlat, doğrudan geç, hash, yeniden intro | Ses niyeti doğru; doğrudan hedef erişilir |
| T03 | Intro ve oyun dialogu Tab/Escape, R iptal | Focus tuzağı doğru; iptalde normal durum |
| T04 | Oyun odak dışı, Space/ok, sayfa scroll | Oyun girdi yakalamaz |
| T05 | Yön+zıplama iki parmak, pointercancel, blur | Takılı girdi yok; dönünce güvenli pause |
| T06 | Fikir/hedef, 3 NPC, tema, kod 2+1, onarım | Modüller sırasıyla kazanılır; geometri gerçekten değişir |
| T07 | Dört modül eksik, erken çıkış | Final açılmaz; anlaşılır ipucu |
| T08 | 4 mevcut (sonra 8) mikro varyantın gerçek oynanışı | Bayrak/yıldız koşulu doğru; bitirilebilir |
| T09 | Hasar, güçlenme, küçülme, çukur, checkpoint, 0 can | Hitbox güvenli; modül korunur; çift puan yok; GAME OVER doğru |
| T10 | Scroll offscreen, sekme gizleme, expanded mode | Fizik/çizim/ses niyete uygun durur; RAF çoğalmaz |
| T11 | 17/18/20/21 Aralık, İstanbul gece yarısı | Takvim günü ve arşiv durumu doğru; uydurma saat yok |
| T12 | Müracaat bağlantılarının tümü, data snapshot | Danışman öğretmeni metni tek kaynak; yanlış tarih/kontenjan yok |
| T13 | JS kapalı, deep link, 404, sitemap, OG | Etkinlik metni okunur; doğru canonical/HTTP davranışı |
| T14 | Bozuk storage, Canvas yok, ses yok | Bilgi sitesi çalışır, açıklayıcı fallback |
| T15 | Build, typecheck, ESLint, test, asset lisansı | Komutlar geçer; manuel testler ayrıca belirtilir |

Test edilebilirlik: engine state'i için production'da açık bırakılmayan test hook veya dependency injection kullan; salt state değiştirerek “oynanabilirlik” testi geçmiş sayma. Gerçek hareket/girdi ile seviyeyi tamamlama testini ayrıca çalıştır. Tile erişilebilirlik analizini gerçek fizik adımıyla doğrula, özellikle büyümüş karakter ve köprü/kapı geçişlerinde. Test runner yoksa ilgili testi `NOT RUN` işaretle.

### 12.3 Performans bütçeleri (hedef, mevcut ölçüm değil)

- LCP ≤ 2.5 sn, INP ≤ 200 ms, CLS ≤ 0.1; saha verisi varsa 75. yüzdelik. Laboratuvar Lighthouse ayrı, gerçek saha ölçümü ayrı raporlanır.
- Mobil Lighthouse Performance ≥ 90 (95 hedef), Accessibility ≥ 95, SEO ≥ 95 (100 hedef); skor tek başına erişilebilirlik kanıtı değil.
- Oyun başlatılmadan oyun motoru ve ses track verileri gereksiz yüklenmesin; ilk bundle ve medya bütçesi baseline ölçümünden sonra belirlenip regresyon sınırı konulsun. Hedef ilk sıkıştırılmış JS yaklaşık ≤ 200 KB; ölçümle gerekçeli istisna olabilir.
- Ekran dışı oyun Canvas çizimi 0 FPS; aktif hedef 60 Hz fizik, gerçek cihazda kararlı frame time. Görünmeyen CSS animasyonları ve ses scheduling durdurulsun. Render/Paint kayıtlarını karşılaştır.
- 0 yatay taşma, 0 uncaught exception, 0 bozuk yerel varlık/link, tüm zorunlu oyun varyantlarında geçiş başarısı.

## 13. AI Studio / Codex uygulama talimatı

Bu belgeyi mevcut repo ile birlikte ver. İlk önce `git status`, mevcut commit SHA, README, kaynak dosyalar, lockfile, gerçek event data ve mevcut UI'yi kontrol et. Branch oluştur; kullanıcı değişikliklerini silme. Önce var olan davranışları testle güvence altına al. Her iş paketini küçük, geri alınabilir değişiklikler halinde uygula. Aynı anda tasarım, oyun motoru ve hosting mimarisini baştan yazma. Önce TECH-01..04, sonra TECH-05..09. Onaylı logo ve etkinlik içeriği değişiklikleri ayrı diff'te tutulmalı.

Her faz için: (1) neyin değiştiği, (2) ilgili dosya/commit, (3) çalıştırılan komutlar ve gerçek çıktı özeti, (4) ekran görüntüsü/ölçüm, (5) kalan riskler. Oyun genişletmesini flag ile uygula; eski 4 kombinasyon bozulursa geri al. Yeni rota/mekaniklerin tümü deterministik ve test edilmiş olmalı. Sahte demo, placeholder, yanlış etkinlik verisi, kişisel veri toplayan form, gereksiz Gemini API veya yeni backend yok. Orijinal Nintendo asset/müzik kopyalama yok. Firebase canlı deploy yalnızca açık onayla; önce local/preview test. Son raporda testleri PASS / FAIL / NOT RUN olarak ayır. Eksikleri gizleme.

## 14. İnceleme kaynakları ve sınırlar

- Önceki üretim talimatı: `Genctek_Konya_GameJam_2026_Google_AI_Studio_Master_Prompt_v2.md`, 7 Aralık 2026, özellikle bölümler 2–10 (kullanıcının önceki dosyası).
- Canlı site: https://konyagamejam.web.app/ (8 Aralık 2026; HTML başlığı erişilebilir, interaktif tarayıcı yürütülmedi).
- GitHub README ve repo ağacı: https://github.com/adeministratorr/Konya-GameJam-Web (8 Aralık 2026, main görünümü; sabit commit SHA doğrulanmadı).
- Uygulama: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/src/App.tsx
- Intro: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/src/components/IntroScreen.tsx
- Hero: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/src/components/EventHero.tsx
- Oyun arayüzü: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/src/components/BonusGame.tsx
- Oyun motoru: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/src/game/engine.ts
- Seviyeler: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/src/game/levels.ts
- Mikro oyun: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/src/game/microGame.ts
- Girdi: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/src/game/input.ts
- Ses: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/src/game/audio.ts
- Etkinlik verisi: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/src/data/event.ts
- Hosting: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/firebase.json
- Komutlar: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/package.json
- SEO: https://github.com/adeministratorr/Konya-GameJam-Web/blob/main/index.html

Kaynak incelemesi ile doğrulanabilen bulgular ve öneriler ayrılmıştır. Canlı ekran görüntüsü, gerçek ses dinleme, donanım/cihaz testi, npm build/audit, Playwright, Lighthouse, tüm varyantların uçtan uca oynanması bu incelemede yapılmadı; mevcut dağıtımın main branch ile birebir eşleştiği doğrulanmadı. Repo üzerinde değişiklik veya deploy yapılmadı. Yeni oyun senaryosu, rota seçimi, kolay mod, Konya silüeti ve paylaşım özellikleri bu belgenin önerileridir; mevcut uygulamada varmış gibi değerlendirilmemelidir.
