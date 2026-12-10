/**
 * ============================================================================
 *  FILE PENGATURAN UTAMA — NADIA'S 23RD DROP
 *  Edit SEMUA kata-kata, caption, urutan foto, dan voucher di 1 file ini saja!
 * ============================================================================
 *
 *  PANDUAN SINGKAT EDIT MANUAL:
 *  1. `frontNote`  -> Kalimat singkat (1-2 baris) yang langsung tampil di layar
 *                     depan saat antrean digeser ke bulan tersebut.
 *  2. `story`      -> Ucapan / cerita lebih panjang saat klik "Open edition →".
 *  3. `coverPhoto` -> Kosongkan ("") untuk otomatis pakai foto pertama folder
 *                     `berdua`. Atau isi path manual, misal:
 *                     "/months/01/berdua/02.jpg"
 *  4. `catalog`    -> Atur judul (`title`), keterangan (`caption`), dan daftar
 *                     foto (`photos`) untuk slot STORY (`progress`), BERDUA, dan MAKAN.
 *                     - Biarkan `photos: []` agar otomatis membaca semua foto/
 *                       video di folder `public/months/<bulan>/<kategori>/`.
 *                     - Atau isi manual jika ingin mengatur urutan / caption
 *                       tiap foto, contoh:
 *                       photos: [
 *                         { src: "/months/01/progress/01.jpg", caption: "Hari bikin SIM!" },
 *                         "/months/01/progress/02.jpg",
 *                       ]
 * ============================================================================
 */

export type VoucherIconType =
  | "cake"
  | "dinner"
  | "coffee"
  | "gift"
  | "flower"
  | "movie"
  | "heart"
  | "camera"
  | "car"
  | "music"
  | "star"
  | "crown";

export type CatalogSlotKey = "progress" | "berdua" | "makan";

export interface MediaAsset {
  src: string;
  kind: "image" | "video";
  label: string;
  caption?: string;
  deletable?: boolean;
}

export type ManualPhotoEntry =
  | string
  | {
      src: string;
      caption?: string;
      kind?: "image" | "video";
    };

export interface CatalogSlotConfig {
  title: string;
  caption: string;
  /** Kosongkan [] untuk otomatis membaca semua file di folder public/months/<bulan>/<kategori>/ */
  photos: ManualPhotoEntry[];
}

export interface MonthMediaBundle {
  cover?: MediaAsset;
  progress: MediaAsset[];
  berdua: MediaAsset[];
  makan: MediaAsset[];
}

export interface BirthdayVoucher {
  id: string;
  slot: "01/03" | "02/03" | "03/03";
  category: string;
  name: string;
  note: string;
  options: string[];
  defaultOption: string;
  icon: VoucherIconType;
  accentColor: string;
}

export interface BirthdayChapter {
  index: number;
  number: string; // "01" .. "12"
  monthName: string;
  title: string;
  subtitle: string;
  /** Tampil langsung di layar depan (Line) tiap geser bulan */
  frontNote: string;
  /** Tampil lengkap di mode detail (Open edition →) */
  story: string;
  timestampLabel: string;
  timestampValue: string;
  /** Kosongkan "" untuk auto-detect, atau isi misal "/months/01/berdua/01.jpg" */
  coverPhoto: string;
  photo: string;
  cardTint: string;
  accentColor: string;
  poseOffsetY: number;
  catalog: Record<CatalogSlotKey, CatalogSlotConfig>;
  vouchers: [BirthdayVoucher, BirthdayVoucher, BirthdayVoucher];
}

export const BIRTHDAY_PROFILE = {
  fullName: "Nadia Kumala Dewi",
  shortName: "NADIA",
  age: 23,
  birthDate: "10 DEC 2003",
  birthDateLong: "10 Desember 2003",
  editionLabel: "EDITION 23 · 1 OF 1",
  heroTitleLine1: "Nadia's",
  heroTitleLine2: "23rd Drop.",
};

