# Geliştirme Sürecinde Kullanılan Promptlar

Bu belge, **GençTEK Konya — Dijital Oyun Tasarımı Eğitimi ve Konya Game Jam 2026** web sitesinin ve mini oyununun denetim, hata düzeltme, oyun genişletme ve içerik güncelleme süreçlerinde kullanılan kullanıcı promptlarını ve alınan netleştirme kararlarını şeffaflık ve yeniden üretilebilirlik amacıyla kronolojik olarak arşivler.

> **Not:** Bu dosya yalnızca mevcut geliştirme ve denetim oturumunda verilen gerçek kullanıcı promptlarını içerir; önceki ilk kurulum oturumuna ait sohbet kayıtları bu oturum geçmişinde yer almadığından buraya eklenmemiştir. Ekli denetim ve bilgi belgeleri depoda `public/assets/aistudio/` altında saklanmakta olup `firebase.json` ile canlı yayın (`dist/`) dışında tutulur.

---

## İlgili Referans Belgeler (Depo İçi)

- `public/assets/aistudio/Genctek_Konya_GameJam_2026_Etkinlik_Bilgileri_Guncel_3529fd1c.md` — Doğrulanmış etkinlik bilgi notu
- `public/assets/aistudio/Konya_GameJam_Web_Denetim_ve_Gelistirme_Plani_v3_2fdbf32c.md` — v3 Teknik Denetim ve Geliştirme Planı (TECH-01..09)
- `public/assets/aistudio/Konya_GameJam_Denetim_v4_Kalan_Gelistirmeler_4ba8063a.md` — v4 Kalan Geliştirmeler, Regresyonlar (R-01..06), Kolay Mod ve 8 Kombinasyon Planı

---

## Kronolojik Prompt Kaydı

### 1. v3 Teknik Denetim ve Geliştirme Planı Uygulaması (TECH-01..09)
**Ek:** `Konya_GameJam_Web_Denetim_ve_Gelistirme_Plani_v3.md`

> Bu belgeyi mevcut repo ile birlikte ver. İlk önce git status, mevcut commit SHA, README, kaynak dosyalar, lockfile, gerçek event data ve mevcut UI'yi kontrol et. Branch oluştur; kullanıcı değişikliklerini silme. Önce var olan davranışları testle güvence altına al. Her iş paketini küçük, geri alınabilir değişiklikler halinde uygula. Aynı anda tasarım, oyun motoru ve hosting mimarisini baştan yazma. Önce TECH-01..04, sonra TECH-05..09. Onaylı logo ve etkinlik içeriği değişiklikleri ayrı diff'te tutulmalı.
>
> Her faz için: (1) neyin değiştiği, (2) ilgili dosya/commit, (3) çalıştırılan komutlar ve gerçek çıktı özeti, (4) ekran görüntüsü/ölçüm, (5) kalan riskler. Oyun genişletmesini flag ile uygula; eski 4 kombinasyon bozulursa geri al. Yeni rota/mekaniklerin tümü deterministik ve test edilmiş olmalı. Sahte demo, placeholder, yanlış etkinlik verisi, kişisel veri toplayan form, gereksiz Gemini API veya yeni backend yok. Orijinal Nintendo asset/müzik kopyalama yok. Firebase canlı deploy yalnızca açık onayla; önce local/preview test. Son raporda testleri PASS / FAIL / NOT RUN olarak ayır. Eksikleri gizleme.

---

### 2. Mobil Joystick ve Zıplama Kontrolü İyileştirmesi

> joystick'te aşığıyı iptal et. Zıplamayı da joystickten ayarla

---

### 3. Oyun Bitiş Ekranından Bölüm Geçişi Düzeltmesi

> oyun bittikten sonra etkinliği keşfet veya müracat bilgilerine tıklayınca arkaplanda ilgili yer açılıyor ancak ekran kaybolmuyor.

---

### 4. v4 Kalan Geliştirmeler, R-01..06, Kolay Mod/Öğretici ve 8 Kombinasyon Genişletmesi
**Ek:** `Konya_GameJam_Denetim_v4_Kalan_Gelistirmeler.md`

> Önce mevcut HEAD'i ve değişiklikleri oku; tamamlanan v3 maddelerini yeniden yazma. R-01..06 için reproducer/test yaz, yalnız doğrulanmış sorunları düzelt. Sonra UI/UX ve kısa öğretici/kolay mod. 8 kombinasyonlu oyun genişletmesini feature flag altında ayrı değişiklikte gerçekleştir. Etkinlik öncesi yalnız testleri geçen düşük riskli işleri canlıya al; büyük sanat/ses refactor ve Game Lab sonraki aşama. Her işte dosya değişikliği, gerçek test çıktısı, manuel test ihtiyacı, açık sorun, rollback yöntemi raporla. Onaysız deploy yapma.

**Netleştirme Kararları:**
- **8 kombinasyonlu rota genişletmesi feature flag davranışı:** Varsayılan kapalı, env veya URL bayrağı ile açılır.
- **Kolay Mod ve kısa öğretici:** Sınırsız deneme, yumuşak checkpoint dönüşü ve kısa öğretici.
- **Firebase Hosting 404 ve CSP:** Özel `404.html` ekle, CSP'yi Report-Only tut.
- **Tur kapsamı:** Yalnız R-01..06, UI/UX, kolay mod ve 8 kombinasyon.

---

### 5. Kamp Öğrenci Kontenjanı Güncellemesi

> öğrenci kontenjanımız 30 oldu

---

### 6. Açılış Ekranı Üst HUD Tarih ve Etiket Güncellemesi

> Giriş ekranındaki DEC 2026 tarihini de 18 - 20 DEC 2026 olarak değiştirsek mi?

> Tarih'i değiştirdiğimiz yerdeki TARİH yazısını da DATE mi yapsak?

---

### 7. Çevrim İçi Eğitim Takvimi, Microsoft Teams Katılımı ve QR Kod Entegrasyonu
**Ek:** Çevrim içi eğitim QR kodu görseli

> Çevrimiçi Eğitim Tarihleri:
> 9 - 13 Aralık 2026 Çarşamba
> 19:30 - 22:30
> *(İlk Microsoft Teams toplantı bağlantısı; bkz. adım 9'da `https://meb.ai/7bLHFH` ile değiştirildi.)*

**Netleştirme Kararları:**
- **Tarih ve gün ifadesi:** `9–13 Aralık 2026 (Çarşamba–Pazar), 19:30–22:30`
- **Yerleşim:** Eğitimde QR ve buton, Hero ve SSS'de özet
- **Katılım kartı araçları:** Teams'e Katıl butonu, QR kod ve bağlantıyı kopyala

---

### 8. İlk Açılış Ekranı ve Hero Üst Alanı Eğitim Duyuru Şeridi

> ilk açılış sayfasında ve Hero kısmında da vermeyelim mi bilgiyi

**Netleştirme Kararları:**
- **İlk açılış ekranı:** Tarih, saat ve doğrudan Teams'e Katıl şeridi
- **Hero bölümü:** Üstte eğitim duyuru şeridi ve Teams'e Katıl butonu

---

### 9. Güncel Toplantı Bağlantısı ve QR Kod Değişikliği
**Ek:** Yeni QR kodu görseli (`/assets/aistudio/image_d5a77e20.png`)

> https://meb.ai/7bLHFH yeni toplantı linki ve qr kodu

> eskileri değişecek.

---

### 10. Kullanılan Promptların Depoya Eklenmesi

> Kullanılan promptları da github'a koyalım.
