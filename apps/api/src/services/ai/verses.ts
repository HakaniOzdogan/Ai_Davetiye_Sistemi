// AI_PROMPTS.md §7 Ayet Kütüphanesi
export interface Verse {
  id: string
  sure: string
  ayetNo: string
  meal: string
  suitableTones: string[]
}

export const VERSES: Verse[] = [
  {
    id: 'rum-30-21',
    sure: 'Rum Suresi',
    ayetNo: '30:21',
    meal: '…aranıza sevgi ve merhamet koymuştur.',
    suitableTones: ['resmi', 'geleneksel', 'samimi'],
  },
  {
    id: 'nisa-4-1',
    sure: 'Nisa Suresi',
    ayetNo: '4:1',
    meal: '…sizi bir tek nefisten yaratan Rabbinizden korkun.',
    suitableTones: ['resmi', 'geleneksel'],
  },
  {
    id: 'furkan-25-74',
    sure: 'Furkan Suresi',
    ayetNo: '25:74',
    meal: 'Rabbimiz, bize eşlerimizden ve çocuklarımızdan göz aydınlığı ver.',
    suitableTones: ['samimi', 'geleneksel', 'siirsel'],
  },
  {
    id: 'hicr-15-47',
    sure: 'Hicr Suresi',
    ayetNo: '15:47',
    meal: 'Gönüllerindeki kini söküp attık; kardeşler olarak karşılıklı otururlar.',
    suitableTones: ['siirsel', 'samimi'],
  },
  {
    id: 'bakara-2-187',
    sure: 'Bakara Suresi',
    ayetNo: '2:187',
    meal: 'Eşleriniz sizin için bir elbise, siz de onlar için bir elbisesiniz.',
    suitableTones: ['siirsel', 'samimi'],
  },
  {
    id: 'tevbe-9-71',
    sure: 'Tevbe Suresi',
    ayetNo: '9:71',
    meal: 'Mümin erkekler ve mümin kadınlar birbirinin velisidir.',
    suitableTones: ['resmi', 'geleneksel'],
  },
]

export const DUAS = {
  klasik: 'Allah bu birlikteliği hayırlı ve mübarek kılsın.',
  genisletilmis:
    'Cenab-ı Hak bu mübarek birlikteliği hayırlı, ömürleri uzun ve huzurlu eylesin. Dualarınızla şereflendirmenizi bekleriz.',
  salihat: "Allah'ım bu birlikteliği salih nesiller ile mübarek kıl.",
} as const

export function getVersesByTone(tone: string): Verse[] {
  return VERSES.filter((v) => v.suitableTones.includes(tone))
}

export function getVerseById(id: string): Verse | undefined {
  return VERSES.find((v) => v.id === id)
}
