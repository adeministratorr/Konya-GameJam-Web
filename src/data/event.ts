export interface StakeholderItem {
  id: string;
  name: string;
  shortName: string;
  role: string;
  logoPath: string | null;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface WorldNode {
  id: 'training' | 'game-jam' | 'play' | 'next-world';
  code: string;
  title: string;
  subtitle: string;
  href: string;
  cartridgeStage: 0 | 1 | 2 | 3;
  cartridgeLabel: string;
}

export interface LearningTheme {
  id: string;
  code: string;
  title: string;
  summary: string;
}

export interface WorkflowStep {
  id: string;
  stepNumber: string;
  label: string;
  detail: string;
}

export interface CompetitionTarget {
  id: string;
  code: string;
  name: string;
  logoPath?: string;
  description: string;
  note: string;
  officialUrl?: string;
  officialLinkLabel?: string;
  details?: { label: string; value: string }[];
}

export interface EventData {
  version: string;
  updatedAt: string;
  conceptTitle: string;
  eventLogoPath: string | null;
  eventName: string;
  shortTitle: string;
  slogan: string;
  creativeLine: string;
  organizer: string;
  trainingPartner: string;
  purpose: string;
  promoSummary: string;
  training: {
    title: string;
    format: string;
    provider: string;
    eligibility: string;
    quotaLabel: string;
    dates: string | null;
    hours: string | null;
    startDateIso: string | null;
    endDateIso: string | null;
    platform: string | null;
    meetingUrl: string | null;
    meetingId: string | null;
    meetingPasscode: string | null;
    qrCodePath: string | null;
    announcementFallback: string;
    themesNote: string;
    themes: LearningTheme[];
  };
  camp: {
    title: string;
    dateRangeText: string;
    startDateIso: string;
    endDateIso: string;
    daysOfWeek: string;
    durationHours: number;
    durationText: string;
    format: string;
    venue: string;
    venueShort: string;
    quotaCount: number;
    quotaText: string;
    hourlySchedule: null;
    scheduleNote: string;
    workflowNote: string;
    workflow: WorkflowStep[];
  };
  application: {
    applicationMethod: 'school_genctek_advisor';
    applicationDeadline: null;
    applicationUrl: null;
    collectPersonalData: false;
    heading: string;
    decorativeTag: string;
    officialStatement: string;
    subStatement: string;
    guidanceNote: string;
    steps: string[];
  };
  competitions: {
    heading: string;
    disclaimer: string;
    targets: CompetitionTarget[];
  };
  stakeholders: {
    primaryIdentity: StakeholderItem;
    trainingCommunity: StakeholderItem;
    institutionalPartners: StakeholderItem[];
    schoolContributors: StakeholderItem[];
    logoNote: string;
  };
  worldMap: WorldNode[];
  faq: FaqItem[];
  sourceNotice: string;
}

export const EVENT_DATA: EventData = {
  version: '2.0',
  updatedAt: '7 Aralık 2026',
  conceptTitle: 'WORLD 1-1 — KONYA',
  eventLogoPath: '/assets/logos/konya-game-jam-logo.png',
  eventName: 'Dijital Oyun Tasarımı Eğitimi ve Konya Game Jam 2026',
  shortTitle: 'GAME JAM 2026',
  slogan: 'Bu kez oyunu oynayan değil, tasarlayan sen ol!',
  creativeLine: 'Takımını Kur!',
  organizer: 'GençTEK Konya',
  trainingPartner: 'Konya Teknik Üniversitesi Dijital Oyun Tasarımı Topluluğu',
  purpose:
    'Öğrencilerin dijital oyun tasarımı ve yazılım becerilerini geliştirmeleri, takım hâlinde çalışarak fikirlerini çalışan dijital oyunlara dönüştürmeleri ve üretim sürecini deneyimlemeleri.',
  promoSummary:
    'GençTEK Konya olarak, Konya Teknik Üniversitesi Dijital Oyun Tasarımı Topluluğu iş birliğiyle 9–13 Aralık 2026 (19:30–22:30) tarihlerinde tüm GençTEK öğrencilerine açık çevrim içi dijital oyun tasarımı ve yazılım eğitimleri düzenliyoruz. Bu eğitimlerin ardından 18–20 Aralık 2026 tarihlerinde Mehmet Tuza Pakpen MTAL Pansiyonunda 30 erkek öğrencinin katılımıyla 48 saatlik konaklamalı Konya Game Jam kampını gerçekleştireceğiz. Kampta her takım kendi fikriyle özgün oyununu geliştirecek.',
  training: {
    title: 'Çevrim İçi Dijital Oyun Tasarımı ve Yazılım Eğitimleri',
    format: 'Çevrim içi eğitim ve mentörlük desteği',
    provider: 'Konya Teknik Üniversitesi Dijital Oyun Tasarımı Topluluğu',
    eligibility: 'Tüm GençTEK öğrencilerine açık',
    quotaLabel: 'Kontenjan sınırı yok',
    dates: '9–13 Aralık 2026 (Çarşamba–Pazar)',
    hours: '19:30–22:30',
    startDateIso: '2026-12-09',
    endDateIso: '2026-12-13',
    platform: 'Zoom',
    meetingUrl: 'https://us04web.zoom.us/j/77981732843?pwd=3Q5PkJL00PFmvpe2VLrjomKH2hLCnX.1',
    meetingId: '779 8173 2843',
    meetingPasscode: 'p93DY5',
    qrCodePath: null,
    announcementFallback: 'Ayrıntılar duyurulacaktır',
    themesNote:
      'Aşağıdaki başlıklar ilan edilmiş kesin müfredat değil, eğitim sürecinde ele alınması öngörülen genel öğrenme temalarıdır.',
    themes: [
      {
        id: 'idea',
        code: 'MOD-01',
        title: 'Oyun Fikri',
        summary: 'Temel oyun döngüsü, tema yorumlama ve oynanabilir küçük kapsam belirleme.',
      },
      {
        id: 'design',
        code: 'MOD-02',
        title: 'Oyun Tasarımı',
        summary: 'Bölüm akışı, oyuncu deneyimi, kural dengesi ve görsel iletişim.',
      },
      {
        id: 'code',
        code: 'MOD-03',
        title: 'Yazılım',
        summary: 'Karakter kontrolü, çarpışma mantığı, durum yönetimi ve temel oyun mekanikleri.',
      },
      {
        id: 'prototype',
        code: 'MOD-04',
        title: 'Prototip',
        summary: 'Fikri hızlıca oynanabilir bir sürüme dönüştürme ve takım içi görev paylaşımı.',
      },
      {
        id: 'test',
        code: 'MOD-05',
        title: 'Test',
        summary: 'Hata ayıklama, oynanabilirlik kontrolü ve sunuma hazır sürüm hazırlama.',
      },
    ],
  },
  camp: {
    title: 'Konya Game Jam 2026 — 48 Saatlik Kamp',
    dateRangeText: '18–20 Aralık 2026',
    startDateIso: '2026-12-18',
    endDateIso: '2026-12-20',
    daysOfWeek: 'Cuma–Pazar',
    durationHours: 48,
    durationText: '48 saat',
    format: 'Yüz yüze, konaklamalı kamp',
    venue: 'Mehmet Tuza Pakpen Mesleki ve Teknik Anadolu Lisesi (MTAL) Pansiyonu',
    venueShort: 'Mehmet Tuza Pakpen MTAL Pansiyonu',
    quotaCount: 30,
    quotaText: '30 erkek öğrenci',
    hourlySchedule: null,
    scheduleNote:
      'Ayrıntılı saatlik kamp programı ve katılımcı seçim ölçütleri henüz paylaşılmamıştır. Ayrıntılar duyurulacaktır.',
    workflowNote:
      'Aşağıdaki akış resmî saatlik kamp programı değil, 48 saatlik oyun üretiminin genel aşamalarını gösteren temsili süreçtir.',
    workflow: [
      { id: 'w1', stepNumber: '01', label: 'Fikir', detail: 'Tema ve ana mekanik seçimi' },
      { id: 'w2', stepNumber: '02', label: 'Takım', detail: 'Tasarım, görsel ve yazılım rolleri' },
      { id: 'w3', stepNumber: '03', label: 'Tasarım', detail: 'Bölüm haritası ve görsel dil' },
      { id: 'w4', stepNumber: '04', label: 'Kodlama', detail: 'Oynanabilir prototip geliştirme' },
      { id: 'w5', stepNumber: '05', label: 'Test', detail: 'Hata ayıklama ve oynanış dengesi' },
      { id: 'w6', stepNumber: '06', label: 'Oyun', detail: 'Çalışan dijital oyun sunumu' },
    ],
  },
  application: {
    applicationMethod: 'school_genctek_advisor',
    applicationDeadline: null,
    applicationUrl: null,
    collectPersonalData: false,
    heading: 'MÜRACAATLAR',
    decorativeTag: 'TALK TO YOUR MENTOR',
    officialStatement:
      'Müracaatlar öğrencilerin kendi okullarındaki GençTEK danışman öğretmenlerine yapılacaktır.',
    subStatement:
      'Çevrim içi eğitimler tüm GençTEK öğrencilerine açıktır. 48 saatlik konaklamalı kampın kontenjanı 30 erkek öğrencidir.',
    guidanceNote:
      'Bu adımlar bilgilendirme ve yönlendirme amaçlıdır; seçim, kabul veya kayıt garantisi oluşturmaz. Bu site üzerinden başvuru formu veya kişisel veri toplanmamaktadır.',
    steps: [
      'Okulundaki GençTEK danışman öğretmenine ulaş.',
      'Etkinliğe katılmak istediğini bildir.',
      'Eğitim ve kamp ayrıntılarını danışman öğretmeninle takip et.',
    ],
  },
  competitions: {
    heading: 'Yarışma Hedefleri',
    disclaimer:
      'Aşağıdaki yarışmalar, kamp ve eğitim sonrasında öğrencilerin değerlendirebileceği hedef ve fırsat alanlarıdır; kesin katılım veya başarı taahhüdü değildir. Resmî başvuru koşulları ilgili yarışma organizasyonlarının duyurularına tabidir.',
    targets: [
      {
        id: 'teknosel',
        code: 'GATE A',
        name: 'TEKNO-SEL — Eğitici Dijital Oyun Tasarımı',
        description:
          'Fen, teknoloji, matematik, tarih, analitik düşünme ve sosyal sorumluluk gibi alanlarda öğrenmeyi destekleyen eğitici dijital oyunların geliştirilmesine yönelik ulusal yarışma kategorisi.',
        details: [
          { label: 'Başvuru Tarihleri', value: '1 Aralık 2026 – 8 Şubat 2027 (23.59)' },
          { label: 'Takım ve Danışman', value: '1–3 kişi (danışman hariç); 18 yaş altı için danışman öğretmen zorunlu' },
          { label: 'Proje Öneri Raporu', value: 'Son yükleme: 8 Mart 2027 · Ön değerlendirme: 29 Mart 2027' },
          { label: 'Final Teslimi ve Sergi', value: 'Oyun/video teslimi: 30 Nisan 2027 · Sergi: 6–9 Mayıs 2027 (Selçuklu Kongre Merkezi)' },
          { label: 'Ödüller', value: '1. 80.000 ₺ · 2. 70.000 ₺ · 3. 60.000 ₺ (+ 10.000 ₺ destek ödemesi)' },
        ],
        officialUrl: 'https://www.tekno-sel.com.tr/kategori/egitici-dijital-oyun-tasarimi',
        officialLinkLabel: 'TEKNO-SEL Resmî Kategori ve Şartname Sayfası',
        note: 'Güncel şartname, form şablonları ve başvuru paneli için resmî TEKNO-SEL sayfasını inceleyiniz.',
      },
      {
        id: 'egitijam',
        code: 'GATE B',
        name: 'EğitiJAM 2027 — K12 Oyun Geliştirme Maratonu',
        logoPath: '/assets/aistudio/image_f89b5fa4.png',
        description:
          'Türkiye genelinde öğrencilerin ve eğitimcilerin oyun geliştirme farkındalığını artırmak için "Eğitim Oyunla Başlar" sloganıyla 5. kez düzenlenen 48 saatlik çevrim içi Game Jam. GameUP Türkiye iş birliğiyle HP genel eğitimleri, ücretsiz edX sertifika kuponu ve 12 ileri yapay zekâ / Godot eğitim modülüyle desteklenir.',
        details: [
          { label: 'Başvuru Dönemi', value: '7 Aralık 2026 – 25 Ocak 2027 (Pazartesi)' },
          {
            label: 'Çevrim İçi Maraton',
            value: '29–30–31 Ocak 2027 (Açılış: 29 Ocak 19.00 · Oyun yükleme: 31 Ocak 23.00)',
          },
          {
            label: 'Değerlendirme & Final',
            value: 'Ön değerlendirme: 21 Şubat · Jüri: 22–27 Şubat · Finalist ilanı: 1 Mart 2027',
          },
          {
            label: 'EğitiJAM Kampı',
            value: '15–16–17 Mart 2027 (İzmir) — Finalist oyunların geliştirilmesi',
          },
          {
            label: 'Ödül Töreni & Sergi',
            value: '15–16 Nisan 2027 — GençTek Zirvesi (Ankara)',
          },
          {
            label: 'Eğitim Desteği',
            value: 'GameUP Türkiye · HP genel eğitimleri + Yapay Zekâ ve Godot eğitim modülleri',
          },
        ],
        officialUrl: 'https://gameupturkiye.com/basvuru',
        officialLinkLabel: 'GameUP Türkiye / EğitiJAM Başvuru Sayfası',
        note: 'Takvim, EğitiJAM 2027 tanıtım belgesindeki önerilen takvime (1 Aralık 2026 – 30 Mayıs 2027) dayanmaktadır; güncel duyurular için resmî başvuru sayfasını takip ediniz.',
      },
    ],
  },
  stakeholders: {
    primaryIdentity: {
      id: 'genctek-konya',
      name: 'GençTEK Konya',
      shortName: 'GENÇTEK KONYA',
      role: 'Ana Etkinlik Kimliği ve Yürütücü Ekip',
      logoPath: '/assets/aistudio/image_56bc7c33.png',
    },
    trainingCommunity: {
      id: 'ktun-game-dev',
      name: 'DOTT (Konya Teknik Üniversitesi Dijital Oyun Tasarımı Topluluğu)',
      shortName: 'DOTT · KTÜN OYUN TASARIMI TOPLULUĞU',
      role: 'Eğitim ve Mentörlük İş Birliği',
      logoPath: '/assets/aistudio/image_06e85f7f.png',
    },
    institutionalPartners: [
      {
        id: 'meb-yegitek',
        name: 'Millî Eğitim Bakanlığı Yenilik ve Eğitim Teknolojileri Genel Müdürlüğü (MEB YEĞİTEK)',
        shortName: 'MEB YEĞİTEK',
        role: 'Kurumsal Paydaş',
        logoPath: '/assets/aistudio/image_5afeae43.png',
      },
      {
        id: 'konya-mem',
        name: 'Konya İl Millî Eğitim Müdürlüğü',
        shortName: 'KONYA İL MEM',
        role: 'Kurumsal Paydaş',
        logoPath: '/assets/aistudio/image_3a376c5c.png',
      },
      {
        id: 'ktun',
        name: 'Konya Teknik Üniversitesi',
        shortName: 'KONYA TEKNİK ÜNİVERSİTESİ',
        role: 'Kurumsal Paydaş',
        logoPath: '/assets/aistudio/image_9f9565fb.png',
      },
    ],
    schoolContributors: [
      {
        id: 'mehmet-tuza-pakpen-mtal',
        name: 'Mehmet Tuza Pakpen Mesleki ve Teknik Anadolu Lisesi (MTAL)',
        shortName: 'MEHMET TUZA PAKPEN MTAL',
        role: 'Kamp Ev Sahibi (Konya Game Jam Pansiyonu)',
        logoPath: '/assets/aistudio/image_9aab23a4.png',
      },
      {
        id: 'selcuklu-mtal',
        name: 'Selçuklu Mesleki ve Teknik Anadolu Lisesi (Selçuklu MTAL)',
        shortName: 'SELÇUKLU MTAL',
        role: 'Web ve Tanıtım Materyalleri',
        logoPath: '/assets/aistudio/image_8de18ed7.png',
      },
    ],
    logoNote:
      'Etkinlik, GençTEK Konya yürütücülüğünde; kurumsal paydaşların desteği, Mehmet Tuza Pakpen MTAL ev sahipliği ve Selçuklu MTAL web/tanıtım katkısıyla gerçekleştirilmektedir.',
  },
  worldMap: [
    {
      id: 'training',
      code: 'TRAINING',
      title: 'Çevrim İçi Eğitim',
      subtitle: '9–13 Aralık 2026 · 19:30–22:30 · Zoom · Herkese açık',
      href: '#training',
      cartridgeStage: 1,
      cartridgeLabel: 'FİKİR YÜKLENİYOR',
    },
    {
      id: 'game-jam',
      code: 'GAME JAM',
      title: 'Konya Game Jam',
      subtitle: '18–20 Aralık 2026 · 48 Saat · 30 Erkek Öğrenci',
      href: '#game-jam',
      cartridgeStage: 2,
      cartridgeLabel: 'KOD & TASARIM',
    },
    {
      id: 'play',
      code: 'PLAY',
      title: 'Mini Oyun',
      subtitle: 'GENÇTEK: GAME JAM QUEST — Oynanabilir 8-bit Deneyim',
      href: '#play',
      cartridgeStage: 2,
      cartridgeLabel: 'TEST SÜRÜŞÜ',
    },
    {
      id: 'next-world',
      code: 'NEXT WORLD',
      title: 'Yarışma Hedefleri',
      subtitle: 'TEKNO-SEL & EğitiJAM 2027 fırsatlarını keşfet',
      href: '#next-world',
      cartridgeStage: 3,
      cartridgeLabel: 'KARTUŞ HAZIR',
    },
  ],
  faq: [
    {
      id: 'faq-who',
      question: 'Çevrim içi eğitim kimlere açık ve kontenjan sınırı var mı?',
      answer:
        'Çevrim içi dijital oyun tasarımı ve yazılım eğitimleri tüm GençTEK öğrencilerine açıktır ve kontenjan sınırlaması yoktur.',
    },
    {
      id: 'faq-where-when',
      question: 'Konya Game Jam kampı nerede ve ne zaman yapılacak?',
      answer:
        'Kamp, 18–20 Aralık 2026 (Cuma–Pazar) tarihlerinde Mehmet Tuza Pakpen Mesleki ve Teknik Anadolu Lisesi (MTAL) Pansiyonunda yüz yüze ve konaklamalı olarak gerçekleştirilecektir.',
    },
    {
      id: 'faq-duration',
      question: 'Konya Game Jam kampı kaç saat sürecek?',
      answer: 'Konya Game Jam kampı 48 saat sürecektir. Ayrıntılı saatlik kamp programı henüz paylaşılmamıştır; ayrıntılar duyurulacaktır.',
    },
    {
      id: 'faq-quota',
      question: 'Kamp kontenjanı nedir?',
      answer:
        '48 saatlik konaklamalı Konya Game Jam kampının kontenjanı 30 erkek öğrencidir. Bu kontenjan yalnızca yüz yüze kamp içindir; çevrim içi eğitimlerde kontenjan sınırı yoktur.',
    },
    {
      id: 'faq-training-how',
      question: 'Eğitim nasıl ve kim tarafından verilecek?',
      answer:
        'Eğitimler 9–13 Aralık 2026 (Çarşamba–Pazar) tarihlerinde 19:30–22:30 saatleri arasında Zoom üzerinden, Konya Teknik Üniversitesi Dijital Oyun Tasarımı Topluluğu iş birliğiyle çevrim içi olarak verilecektir. Toplantı katılım bağlantısı, Toplantı Kimliği, Parola ve QR kodu Çevrim İçi Eğitim bölümünde yer almaktadır.',
    },
    {
      id: 'faq-apply',
      question: 'Nereye müracaat edeceğim?',
      answer:
        'Kendi okulundaki GençTEK danışman öğretmenine. Müracaatlar öğrencilerin kendi okullarındaki GençTEK danışman öğretmenlerine yapılacaktır. Bu web sitesi üzerinden başvuru formu alınmamakta ve kişisel veri toplanmamaktadır.',
    },
    {
      id: 'faq-deadline',
      question: 'Son müracaat tarihi ve katılımcı seçim ölçütleri nelerdir?',
      answer:
        'Konya Game Jam kampının son müracaat tarihi, katılımcı seçim ölçütleri ve ayrıntılı saatlik kamp programı henüz açıklanmamıştır; ayrıntılar duyurulacaktır. TEKNO-SEL ve EğitiJAM 2027 takvimleri ile resmî başvuru bağlantıları Next World bölümünde paylaşılmıştır.',
    },
    {
      id: 'faq-game',
      question: 'Sitedeki mini oyunu oynamak kamp müracaatı için zorunlu mu?',
      answer:
        'Hayır. Sitedeki GENÇTEK: GAME JAM QUEST mini oyunu tamamen isteğe bağlı, kurgusal bir deneyimdir. Kamp müracaatı veya öğrenci seçimiyle ilişkili değildir ve sitedeki tüm bilgilere oyunu oynamadan erişilebilir.',
    },
  ],
  sourceNotice:
    'Etkinlik bilgileri 7 Aralık 2026 tarihli GençTEK Konya bilgi notuna dayanmaktadır. Mini oyundaki aşamalar ve 48 saatlik ilerleme göstergesi kurgu olup resmî kamp programı değildir.',
};

export interface TurkeyCalendarCountdown {
  status: 'upcoming' | 'ongoing' | 'finished';
  daysRemaining: number;
  label: string;
  detail: string;
}

/**
 * Computes full calendar days remaining until 18 December 2026 in Europe/Istanbul (Türkiye) timezone.
 * Never fabricates hours/minutes because exact start clock time has not been announced.
 */
export function getTurkeyCampDayCounter(now: Date = new Date()): TurkeyCalendarCountdown {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(now);
  const year = Number(parts.find((p) => p.type === 'year')?.value ?? '2026');
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? '12');
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? '7');

  const todayUtcMidnight = Date.UTC(year, month - 1, day);
  const campStartUtc = Date.UTC(2026, 11, 18); // 18 Aralık 2026
  const campEndUtc = Date.UTC(2026, 11, 20); // 20 Aralık 2026

  const msPerDay = 86400000;
  const diffDays = Math.round((campStartUtc - todayUtcMidnight) / msPerDay);

  if (todayUtcMidnight < campStartUtc) {
    return {
      status: 'upcoming',
      daysRemaining: diffDays,
      label: `${diffDays} GÜN KALDI`,
      detail: '18 Aralık 2026 kamp başlangıcına kalan tam takvim günü (Türkiye saati)',
    };
  }
  if (todayUtcMidnight <= campEndUtc) {
    return {
      status: 'ongoing',
      daysRemaining: 0,
      label: 'KAMP SÜRÜYOR',
      detail: '18–20 Aralık 2026 Konya Game Jam takvimi içindeyiz',
    };
  }
  return {
    status: 'finished',
    daysRemaining: 0,
    label: '18–20 ARALIK 2026',
    detail: '2026 Konya Game Jam dönemi',
  };
}
