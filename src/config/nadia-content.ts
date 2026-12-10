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
  emptyState?: { title: string; message: string; icon?: VoucherIconType };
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
  /** Pilihan media khusus untuk kartu di Line. */
  lineCover?: MediaAsset;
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

export const DECEMBER_GATE = {
  locked: true,
  title: "SELAMAT ULANG TAHUN NADIA KUMALA DEWI SAYANG AKUUU",
  wish: "WISH U ALL THE BEST, HOPE U CAN ACHIEVE MORE AND MORE",
  signature: "UNLIMITED LOVE FROM DEWA",
  status: "Bulan 12 locked",
  hint: "Meet to unlock :)",
};

export function isChapterLocked(number: string): boolean {
  return number === "12" && DECEMBER_GATE.locked;
}

export const NADIA_CHAPTERS: BirthdayChapter[] = [
  {
    index: 0,
    number: "01",
    monthName: "Januari",
    title: "The Smile",
    subtitle: "Awal tahun, langkah baru kita",
    frontNote:
      "Januari jadi awal tahun yang berkesan buat kita. Aku sidang pendadaran, dan di akhir bulan kamu baru berangkat magang.",
    story:
      "Dari Januari, ada dua momen yang masih nempel di kepalaku. Bulan itu aku sidang pendadaran, dan di akhir Januari kamu baru berangkat magang. Waktu itu kita sama-sama lagi melangkah ke hal baru. Kalau lihat foto-foto bulan itu, aku masih suka senyum sendiri. Aku bangga sama kamu, sayang.",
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
    title: "Still Close",
    subtitle: "Masa magangmu dan awal LDR kita",
    frontNote:
      "Bulan ini kamu lagi magang, dan kita mulai LDR. Saling tukar kabar jadi hal yang aku tunggu.",
    story:
      "Februari jadi bulan pertama kita jalanin LDR. Selama kamu magang, aku selalu nunggu kabar dan cerita tentang harimu. Kalau lagi kangen, ngobrol sebentar sama kamu aja udah bikin hariku lebih enak. Aku senang kita tetap bisa saling nemenin dari jauh, sayang.",
    timestampLabel: "MILESTONE",
    timestampValue: "LDR BEGINS",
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
    title: "Worth the Wait",
    subtitle: "Ketemu pas Lebaran di sela magang",
    frontNote:
      "Di sela magangmu, akhirnya kita bisa ketemu pas Lebaran. Senang banget bisa bareng kamu lagi sebelum kamu balik magang.",
    story:
      "Maret itu kamu masih magang dan sempat sakit. Aku kepikiran kamu, apalagi kita lagi jauh. Pas Lebaran, akhirnya kita bisa ketemu lagi. Senang banget rasanya bisa lihat kamu langsung dan ngobrol bareng. Habis Lebaran, kamu balik magang dan kita lanjut LDR. Ketemu waktu itu jadi salah satu hal yang paling aku inget dari Maret.",
    timestampLabel: "MOMENT",
    timestampValue: "LEBARAN",
    coverPhoto: "",
    lineCover: {
      src: "/months/03/progress/02.mp4",
      kind: "video",
      label: "02",
    },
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
    title: "My Favorite PA",
    subtitle: "Kamu pulang dari magang, aku wisuda",
    frontNote:
      "April, kamu selesai magang dan pulang. Pas aku wisuda, aku bangga banget lihat kamu jadi PA andalanku.",
    story:
      "April itu kamu selesai magang dan pulang, terus aku wisuda. Aku bangga banget lihat kamu jadi PA-ku hari itu. Kamu ngarahin aku dan bantu koordinasi keluargaku, jadi aku lebih tenang dan bisa nikmatin wisudanya. H+1 wisuda aku udah langsung berangkat dinas lagi, hehe. Makasih udah nemenin dan bantuin aku di hari sepenting itu, sayang.",
    timestampLabel: "MILESTONE",
    timestampValue: "WISUDA",
    coverPhoto: "",
    lineCover: {
      src: "/months/04/progress/02.jpg",
      kind: "image",
      label: "02",
    },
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
    title: "One Page at a Time",
    subtitle: "Perjuangan skripsimu dan dinginnya CNB",
    frontNote:
      "Mei itu berat buat kamu karena skripsi. Yang paling aku inget, kita ngerjainnya berdua sampai ke CNB.",
    story:
      "Kalau inget Mei, aku langsung kebayang kita ngerjain skripsimu berdua sampai ke CNB. Dingin-dingin gitu, untung waktu itu kita pakai mobil, hehe. Aku lihat sendiri betapa beratnya skripsi buat kamu bulan itu. Aku bangga sama kamu yang terus berusaha, dan aku senang bisa nemenin kamu, sayang.",
    timestampLabel: "MOMENT",
    timestampValue: "SKRIPSI",
    coverPhoto: "",
    lineCover: {
      src: "/months/05/progress/05.jpg",
      kind: "image",
      label: "05",
    },
    photo: "/photos/05.jpg",
    cardTint: "#F2E2E6",
    accentColor: "#E05A84",
    poseOffsetY: 2,
    catalog: {
      progress: {
        title: "Perjuangan Skripsi · Mei",
        caption: "Hari-hari kamu bergelut dengan skripsi.",
        photos: [],
      },
      berdua: {
        title: "Momen Berdua · Mei",
        caption: "Aku senang bisa nemenin kamu di tengah perjuangan skripsimu.",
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
    title: "Proud of You",
    subtitle: "Tetap tekun ngerjain naskah",
    frontNote:
      "Juni berat banget buat skripsimu, cantikku. Aku lihat kamu tetap tekun ngerjain naskah, dan aku bangga banget sama kamu.",
    story:
      "Juni itu super duper berat buat kamu, cantikku. Banyak temanmu udah sidang, sementara kamu masih ngerjain naskah. Belum lagi urusan sama Pak Guruh yang ANGELL itu dan faktor X yang bikin semuanya makin susah. Di tengah semua itu, kamu tetap tekun ngerjain skripsimu. I'm so proud of you and your dedication, sayang. Aku juga inget waktu kita sempat mau jualan cheesecake bareng. Rencananya belum kesampaian. Cheesecake buatanmu enak banget, sayang. Aku mau lagi, hehehe.",
    timestampLabel: "RESPECT",
    timestampValue: "DEDICATION",
    coverPhoto: "",
    lineCover: {
      src: "/months/06/progress/03.jpg",
      kind: "image",
      label: "03",
    },
    photo: "/photos/06.jpg",
    cardTint: "#E7EAD8",
    accentColor: "#0E8A72",
    poseOffsetY: -1,
    catalog: {
      progress: {
        title: "Story · Juni",
        caption: "Usahamu ngerjain naskah di bulan yang berat.",
        photos: [],
      },
      berdua: {
        title: "Momen Berdua · Juni",
        caption: "Di sela hari-hari yang berat, aku senang bisa bareng kamu.",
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
    title: "You Did It",
    subtitle: "Senyum lega yang aku kangenin",
    frontNote:
      "This month, you did it, sayang. Setelah bolak-balik Jogja, aku akhirnya bisa lihat senyum puasmu lagi. Love that smile.",
    story:
      "Setelah semua pusing dan mondar-mandir ke Jogja, akhirnya di Juli aku bisa lihat kamu senyum lebar lagi. Aku seneng banget lihat kamu selega itu. Love that smile, sayang. Bulan itu kita lagi LDR, jadi waktu bisa ketemu lagi rasanya berharga banget. Aku juga masih inget cheesecake enak di BBC dan makan di Tokyo Rock, wkwk. Main ke Tawangmangu waktu itu jadi jalan bareng paling lega yang pernah aku rasain. Kita bisa nikmatin waktu berdua tanpa beban di pundak kita, hehe.",
    timestampLabel: "VIBE",
    timestampValue: "LEGA",
    coverPhoto: "",
    lineCover: {
      src: "/months/07/progress/10.jpg",
      kind: "image",
      label: "10",
    },
    photo: "/photos/07.jpg",
    cardTint: "#EAE3DA",
    accentColor: "#A67C52",
    poseOffsetY: -3,
    catalog: {
      progress: {
        title: "Senyum Lega · Juli",
        caption: "Setelah bolak-balik Jogja, akhirnya aku bisa lihat senyum puasmu lagi.",
        photos: [],
      },
      berdua: {
        title: "Jalan Bareng · Juli",
        caption: "Main ke Tawangmangu sambil nikmatin waktu berdua tanpa beban.",
        photos: [],
      },
      makan: {
        title: "Kulineran · Juli",
        caption: "Cheesecake enak di BBC dan makan bareng di Tokyo Rock.",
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
    title: "A Little Breather",
    subtitle: "Melepas penat naik Sekupiii",
    frontNote:
      "Agustus lebih santai. Kamu lepas penat dengan keluyuran naik Sekupiii dan mampir ke wisuda teman-temanmu.",
    story:
      "Agustus nggak banyak kegiatan. Kita juga masih LDR bulan itu, hehehe. Kamu lepas penat, keluyuran naik Sekupiii, dan nyamperin teman-temanmu yang wisuda. Aku inget banget waktu itu kamu sempat iri lihat mereka wisuda. Aku ngerti kok. Setelah semua yang kamu lewatin, wajar kalau kamu juga pengin ngerasain momen itu. Aku juga udah nggak sabar lihat kamu wisuda, sayang.",
    timestampLabel: "VIBE",
    timestampValue: "SANTAI",
    coverPhoto: "",
    photo: "/photos/08.jpg",
    cardTint: "#E4E0EB",
    accentColor: "#5E4B8B",
    poseOffsetY: 1,
    catalog: {
      progress: {
        title: "Melepas Penat · Agustus",
        caption: "Keluyuran naik Sekupiii dan mampir ke wisuda teman-temanmu.",
        photos: [],
      },
      berdua: {
        title: "Momen Berdua · Agustus",
        caption: "Hari-hari yang lebih santai di bulan Agustus.",
        emptyState: {
          title: "Kangen dari jauh",
          message: "Bulan ini kita masih LDR, jadi belum ada foto berdua. Kangennya aku simpan dulu, hehe.",
        },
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
    title: "Together Again",
    subtitle: "Akhirnya ketemu lagi di Jakarta",
    frontNote:
      "Kamu nyusulin aku ke Jakarta. Yeyyy, akhirnya kita udah nggak LDR dan bisa ketemu lagi!",
    story:
      "September awalnya kamu ngisi kegiatan dari Mama Rita, wkwk. Terus tiba-tiba kamu dapet magang dari Mama Rita dan nyusulin aku ke Jakarta. Yeyyy, aku happy banget akhirnya kita udah nggak LDR! Inget nggak aku nyamperin kamu ke stasiun jam 3 pagi buat angkatin koper kamu? Wkwk. Terus kita pertama kali ke Obihiro yang enak bangettt itu. Love it, baby.",
    timestampLabel: "STATUS",
    timestampValue: "KETEMU LAGI",
    coverPhoto: "",
    photo: "/photos/09.jpg",
    cardTint: "#E5E2DB",
    accentColor: "#6E5849",
    poseOffsetY: 2,
    catalog: {
      progress: {
        title: "Story · September",
        caption: "Dari ngisi kegiatan sampai dapet magang dari Mama Rita.",
        photos: [],
      },
      berdua: {
        title: "Ketemu Lagi · September",
        caption: "Nyamperin kamu ke stasiun jam 3 pagi dan bantu angkatin koper, wkwk.",
        photos: [],
      },
      makan: {
        title: "Makan Bareng · September",
        caption: "Pertama kalinya kita ke Obihiro. Enak bangettt!",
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
    title: "Out and About",
    subtitle: "Akhirnya bisa sering jalan bareng lagi",
    frontNote:
      "Oktober cukup berat buat kamu, sayang. Aku seneng akhirnya bisa lebih sering jalan bareng kamu setelah LDR.",
    story:
      "Oktober itu berat buat kamu, sayang. Ada urusan kos pertamamu di Jakarta, ditambah kegiatan di Pusgenri yang nggak sesuai bidangmu. Aku bangga lihat kamu tetap berusaha ngejalanin semuanya. Setelah sekian lama LDR, aku happy banget akhirnya bisa sering ngajak kamu jalan lagi. TERIMA KASIH PUSGENRIII UDAH BAWA CANTIKKU KE JAKARTAAAAA!",
    timestampLabel: "VIBE",
    timestampValue: "JALAN BARENG",
    coverPhoto: "",
    lineCover: {
      src: "/months/10/progress/21.jpg",
      kind: "image",
      label: "21",
    },
    photo: "/photos/10.jpg",
    cardTint: "#F0E6D2",
    accentColor: "#E6A817",
    poseOffsetY: -2,
    catalog: {
      progress: {
        title: "Story · Oktober",
        caption: "Cerita kamu bareng Pusgenriii di Jakarta.",
        photos: [],
      },
      berdua: {
        title: "Sering Jalan Bareng · Oktober",
        caption: "Seneng banget akhirnya bisa sering keluar sama kamu lagi.",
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
    title: "Love This November",
    subtitle: "MagangHub, kos baru, dan akhirnya wisuda!",
    frontNote:
      "Satu per satu impianmu mulai tercapai. Kamu keterima MagangHub, pindah ke kos yang lebih nyaman, dan KAMU WISUDAAAAAAA!",
    story:
      "November ini kamu apply MagangHub dan alhamdulillah KETRIMAAA! Aku seneng banget, sayang. Aku lihat kamu terus berusaha di tengah tangis dan keluh kesah sampai satu per satu impianmu tercapai. Akhirnya kamu magang di bidangmu, pindah ke kos yang jauh lebih nyaman, dan yang paling aku tunggu, KAMU WISUDAAAAAAA! You did it, babyyy. Bahagianya super duper dar der dor. Love this November.",
    timestampLabel: "MILESTONE",
    timestampValue: "WISUDA!",
    coverPhoto: "",
    lineCover: {
      src: "/months/11/progress/13.jpg",
      kind: "image",
      label: "13",
    },
    photo: "/photos/11.jpg",
    cardTint: "#EADFE0",
    accentColor: "#6E232B",
    poseOffsetY: 0,
    catalog: {
      progress: {
        title: "Satu per Satu · November",
        caption: "Keterima MagangHub, pindah kos, dan akhirnya wisuda.",
        photos: [],
      },
      berdua: {
        title: "Bahagia Bareng · November",
        caption: "Seneng banget bisa ikut ngerayain kabar-kabar baikmu.",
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
        emptyState: {
          title: "Pencapaian barumu",
          message: "Nanti kita simpan foto pencapaian-pencapaian barumu di sini, yaa.",
          icon: "star",
        },
        photos: [],
      },
      berdua: {
        title: "Hari Spesial Kita · Desember",
        caption: "10 Desember — merayakan orang paling berharga dalam hidupku.",
        emptyState: {
          title: "Foto ulang tahun kita",
          message: "Nanti kita isi dengan foto ulang tahun pas kita ketemu, yaa.",
          icon: "camera",
        },
        photos: [],
      },
      makan: {
        title: "Birthday Dinner · Desember",
        caption: "Makan spesial merayakan ulang tahun ke-23 Nadia—kamu yang pilih menunya!",
        emptyState: {
          title: "Makan bareng pas ulang tahun",
          message: "Foto makan barengnya kita simpan di sini pas ketemu nanti.",
          icon: "cake",
        },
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
