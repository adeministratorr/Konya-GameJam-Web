# Google AI Studio ile Sıfırdan Site Yapım Rehberi ve Ana Promptlar

Bu rehber, **GençTEK Konya — Dijital Oyun Tasarımı Eğitimi ve Konya Game Jam 2026** web sitesini ve oynanabilir 8-bit mini oyununu, bu depodaki referans belgeleri ve görselleri kullanarak **Google AI Studio (Build)** üzerinde **0'dan adım adım** nasıl oluşturabileceğinizi öğrenci ve danışman öğretmenler için sade bir dille anlatır.

> **Nasıl kullanılır?** Aşağıdaki adımları sırayla uygulayın. Her adımda önce **hangi dosyaları AI Studio'ya yükleyeceğinizi**, ardından **kopyalayıp yapıştıracağınız promptu** ve son olarak **adımın doğru çalıştığını nasıl kontrol edeceğinizi** bulacaksınız.

---

## 1. Başlamadan Önce: Depodan Hangi Dosyaları Hazırlamalısın?

Google AI Studio'da sıfırdan başlamadan önce bu GitHub deposunu bilgisayarınıza indirin (**Code → Download ZIP** veya `git clone`) ve aşağıdaki dosyaları elinizin altında hazır tutun:

| Dosya / Klasör | Ne İşe Yarar? | Hangi Adımda Yüklenir? |
| :--- | :--- | :--- |
| `public/assets/aistudio/Genctek_Konya_GameJam_2026_Etkinlik_Bilgileri_Guncel_3529fd1c.md` | Etkinliğin temel kuralları, paydaşları, kamp yeri ve danışman öğretmen müracaat kuralı | **Adım 1** (Sıfırdan kurulum) |
| `public/assets/logos/konya-game-jam-logo.png` | Ana Konya Game Jam 2026 logosu | **Adım 1** |
| `public/assets/aistudio/image_56bc7c33.png`, `image_06e85f7f.png`, `image_5afeae43.png`, `image_3a376c5c.png`, `image_9f9565fb.png`, `image_9aab23a4.png`, `image_8de18ed7.png`, `image_f89b5fa4.png` | Onaylı kurum, okul, topluluk ve yarışma logoları | **Adım 1** |
| `public/assets/aistudio/image_d5a77e20.png` | Güncel Microsoft Teams çevrim içi eğitim QR kodu (`https://meb.ai/7bLHFH`) | **Adım 1** (veya sonradan değişirse **Adım 4**) |
| `public/assets/aistudio/Konya_GameJam_Web_Denetim_ve_Gelistirme_Plani_v3_2fdbf32c.md` | v3 teknik kalite, oyun motoru güvenliği, test ve SEO planı (`TECH-01..09`) | **Adım 2** |
| `public/assets/aistudio/Konya_GameJam_Denetim_v4_Kalan_Gelistirmeler_4ba8063a.md` | v4 regresyon testleri (`R-01..06`), Kolay Mod, öğretici ve 8 kombinasyon planı | **Adım 3** |

> **Önemli Bilgi Notu:** `Genctek_Konya_GameJam_2026_Etkinlik_Bilgileri_Guncel_3529fd1c.md` dosyası 7 Aralık tarihli ilk duyuruyu içerdiği için içinde eski `28 erkek öğrenci` ifadesi ve "eğitim tarihleri açıklanmadı" notu bulunur. Aşağıdaki **Adım 1** başlangıç promptu bu eski bilgileri otomatik olarak güncel **`30 erkek öğrenci`** kontenjanı ve **`9–13 Aralık 2026 (Çarşamba–Pazar), 19:30–22:30, Microsoft Teams, https://meb.ai/7bLHFH`** bilgileriyle günceller.

---

## 2. Adım 1 — Google AI Studio'da Sıfırdan Siteyi ve Mini Oyunu Kurma