export const NADIA_CHAPTERS: BirthdayChapter[] = [
  {
    index: 0,
    number: "01",
    monthName: "Januari",
    title: "The Smile",
    subtitle: "Awal tahun yang hangat bersamamu",
    frontNote:
      "Januari dibuka dengan senyum manismu, langkah-langkah barumu, dan hal-hal kecil yang bikin awal tahun langsung terasa hangat.",
    story:
      "Januari jadi pembuka tahun yang manis banget buat kita. Dari lihat kamu beres-beres urus SIM dan berangkat sendiri naik kereta, sampai ketawa bareng sambil pegang buket bunga kecil—senyummu selalu jadi alasan hariku terasa ringan.",
    timestampLabel: "RARITY",
    timestampValue: "1 OF 1",
    coverPhoto: "",
    photo: "/photos/01.jpg",
    cardTint: "#E8DDD0",
    accentColor: "#FFE51F",
    poseOffsetY: 0,
    catalog: {
      progress: {
        title: "Langkah Pertama · Januari",
        caption: "Dari bikin SIM sampai naik kereta sendirian—bangga banget lihat kamu makin mandiri.",
        photos: [],
      },
      berdua: {
        title: "Momen Berdua · Januari",
        caption: "Bunga kecil, senyum manis, dan foto berdua pembuka awal tahun.",
        photos: [],
      },
      makan: {
        title: "Meja Makan · Januari",
        caption: "Makan bareng & jajan manis yang bikin hati langsung adem.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "01-v1",
        slot: "01/03",
        category: "DATE",
        name: "Coffee & Long Talk",
        note: "Ngobrol panjang tanpa lihat jam",
        options: ["PAGI", "SORE", "MALAM"],
        defaultOption: "SORE",
        icon: "coffee",
        accentColor: "#D97736",
      },
      {
        id: "01-v2",
        slot: "02/03",
        category: "MEMORY",
        name: "Photo Booth Strip",
        note: "Cetak 2 strip buat dompet kita",
        options: ["LUCU", "ESTETIK", "RANDOM"],
        defaultOption: "LUCU",
        icon: "camera",
        accentColor: "#1268EB",
      },
      {
        id: "01-v3",
        slot: "03/03",
        category: "TREAT",
        name: "Sweet Dessert Run",
        note: "Matcha, gelato, atau cake favoritmu",
        options: ["MATCHA", "COKLAT", "GELATO"],
        defaultOption: "MATCHA",
        icon: "cake",
        accentColor: "#4E8C5C",
      },
    ],
  },
  {
    index: 1,
    number: "02",
    monthName: "Februari",
    title: "The Foodie",
    subtitle: "Bulan singkat yang penuh cerita & kuliner",
    frontNote:
      "Februari: sibuk di mana-mana, tapi kita selalu punya cara buat tetap dekat—dari video call singkat sampai berburu makan enak.",
    story:
      "Bulan paling pendek dalam setahun, tapi ceritanya tetap penuh. Walau kadang masing-masing sibuk sama kerjaan dan urusan harian, ketemu kamu buat makan bareng selalu jadi bagian terbaik yang paling ditunggu.",
    timestampLabel: "SKILL",
    timestampValue: "FOOD RADAR",
    coverPhoto: "/months/02/progress/02.jpg",
    photo: "/photos/02.jpg",
    cardTint: "#DCE5EC",
    accentColor: "#FF521B",
    poseOffsetY: 0,
    catalog: {
      progress: {
        title: "Kerja Kerasmu · Februari",
        caption: "Semua aktivitas, kerjaan, dan cerita harian yang kamu lewati dengan sabar.",
        photos: [],
      },
      berdua: {
        title: "Selalu Dekat · Februari",
        caption: "Sebentar atau lewat layar, yang penting tetap ada buat satu sama lain.",
        photos: [],
      },
      makan: {
        title: "Berburu Enak · Februari",
        caption: "Selalu berakhir dengan perut kenyang dan hati senang bareng kamu.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "02-v1",
        slot: "01/03",
        category: "FOOD",
        name: "You Pick The Menu",
        note: "Bebas pilih makan apa tanpa 'terserah'",
        options: ["PEDAS", "MANIS", "KUAH"],
        defaultOption: "PEDAS",
        icon: "dinner",
        accentColor: "#FF521B",
      },
      {
        id: "02-v2",
        slot: "02/03",
        category: "SNACK",
        name: "Street Food Tour",
        note: "Jajan semua yang kamu tunjuk",
        options: ["GURIH", "MANIS", "SEMUA"],
        defaultOption: "SEMUA",
        icon: "star",
        accentColor: "#E6A817",
      },
      {
        id: "02-v3",
        slot: "03/03",
        category: "LATE NIGHT",
        name: "Midnight Craving Run",
        note: "Laper jam berapa pun, aku cariin",
        options: ["MARTABAK", "MIE", "RANDOM"],
        defaultOption: "MARTABAK",
        icon: "car",
        accentColor: "#8C3B1C",
      },
    ],
  },
  {
    index: 2,
    number: "03",
    monthName: "Maret",
    title: "My Safe Place",
    subtitle: "Selalu terasa seperti pulang",
    frontNote:
      "Maret: di antara hari-hari yang padat, punya kamu tetap jadi tempat paling nyaman buat istirahat dan pulang.",
    story:
      "Di bulan Maret ini makin terasa kalau nggak butuh hal-hal yang rumit buat bahagia—cukup jalan bareng, makan sepiring berdua, dan lihat kamu tetap semangat ngejar semua impianmu.",
    timestampLabel: "STATUS",
    timestampValue: "HOME",
    coverPhoto: "",
    photo: "/photos/03.jpg",
    cardTint: "#E6E0DA",
    accentColor: "#1C1D20",
    poseOffsetY: 2,
    catalog: {
      progress: {
        title: "Terus Bertumbuh · Maret",
        caption: "Melihat kamu makin berkembang bulan demi bulan selalu bikin aku bangga.",
        photos: [],
      },
      berdua: {
        title: "Cerita Kita · Maret",
        caption: "Momen singkat yang rasanya nggak mau buru-buru selesai.",
        photos: [],
      },
      makan: {
        title: "Makan Bareng · Maret",
        caption: "Menu apa pun rasanya selalu lebih enak kalau makannya sama kamu.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "03-v1",
        slot: "01/03",
        category: "COMFORT",
        name: "Unlimited Hugs Pass",
        note: "Berlaku seumur hidup, tanpa batas",
        options: ["PAGI", "MALAM", "SEKARANG"],
        defaultOption: "SEKARANG",
        icon: "heart",
        accentColor: "#D93848",
      },
      {
        id: "03-v2",
        slot: "02/03",
        category: "CARE",
        name: "Late Night Listener",
        note: "Siap dengerin semua cerita kamu",
        options: ["CALL", "KETEMU", "ANYTIME"],
        defaultOption: "KETEMU",
        icon: "star",
        accentColor: "#2C426B",
      },
      {
        id: "03-v3",
        slot: "03/03",
        category: "CHILL",
        name: "Movie Marathon Night",
        note: "Kamu yang pilih film + snack lengkap",
        options: ["ROMCOM", "THRILLER", "ANIME"],
        defaultOption: "ROMCOM",
        icon: "movie",
        accentColor: "#1C1D20",
      },
    ],
  },
  {
    index: 3,
    number: "04",
    monthName: "April",
    title: "The Storyteller",
    subtitle: "Cerita random paling seru sedunia",
    frontNote:
      "April: penuh obrolan panjang, langkah baru yang bikin bangga, dan foto-foto yang selalu bikin senyum pas dilihat lagi.",
    story:
      "April ngajarin aku kalau hal paling seru adalah dengerin kamu cerita apa saja dengan mata berbinar. Terima kasih ya sudah selalu bagi ceritamu dan terus berjuang buat hal-hal baik di depan.",
    timestampLabel: "ENERGY",
    timestampValue: "ENDLESS",
    coverPhoto: "",
    photo: "/photos/04.jpg",
    cardTint: "#E3E7DD",
    accentColor: "#5F7460",
    poseOffsetY: -2,
    catalog: {
      progress: {
        title: "Momen Penting · April",
        caption: "Setiap langkah & usaha kamu di April layak dirayakan.",
        photos: [],
      },
      berdua: {
        title: "Bersama Kamu · April",
        caption: "Selalu senang nyimpan foto dan screenshot kecil bareng kamu.",
        photos: [],
      },
      makan: {
        title: "Kuliner Favorit · April",
        caption: "Duduk santai, pesan makanan kesukaan, lalu ngobrol tanpa henti.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "04-v1",
        slot: "01/03",
        category: "DATE",
        name: "Cafe Hopping Day",
        note: "Coba 2-3 kafe lucu dalam sehari",
        options: ["SABTU", "MINGGU"],
        defaultOption: "SABTU",
        icon: "coffee",
        accentColor: "#8C5A3C",
      },
      {
        id: "04-v2",
        slot: "02/03",
        category: "MORNING",
        name: "Brunch & Bakery Date",
        note: "Pastry hangat + kopi pagi santai",
        options: ["SABTU", "MINGGU"],
        defaultOption: "MINGGU",
        icon: "cake",
        accentColor: "#A85E2B",
      },
      {
        id: "04-v3",
        slot: "03/03",
        category: "DRIVE",
        name: "Sunset Drive Berdua",
        note: "Keliling sore cari angin + jajan",
        options: ["KOTA", "PANTAI", "BUKIT"],
        defaultOption: "KOTA",
        icon: "car",
        accentColor: "#FF521B",
      },
    ],
  },
  {
    index: 4,
    number: "05",
    monthName: "Mei",
    title: "Mode Ngambek",
    subtitle: "Edisi terbatas, mudah luluh sama jajan",
    frontNote:
      "Mei: kalau lagi capek atau ngambek lucu, obatnya nggak pernah jauh-jauh dari jajan enak dan peluk paling lama.",
    story:
      "Edisi spesial yang cuma muncul sesekali—dan lucunya, sekesal apa pun kamu, biasanya langsung luluh kalau sudah diajak jajan favorit plus didengerin ceritanya sampai selesai.",
    timestampLabel: "WEAKNESS",
    timestampValue: "JAJAN & HUG",
    coverPhoto: "",
    photo: "/photos/05.jpg",
    cardTint: "#F2E2E6",
    accentColor: "#E05A84",
    poseOffsetY: 2,
    catalog: {
      progress: {
        title: "Story · Mei",
        caption: "Semua hal yang kamu lewati dan taklukkan di bulan Mei.",
        photos: [],
      },
      berdua: {
        title: "Momen Berdua · Mei",
        caption: "Karena badai kecil pun selalu lebih mudah dilewati berdua.",
        photos: [],
      },
      makan: {
        title: "Penyelamat Mood · Mei",
        caption: "Jajan manis & makanan hangat andalan pas lagi lelah.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "05-v1",
        slot: "01/03",
        category: "SOS",
        name: "Instant Mood Booster",
        note: "Klaim kapan aja pas lagi badmood",
        options: ["PELUK", "JAJAN", "DUA-DUANYA"],
        defaultOption: "DUA-DUANYA",
        icon: "star",
        accentColor: "#FFE51F",
      },
      {
        id: "05-v2",
        slot: "02/03",
        category: "VIP PASS",
        name: "No-Debate Card",
        note: "Otomatis kamu yang benar hari itu",
        options: ["1X PAKAI", "DARURAT", "SPECIAL"],
        defaultOption: "SPECIAL",
        icon: "crown",
        accentColor: "#E0A800",
      },
      {
        id: "05-v3",
        slot: "03/03",
        category: "GIFT",
        name: "Fresh Flower Bouquet",
        note: "Bunga cantik biar langsung senyum",
        options: ["TULIP", "MAWAR", "MIX"],
        defaultOption: "TULIP",
        icon: "flower",
        accentColor: "#E05A84",
      },
    ],
  },
  {
    index: 5,
    number: "06",
    monthName: "Juni",
    title: "The Explorer",
    subtitle: "Partner jalan paling seru ke mana aja",
    frontNote:
      "Juni: separuh tahun terlewati bareng kamu—selalu seru diajak cari tempat baru dan bikin kenangan baru.",
    story:
      "Memasuki pertengahan tahun, aku makin yakin kalau pergi ke mana pun bakal terasa menyenangkan selama partner jalannya kamu—asal jangan lupa berhenti sebentar buat foto-foto.",
    timestampLabel: "MODE",
    timestampValue: "ADVENTURE",
    coverPhoto: "",
    photo: "/photos/06.jpg",
    cardTint: "#E7EAD8",
    accentColor: "#0E8A72",
    poseOffsetY: -1,
    catalog: {
      progress: {
        title: "Story · Juni",
        caption: "Update penting dan langkah kerenmu di pertengahan tahun.",
        photos: [],
      },
      berdua: {
        title: "Momen Berdua · Juni",
        caption: "Menjelajah tempat baru dengan tawa yang selalu sama.",
        photos: [],
      },
      makan: {
        title: "Kuliner & Jajan · Juni",
        caption: "Singgah di tempat makan & kopi favorit sepanjang jalan.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "06-v1",
        slot: "01/03",
        category: "ESCAPE",
        name: "Short Staycation / Trip",
        note: "Liburan singkat lepas dari rutinitas",
        options: ["PANTAI", "GUNUNG", "KOTA"],
        defaultOption: "PANTAI",
        icon: "car",
        accentColor: "#0E8A72",
      },
      {
        id: "06-v2",
        slot: "02/03",
        category: "PHOTO",
        name: "Personal Photographer",
        note: "Fotoin sabar sampai angle-nya pas",
        options: ["CANDID", "OOTD", "100 FOTO"],
        defaultOption: "100 FOTO",
        icon: "camera",
        accentColor: "#1F2429",
      },
      {
        id: "06-v3",
        slot: "03/03",
        category: "ART",
        name: "Museum / Gallery Date",
        note: "Jalan santai sambil foto-foto cantik",
        options: ["SIANG", "SORE"],
        defaultOption: "SORE",
        icon: "star",
        accentColor: "#3D352E",
      },
    ],
  },
  {
    index: 6,
    number: "07",
    monthName: "Juli",
    title: "Main Character",
    subtitle: "Aura paling bersinar di setiap ruangan",
    frontNote:
      "Juli: di mana pun kamu berada, kamu selalu berhasil bikin suasana sekitar ikut jadi lebih hangat dan hidup.",
    story:
      "Masuk ruangan mana pun auranya selalu beda. Aku suka banget lihat kamu percaya diri sama diri sendiri dan menikmati momen-momenmu dengan sepenuh hati.",
    timestampLabel: "AURA",
    timestampValue: "100 / 100",
    coverPhoto: "",
    photo: "/photos/07.jpg",
    cardTint: "#EAE3DA",
    accentColor: "#A67C52",
    poseOffsetY: -3,
    catalog: {
      progress: {
        title: "Story · Juli",
        caption: "Semua cerita baik dan hal baru yang bikin kamu bersinar.",
        photos: [],
      },
      berdua: {
        title: "Momen Berdua · Juli",
        caption: "Dua orang yang terus belajar saling mengerti.",
        photos: [],
      },
      makan: {
        title: "Meja Favorit · Juli",
        caption: "Makanan enak + cerita seru sampai malam.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "07-v1",
        slot: "01/03",
        category: "GIFT",
        name: "Shopping Spree Pass",
        note: "Pilih barang yang udah lama kamu lirik",
        options: ["OUTFIT", "SKINCARE", "TAS"],
        defaultOption: "OUTFIT",
        icon: "gift",
        accentColor: "#2D2A26",
      },
      {
        id: "07-v2",
        slot: "02/03",
        category: "PAMPER",
        name: "Self-Care / Spa Day",
        note: "Waktunya manjain diri sepuasnya",
        options: ["MASSAGE", "NAILS", "SALON"],
        defaultOption: "NAILS",
        icon: "star",
        accentColor: "#A67C52",
      },
      {
        id: "07-v3",
        slot: "03/03",
        category: "SHOOT",
        name: "OOTD Mini Session",
        note: "Aku jadi fotografer pribadi kamu",
        options: ["CAFE", "OUTDOOR"],
        defaultOption: "OUTDOOR",
        icon: "camera",
        accentColor: "#1268EB",
      },
    ],
  },
  {
    index: 7,
    number: "08",
    monthName: "Agustus",
    title: "The DJ",
    subtitle: "Penguasa mutlak playlist sepanjang jalan",
    frontNote:
      "Agustus: lagu apa pun yang kamu putar di perjalanan, selalu jadi soundtrack favorit yang bakal terus kuingat.",
    story:
      "Begitu masuk kursi penumpang depan, itu resmi jadi ruang kontrol playlist lengkap dengan konser karaoke mini sepanjang jalan. Nggak ada perjalanan jauh yang terasa membosankan sama kamu.",
    timestampLabel: "ROLE",
    timestampValue: "HEAD DJ",
    coverPhoto: "",
    photo: "/photos/08.jpg",
    cardTint: "#E4E0EB",
    accentColor: "#5E4B8B",
    poseOffsetY: 1,
    catalog: {
      progress: {
        title: "Story · Agustus",
        caption: "Langkah hebatmu terus berlanjut di bulan kedelapan.",
        photos: [],
      },
      berdua: {
        title: "Soundtrack Kita · Agustus",
        caption: "Jalan bareng, nyanyi bareng, ketawa bareng.",
        photos: [],
      },
      makan: {
        title: "Kulineran · Agustus",
        caption: "Mampir makan enak sebelum atau sesudah perjalanan.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "08-v1",
        slot: "01/03",
        category: "PLAYLIST",
        name: "DJ Di Mobil Pass",
        note: "Full kontrol lagu tanpa protes",
        options: ["KARAOKE", "CHILL", "GALAU"],
        defaultOption: "KARAOKE",
        icon: "music",
        accentColor: "#5E4B8B",
      },
      {
        id: "08-v2",
        slot: "02/03",
        category: "LIVE",
        name: "Concert / Live Music",
        note: "Nonton musisi favorit kamu bareng",
        options: ["POP", "INDIE", "ANY"],
        defaultOption: "POP",
        icon: "star",
        accentColor: "#7C4DFF",
      },
      {
        id: "08-v3",
        slot: "03/03",
        category: "RIDE",
        name: "Night City Drive",
        note: "Keliling malam + lagu enak + es kopi",
        options: ["JUMAT", "SABTU"],
        defaultOption: "SABTU",
        icon: "car",
        accentColor: "#171717",
      },
    ],
  },
  {
    index: 8,
    number: "09",
    monthName: "September",
    title: "The Hardworker",
    subtitle: "Kuat, sabar, dan selalu bikin bangga",
    frontNote:
      "September: terima kasih sudah sekuat dan sesabar ini menghadapi segala hal—kamu hebat banget, sayang.",
    story:
      "Di balik sisi manjanya, aku selalu kagum sama betapa kuat, sabar, dan gigihnya kamu melewati semua tantangan. Jangan lupa istirahat ya, aku selalu di sini buat kamu.",
    timestampLabel: "RESPECT",
    timestampValue: "PROUD OF U",
    coverPhoto: "",
    photo: "/photos/09.jpg",
    cardTint: "#E5E2DB",
    accentColor: "#6E5849",
    poseOffsetY: 2,
    catalog: {
      progress: {
        title: "Story · September",
        caption: "Setiap usaha kecilmu pelan-pelan membuahkan hasil terbaik.",
        photos: [],
      },
      berdua: {
        title: "Saling Menguatkan · September",
        caption: "Ada di sampingmu adalah posisi yang nggak pernah mau kuganti.",
        photos: [],
      },
      makan: {
        title: "Reward Makan Enak · September",
        caption: "Habis capek aktivitas, wajib makan yang bikin senang.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "09-v1",
        slot: "01/03",
        category: "RELAX",
        name: "Full Relax Day",
        note: "Istirahat total, aku yang urus sisanya",
        options: ["MASSAGE", "TIDUR", "NETFLIX"],
        defaultOption: "MASSAGE",
        icon: "heart",
        accentColor: "#6E5849",
      },
      {
        id: "09-v2",
        slot: "02/03",
        category: "CHEER",
        name: "No. 1 Supporter Pass",
        note: "Selalu ada di barisan depan buat kamu",
        options: ["ALWAYS", "FOREVER"],
        defaultOption: "ALWAYS",
        icon: "star",
        accentColor: "#C8382B",
      },
      {
        id: "09-v3",
        slot: "03/03",
        category: "RIDE",
        name: "Personal Driver 24/7",
        note: "Antar jemput ke mana pun kamu perlu",
        options: ["DEKAT", "JAUH", "GAS"],
        defaultOption: "GAS",
        icon: "car",
        accentColor: "#171717",
      },
    ],
  },
  {
    index: 9,
    number: "10",
    monthName: "Oktober",
    title: "Partner Receh",
    subtitle: "Ketawa bareng hal paling random",
    frontNote:
      "Oktober: cuma sama kamu hal paling receh pun bisa bikin kita ketawa sampai lupa waktu.",
    story:
      "Bulan kesepuluh—masih tetap jadi dua orang yang gampang banget ketawa cuma gara-gara hal sepele. Semoga selamanya kita selalu punya alasan kecil buat ketawa bareng kayak gini.",
    timestampLabel: "VIBE",
    timestampValue: "PURE JOY",
    coverPhoto: "",
    photo: "/photos/10.jpg",
    cardTint: "#F0E6D2",
    accentColor: "#E6A817",
    poseOffsetY: -2,
    catalog: {
      progress: {
        title: "Story · Oktober",
        caption: "Story & cerita ringan yang bikin bulan kesepuluh berkesan.",
        photos: [],
      },
      berdua: {
        title: "Tawa Berdua · Oktober",
        caption: "Foto-foto candid dan momen receh favorit kita.",
        photos: [],
      },
      makan: {
        title: "Jajan Seru · Oktober",
        caption: "Semua makanan yang kita bagi sambil cerita ngalor-ngidul.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "10-v1",
        slot: "01/03",
        category: "FUN",
        name: "Arcade / Claw Machine",
        note: "Main sampai dapat boneka lucu",
        options: ["WEEKEND", "MALAM", "GAS"],
        defaultOption: "WEEKEND",
        icon: "star",
        accentColor: "#E6A817",
      },
      {
        id: "10-v2",
        slot: "02/03",
        category: "CHILL",
        name: "Picnic Sore Berdua",
        note: "Tikar, snack, lagu enak, sunset",
        options: ["TAMAN", "PANTAI"],
        defaultOption: "TAMAN",
        icon: "flower",
        accentColor: "#3D8A5A",
      },
      {
        id: "10-v3",
        slot: "03/03",
        category: "TREAT",
        name: "Ice Cream Run",
        note: "Beli es krim kapan aja lagi pengen",
        options: ["VANILLA", "MATCHA", "COKLAT"],
        defaultOption: "MATCHA",
        icon: "cake",
        accentColor: "#D97736",
      },
    ],
  },
  {
    index: 10,
    number: "11",
    monthName: "November",
    title: "My 1 of 1",
    subtitle: "Nggak ada duanya di dunia ini",
    frontNote:
      "November: tinggal selangkah menuju bulan lahirmu—dan tetap cuma kamu satu-satunya yang selalu pengen aku jaga.",
    story:
      "Menjelang Desember, aku cuma pengen bilang terima kasih sudah bertahan bareng sejauh ini. Dari sekian banyak orang di dunia, tetap kamu satu-satunya versi 1 of 1 yang selalu pengen aku rayain tiap tahun.",
    timestampLabel: "STOCK",
    timestampValue: "ONLY YOU",
    coverPhoto: "",
    photo: "/photos/11.jpg",
    cardTint: "#EADFE0",
    accentColor: "#6E232B",
    poseOffsetY: 0,
    catalog: {
      progress: {
        title: "Story · November",
        caption: "Langkah-langkah terakhir sebelum menutup bab usia 22.",
        photos: [],
      },
      berdua: {
        title: "Hanya Kita · November",
        caption: "Tenang, hangat, dan selalu bersyukur masih saling genggam.",
        photos: [],
      },
      makan: {
        title: "Makan Hangat · November",
        caption: "Musim hujan paling pas makan bareng yang hangat-hangat.",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "11-v1",
        slot: "01/03",
        category: "LETTER",
        name: "Handwritten Love Letter",
        note: "Surat tulis tangan asli khusus Nadia",
        options: ["PANJANG", "ROMANTIS"],
        defaultOption: "PANJANG",
        icon: "heart",
        accentColor: "#C8382B",
      },
      {
        id: "11-v2",
        slot: "02/03",
        category: "WISH",
        name: "Make One Secret Wish",
        note: "Ceritain ke aku, kita kejar bareng",
        options: ["SPILL NOW", "RAHASIA"],
        defaultOption: "SPILL NOW",
        icon: "star",
        accentColor: "#6E232B",
      },
      {
        id: "11-v3",
        slot: "03/03",
        category: "SURPRISE",
        name: "Random Surprise Day",
        note: "Kejutan tiba-tiba di hari biasa",
        options: ["SOON", "ANYDAY"],
        defaultOption: "SOON",
        icon: "gift",
        accentColor: "#FF4F17",
      },
    ],
  },
  {
    index: 11,
    number: "12",
    monthName: "Desember",
    title: "Birthday Queen",
    subtitle: "10 Desember 2003 — Official 23rd Drop",
    frontNote:
      "Selamat ulang tahun ke-23, Nadia Kumala Dewi! Bulan lahirmu akhirnya tiba—semoga tahun ke-23 ini penuh bahagia dan semua doamu terkabul.",
    story:
      "Selamat ulang tahun ke-23, Nadia Kumala Dewi. Terima kasih sudah lahir ke dunia tanggal 10 Desember 2003, sudah tumbuh sekuat ini, dan sudah jadi bagian terindah di hidupku. Semoga di usia 23 langkahmu selalu dimudahkan, rezekimu lancar, hatimu selalu ringan, dan kita terus rayakan banyak ulang tahun lagi bersama. Love you always, sayang!",
    timestampLabel: "DROP DATE",
    timestampValue: "10 DEC 2003",
    coverPhoto: "",
    photo: "/photos/12.jpg",
    cardTint: "#DFEEE8",
    accentColor: "#74B8A4",
    poseOffsetY: 0,
    catalog: {
      progress: {
        title: "Bab Baru 23 Tahun · Desember",
        caption: "Menutup tahun dengan syukur dan menyambut usia ke-23 yang lebih cerah.",
        photos: [],
      },
      berdua: {
        title: "Hari Spesial Kita · Desember",
        caption: "10 Desember — merayakan orang paling berharga dalam hidupku.",
        photos: [],
      },
      makan: {
        title: "Birthday Dinner · Desember",
        caption: "Makan spesial merayakan ulang tahun ke-23 Nadia—kamu yang pilih menunya!",
        photos: [],
      },
    },
    vouchers: [
      {
        id: "12-v1",
        slot: "01/03",
        category: "DINNER",
        name: "Birthday Dinner Date",
        note: "Makan malam spesial rayain 23 tahunmu",
        options: ["SUSHI", "STEAK", "PILIH KAMU"],
        defaultOption: "PILIH KAMU",
        icon: "dinner",
        accentColor: "#121212",
      },
      {
        id: "12-v2",
        slot: "02/03",
        category: "GIFT",
        name: "Special Birthday Gift",
        note: "Kado ulang tahun spesial buat Nadia",
        options: ["BUKA NOW", "SURPRISE"],
        defaultOption: "BUKA NOW",
        icon: "gift",
        accentColor: "#FF4F17",
      },
      {
        id: "12-v3",
        slot: "03/03",
        category: "VIP PASS",
        name: "Birthday Queen Pass",
        note: "Semua permintaan kamu hari ini dikabulin",
        options: ["10 DEC", "WEEKEND", "ANYTIME"],
        defaultOption: "10 DEC",
        icon: "crown",
        accentColor: "#E0A800",
      },
    ],
  },
];
