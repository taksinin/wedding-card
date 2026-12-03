/**
 * Wedding Card Configuration
 * สามารถแก้ไขชื่อบ่าวสาว วันเวลา สถานที่ รูปภาพ Google Maps API Key และบัญชีธนาคารได้ที่นี่
 * หรือจะอัปโหลดรูปภาพใหม่จากหน้าเว็บผ่านปุ่ม "จัดการรูปภาพ" ได้ทันที
 */
export const defaultWeddingConfig = {
  couple: {
    brideName: 'รักเธอ',
    brideNickname: 'มีเธอ',
    brideFullName: 'นางสาวรักเธอ คนเดียว',
    brideEnglish: 'Raktor',
    bridePhone: '012-345-6789',
    groomName: 'ความรัก',
    groomNickname: 'มีรัก',
    groomFullName: 'นายความรัก ยั่งยืน',
    groomEnglish: 'Kwamrak',
    groomPhone: '012-345-6789',
    monogram: 'R & K',
  },
  event: {
    dateISO: '2026-12-20T14:00:00+07:00',
    dateDisplayTH: 'วันอาทิตย์ที่ 20 ธันวาคม 2569',
    dateDisplayEN: 'SUNDAY, 20 DECEMBER 2026',
    quote:
      '“ความรักไม่ใช่เพียงการมองตากัน แต่คือการเดินเคียงข้างและมองไปในทิศทางเดียวกันตลอดไป”',
    invitationNote:
      'ขอเรียนเชิญท่านผู้มีเกียรติร่วมเป็นสักขีพยานและร่วมแสดงความยินดีในพิธีมงคลสมรสของเราทั้งสอง',
  },
  // Default photos (replace with your own files in public/images/ or upload via the in-page Studio)
  photos: {
    envelopeCard: './images/hero.jpg',
    hero: './images/hero.jpg',
    singleFeature: './images/story-1.jpg',
    singleCaption: 'Every love story is beautiful, but ours is my favorite.',
    duoPair: [
      {
        id: 'duo-1',
        src: './images/story-1.jpg',
        caption: 'จุดเริ่มต้นของคำว่าเรา',
      },
      {
        id: 'duo-2',
        src: './images/story-2.jpg',
        caption: 'ก้าวเดินไปด้วยกันในทุกวัน',
      },
    ],
    gallery: [
      {
        id: 'gal-1',
        src: './images/gallery-1.jpg',
        caption: 'รายละเอียดแห่งความทรงจำ',
      },
      {
        id: 'gal-2',
        src: './images/hero.jpg',
        caption: 'รอยยิ้มในวันแสนพิเศษ',
      },
      {
        id: 'gal-3',
        src: './images/story-2.jpg',
        caption: 'ใต้ซุ้มดอกไม้แห่งรัก',
      },
      {
        id: 'gal-4',
        src: './images/story-1.jpg',
        caption: 'จับมือกันตลอดไป',
      },
    ],
  },
  // Timeline / Schedule
  timeline: [
    {
      time: '13:30 น.',
      title: 'ลงทะเบียนแขกผู้มีเกียรติ',
      subtitle: 'Guest Registration & Welcome Drinks',
      description: 'ต้อนรับแขกผู้มีเกียรติทุกท่าน พร้อมร่วมถ่ายภาพหน้างาน',
      icon: 'fa-solid fa-envelope-open-text',
      period: 'ช่วงบ่าย',
    },
    {
      time: '14:00 น.',
      title: 'พิธีหลั่งน้ำพระพุทธมนต์ (รดน้ำสังข์)',
      subtitle: 'Water Pouring Ceremony',
      description: 'พิธีรดน้ำสังข์และรับพรอันเป็นสิริมงคลจากญาติผู้ใหญ่และแขกที่เคารพรัก',
      icon: 'fa-solid fa-hands-praying',
      period: 'ช่วงบ่าย',
    },
    {
      time: '17:30 น.',
      title: 'ต้อนรับเข้าสู่งานเลี้ยงและถ่ายภาพ',
      subtitle: 'Cocktail Reception & Photo Session',
      description: 'ร่วมถ่ายภาพเป็นที่ระลึกบริเวณซุ้มดอกไม้และเขียนคำอวยพรหน้างาน',
      icon: 'fa-solid fa-camera-retro',
      period: 'ช่วงเย็น',
    },
    {
      time: '18:30 น.',
      title: 'งานเลี้ยงฉลองมงคลสมรส',
      subtitle: 'Wedding Dinner Reception',
      description: 'เปิดตัวคู่บ่าวสาว ตัดเค้กมงคลสมรส โยนช่อดอกไม้ และร่วมรับประทานอาหารค่ำ',
      icon: 'fa-solid fa-champagne-glasses',
      period: 'ช่วงค่ำ',
    },
  ],
  dressCode: {
    label: 'Dress Code / ธีมสีการแต่งกาย',
    colors: [
      { name: 'Ivory White', hex: '#FFFDF9', border: '#E5D5D7' },
      { name: 'Soft Blush', hex: '#F6DCE0', border: '#E4C1C7' },
      { name: 'Dusty Rose', hex: '#C8828A', border: '#B97079' },
      { name: 'Champagne', hex: '#E8D5C4', border: '#D7C0AD' },
    ],
  },
  // Google Maps Location (put your Google Maps JavaScript API Key in VITE_GOOGLE_MAPS_API_KEY or below)
  location: {
    venueName: 'The Botanical Glasshouse & Garden',
    venueNameTH: 'เดอะ โบทานิคอล กลาสเฮ้าส์ แอนด์ การ์เด้น',
    address: '99 ถนนเจริญนคร แขวงคลองต้นไทร เขตคลองสาน กรุงเทพมหานคร 10600',
    lat: 13.7267,
    lng: 100.5105,
    placeQuery: 'ICONSIAM Bangkok',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    parkingNote: 'มีพื้นที่จอดรถรองรับกว่า 300 คัน พร้อมบริการ Valet Parking',
  },
  // Bank & QR Code for Digital Blessing Gift
  bankGift: {
    bankName: 'ธนาคารกสิกรไทย (KBank)',
    accountName: 'น.ส. รักเธอ คนเดียว และ นาย ความรัก ยั่งยืน',
    accountNumber: '098-7-65432-1',
    promptPayId: '089-123-4567',
    qrImage: '', // ถ้าใส่ URL/path ของรูป QR จริงจะแสดงทันที หรืออัปโหลดผ่านหน้าเว็บได้เลย
  },
  // Google Sheets + Google Drive Backend (Apps Script Web App)
  // ใช้ค่าจาก VITE_GOOGLE_SCRIPT_URL เฉพาะเมื่อเป็นลิงก์ script.google.com ที่ถูกต้อง มิฉะนั้นใช้ลิงก์สำรองด้านล่างอัตโนมัติ
  backend: {
    googleScriptUrl: (() => {
      const envUrl = String(import.meta.env.VITE_GOOGLE_SCRIPT_URL || '')
        .trim()
        .replace(/^['"]+|['"]+$/g, '')
        .trim()
      const defaultUrl =
        'https://script.google.com/macros/s/AKfycbzjWaD_ZnOLLT9r4fTZPU5Y65IW1iJIrr-JGUl7i1jg0_BNOlrwuEsE6O07XHmYaGc/exec'
      return envUrl.startsWith('https://script.google.com/') && !envUrl.includes('xxxxx')
        ? envUrl
        : defaultUrl
    })(),
    localAdminPin: import.meta.env.VITE_ADMIN_PIN || '2026',
    // ปรับเป็น false เมื่อ deploy ใช้งานจริง เพื่อให้แขกทั่วไปไม่เห็นปุ่ม "จัดการรูปภาพ" (บ่าวสาวยังเข้าผ่าน /admin ได้)
    showPublicStudio: false,
  },
}