### Nasıl Başlarsın?
1. [Google AI Studio](https://aistudio.google.com/) hesabınızla giriş yapın ve **Build (Uygulama Oluştur)** bölümünü açın.
2. Mesaj kutusundaki **+** (dosya ekle) düğmesiyle şu dosyaları ekleyin:
   - `Genctek_Konya_GameJam_2026_Etkinlik_Bilgileri_Guncel_3529fd1c.md`
   - Ana etkinlik logosu (`konya-game-jam-logo.png`), onaylı kurum logoları ve güncel QR kodu (`image_d5a77e20.png`)
3. Aşağıdaki başlangıç promptunu eksiksiz kopyalayıp gönderin:

```text
Eklediğim etkinlik bilgi notu, onaylı logolar ve QR kod görselini kullanarak
"GençTEK Konya — Dijital Oyun Tasarımı Eğitimi ve Konya Game Jam 2026" için
React + TypeScript + Vite + Tailwind CSS tabanlı, 8-bit NES döneminden ilham alan
özgün piksel sanat tasarımlı bir tanıtım web sitesi ve tarayıcı içinde oynanabilir
Canvas 2D mini platform oyunu oluştur.

Temel kurallar ve güncel doğrulanmış etkinlik bilgileri:
- Tüm etkinlik verilerini tek bir merkezî dosyada (src/data/event.ts) tut; sahte demo,
  uydurma saatlik kamp programı, son başvuru tarihi veya kişisel veri toplayan başvuru
  formu ekleme.
- Müracaat metni sitedeki ilgili tüm noktalarda aynen şu şekilde geçsin:
  "Müracaatlar öğrencilerin kendi okullarındaki GençTEK danışman öğretmenlerine yapılacaktır."
- Çevrim içi eğitim (güncel bilgi): 9–13 Aralık 2026 (Çarşamba–Pazar), 19:30–22:30,
  Microsoft Teams, tüm GençTEK öğrencilerine açık ve kontenjan sınırı yok.
  Toplantı bağlantısı: https://meb.ai/7bLHFH
  QR kodu olarak eklediğim güncel QR görselini doğrudan kullan (yeniden üretme).
- 48 saatlik konaklamalı kamp (güncel bilgi): 18–20 Aralık 2026 (Cuma–Pazar),
  Mehmet Tuza Pakpen MTAL Pansiyonu, kontenjan 30 erkek öğrenci (eski belgedeki 28
  değil, 30 olacak). Kamp geri sayımı yalnızca Türkiye saat dilimine (Europe/Istanbul)
  göre tam takvim günü göstersin; açıklanmamış saat/dakika uydurmasın.
- Orijinal Nintendo/Mario görseli veya müziği kopyalama; tüm piksel sprite'lar ve
  Web Audio API 8-bit müzik/efektler proje için özgün üretilsin ve ilk kullanıcı
  etkileşimine kadar kesinlikle ses çalmasın.

Ekranlar ve kullanıcı deneyimi gereksinimleri:
1. İlk Açılış Ekranı (PRESS P TO START):
   - Üst HUD çubuğunda GENÇTEK KONYA | WORLD 1-1 | JAM 48H | DATE 18 - 20 DEC 2026
     bilgileri yer alsın.
   - Başlık plakasının altında kompakt bir Çevrim İçi Eğitim şeridi bulunsun:
     9–13 Aralık 2026 (Çarşamba–Pazar) · 19:30–22:30 ve yeni sekmede açılan
     "TEAMS İLE KATIL" bağlantısı.
   - Sesli Başlat, Sessiz Başlat ve Doğrudan Siteye Geç seçenekleri ile prefers-reduced-motion
     uyumu bulunsun.
2. Hero Bölümü:
   - En üstte dikkat çeken Çevrim İçi Eğitim duyuru şeridi (tarih, saat, Microsoft Teams,
     doğrudan "TEAMS İLE KATIL" butonu ve #training QR bölümüne inen "QR KOD & DETAY"
     bağlantısı) yer alsın.
   - Slogan ("Bu kez oyunu oynayan değil, tasarlayan sen ol!"), etkinlik özeti, danışman
     öğretmen müracaat bildirimi, etkileşimli "?" ipucu bloğu ve 4 sütunlu doğrulanmış
     özet şeridi bulunsun.
3. Çevrim İçi Eğitim Bölümü (#training):
   - Eğitim bilgileri kartı, doğrudan "TEAMS İLE KATIL" butonu, panoya "BAĞLANTIYI KOPYALA"
     düğmesi (erişilebilir durum mesajıyla) ve yüksek kontrastlı beyaz çerçeveli QR kod kartı
     yer alsın.
4. Kamp (#game-jam), Yarışma Hedefleri (TEKNO-SEL & EğitiJAM 2027), Müracaat (#muracaat),
   Kurumsal Paydaşlar (#paydaslar) ve SSS (#sss) bölümleri tek veri kaynağından beslensin.
5. Oynanabilir 8-Bit Mini Oyun (GENÇTEK: GAME JAM QUEST):
   - 4 bölümlü (WORLD 1-1, 1-2, 1-3 ve FINAL WORLD) Canvas 2D platform oyunu; oyuncunun
     seçtiği hedef (Bayrak / 3 Yıldız) ve tema (Gündüz / Gece) final mikro oyuna yansısın.
   - Mobil dokunmatik joystick'te aşağı yön iptal olsun; sağ/sol hareket ve yukarı
     yön/dokunmatik zıplama rahatça çalışsın.
   - Oyun bittikten sonra sonuç ekranındaki "Etkinliği Keşfet" veya "Müracaat Bilgileri"
     bağlantılarına tıklandığında tam ekran/oyun ekranı hemen kapansın ve kullanıcı
     sayfadaki ilgili bölüme doğrudan insin.
```

### Bu Adımın Başarılı Olduğunu Nasıl Anlarsın?
- Önizlemede açılış ekranı `DATE: 18 - 20 DEC 2026` ve çevrim içi eğitim şeridiyle açılır.
- Hero üstünde **Teams ile Katıl** (`https://meb.ai/7bLHFH`) ve **QR Kod & Detay** görünür; Çevrim İçi Eğitim bölümünde QR kod net ve taranabilir olur.
- Kamp kontenjanı her yerde **30 erkek öğrenci** olarak görünür ve sitede hiçbir başvuru formu yer almaz.
- Mini oyun açılır, mobil joystick ile sağ/sol + zıplama çalışır ve oyun bitiş ekranından sayfa bölümlerine geçişte oyun ekranı kapanır.

---

## 3. Adım 2 — Teknik Kalite, Test ve SEO Sertleştirmesi (v3 Planı)

Site görsel olarak çalıştıktan sonra oyun motorunu, ses yönetimini, erişilebilirliği, statik SEO'yu ve otomatik test altyapısını profesyonel düzeye taşımak için **v3 denetim belgesi** kullanılır.

### Bu Adımda Eklenecek Dosya
- `public/assets/aistudio/Konya_GameJam_Web_Denetim_ve_Gelistirme_Plani_v3_2fdbf32c.md`

### Kopyalanabilir Prompt

```text
Bu belgeyi mevcut repo ile birlikte ver. İlk önce git status, mevcut commit SHA, README,
kaynak dosyalar, lockfile, gerçek event data ve mevcut UI'yi kontrol et. Branch oluştur;
kullanıcı değişikliklerini silme. Önce var olan davranışları testle güvence altına al.
Her iş paketini küçük, geri alınabilir değişiklikler halinde uygula. Aynı anda tasarım,
oyun motoru ve hosting mimarisini baştan yazma. Önce TECH-01..04, sonra TECH-05..09.
Onaylı logo ve etkinlik içeriği değişiklikleri ayrı diff'te tutulmalı.

Her faz için: (1) neyin değiştiği, (2) ilgili dosya/commit, (3) çalıştırılan komutlar ve
gerçek çıktı özeti, (4) ekran görüntüsü/ölçüm, (5) kalan riskler. Oyun genişletmesini
flag ile uygula; eski 4 kombinasyon bozulursa geri al. Yeni rota/mekaniklerin tümü
deterministik ve test edilmiş olmalı. Sahte demo, placeholder, yanlış etkinlik verisi,
kişisel veri toplayan form, gereksiz Gemini API veya yeni backend yok. Orijinal Nintendo
asset/müzik kopyalama yok. Firebase canlı deploy yalnızca açık onayla; önce local/preview
test. Son raporda testleri PASS / FAIL / NOT RUN olarak ayır. Eksikleri gizleme.
```

### Bu Adımın Başarılı Olduğunu Nasıl Anlarsın?
- `npm run test` (Vitest), `npm run lint` (`tsc --noEmit` + `oxlint`) ve `npm run build` komutları hatasız geçer.
- Üretim derlemesinde (`dist/index.html`) JavaScript kapalıyken bile okunabilen etkinlik metinleri ve Schema.org JSON-LD (`Event`, `Course`, `FAQPage`) otomatik gömülü olur.

---

## 4. Adım 3 — Regresyon Düzeltmeleri, Kolay Mod/Öğretici ve 8 Kombinasyon (v4 Planı)

Öğrencilerin oyunu ilk denemede rahat oynayabilmesi (**Kolay Mod** ve **kısa öğretici**), kalan teknik kenar durumların (`R-01..06`) giderilmesi ve **8 kombinasyonlu rota genişletmesinin** güvenli feature flag arkasına alınması için **v4 belgesi** kullanılır.

### Bu Adımda Eklenecek Dosya
- `public/assets/aistudio/Konya_GameJam_Denetim_v4_Kalan_Gelistirmeler_4ba8063a.md`

### Kopyalanabilir Prompt

```text
Önce mevcut HEAD'i ve değişiklikleri oku; tamamlanan v3 maddelerini yeniden yazma.
R-01..06 için reproducer/test yaz, yalnız doğrulanmış sorunları düzelt. Sonra UI/UX
ve kısa öğretici/kolay mod. 8 kombinasyonlu oyun genişletmesini feature flag altında
ayrı değişiklikte gerçekleştir. Etkinlik öncesi yalnız testleri geçen düşük riskli
işleri canlıya al; büyük sanat/ses refactor ve Game Lab sonraki aşama. Her işte dosya
değişikliği, gerçek test çıktısı, manuel test ihtiyacı, açık sorun, rollback yöntemi
raporla. Onaysız deploy yapma.
```

### AI Studio Netleştirme Sorusu Sorarsa Seçilecek Kararlar
- **8 kombinasyonlu rota genişletmesi:** Varsayılan kapalı, ortam değişkeni (`VITE_`) veya URL bayrağı ile açılır.
- **Kolay Mod ve kısa öğretici:** Sınırsız deneme, yumuşak checkpoint dönüşü ve kısa öğretici.
- **Firebase Hosting 404 ve CSP:** Özel `404.html` ekle, CSP'yi `Report-Only` tut.
- **Tur kapsamı:** Yalnız `R-01..06`, UI/UX, kolay mod ve 8 kombinasyon.

### Bu Adımın Başarılı Olduğunu Nasıl Anlarsın?
- Oyunda **Kolay Mod** anahtarı ve ilk oynayanlar için kısa öğretici görünür; düşüldüğünde can bitmeden en yakın checkpoint'ten devam edilebilir.
- Özel `public/404.html` dosyası oluşur ve `firebase.json` üzerinde `Content-Security-Policy-Report-Only` başlığı tanımlıdır.
- Tüm otomatik testler (`npm run verify`) eksiksiz geçer.

---

## 5. Adım 4 (İsteğe Bağlı) — Toplantı Linki veya QR Kod Sonradan Değişirse

Etkinlik öncesinde çevrim içi eğitim bağlantısı, saat veya QR kodu değişirse yeni QR görselini mesaj kutusuna ekleyip tek bir kısa promptla sitenin her yerini (Açılış ekranı, Hero, Eğitim bölümü, kopyalama butonu, SEO ve testler) aynı anda güncelleyebilirsiniz:

```text
https://meb.ai/7bLHFH yeni toplantı linki ve ekteki yeni QR kodu ile eskileri
tamamen değiştir; ilgili tüm ekranları, statik SEO verilerini ve testleri güncelle.
```

---

## 6. Yayın Öncesi Kontrol Listesi, GitHub'a Aktarım ve Kendi Etkinliğine Uyarlama

### Öğrenci & Öğretmen Hızlı Kontrol Listesi
Canlıya almadan önce telefon ve bilgisayarda şu 6 maddeyi kontrol edin:
1. **QR Kodu Okut:** Eğitim bölümündeki QR kodu gerçek bir telefon kamerasıyla okutup doğru toplantı bağlantısına (`https://meb.ai/7bLHFH`) gittiğini doğrula.
2. **Bağlantıyı Kopyala:** "Bağlantıyı Kopyala" düğmesine basıp başka bir yere yapıştırarak adresin tam kopyalandığını kontrol et.
3. **Bilgi Tutarlılığı:** Açılış ekranı, Hero, Eğitim, Kamp ve SSS bölümlerinde tarih (`9–13 Aralık` eğitim / `18–20 Aralık` kamp), kontenjan (`30 erkek öğrenci`) ve okul danışman öğretmeni müracaat bilgisinin birbiriyle örtüştüğünü gör.
4. **Kişisel Veri Güvenliği:** Sitede ad-soyad, telefon veya e-posta toplayan hiçbir form olmadığını doğrula.
5. **Mobil Kullanım:** 360px genişliğinde bir telefon ekranında yatay taşma olmadığını ve mini oyundaki dokunmatik joystick/zıplama kontrollerinin rahat çalıştığını test et.
6. **Otomatik Doğrulama:** Bilgisayarında `npm run verify` komutunun (tip kontrolü + lint + 58 test + üretim derlemesi) sıfır hatayla tamamlandığını gör.

### GitHub'a Aktarım ve Firebase Hosting Yayını
- **GitHub:** Google AI Studio üst çubuğundaki **GitHub** bağlantısıyla projeyi doğrudan kendi GitHub deponuza aktarabilirsiniz. GitHub'da elle değişiklik yaptıysanız çakışma yaşamamak için yeni aktarım öncesi dosyaları eşitleyin.
- **Canlı Yayın:** `firebase login` ardından yalnızca onaylanmış sürümde `npm run deploy` komutuyla Firebase Hosting'e yayınlayın.

### Kendi Okulun veya Etkinliğin İçin Nasıl Uyarlarsın?
Bu yapıyı başka bir GençTEK etkinliğine, okul yarışmasına veya kulüp çalışmasına uyarlamak için tüm kodu yeniden yazmanıza gerek yoktur:
- `src/data/event.ts` dosyasındaki başlık, tarih, yer, kontenjan, paydaş ve SSS bilgilerini kendi etkinliğinize göre değiştirin.
- `public/assets/logos/` ve `public/assets/aistudio/` klasörlerindeki logoları ve QR görselini kendi onaylı görsellerinizle yenileyin.
- `npm run verify` çalıştırarak güncellenen bilgilerin testlerden ve derlemeden geçtiğini doğrulayın.
