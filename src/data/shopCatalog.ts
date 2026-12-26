import { Product } from '../types';
import choralScoreImg from '../assets/images/shop_choral_score_1797867461942.jpg';
import pedagogyGuideImg from '../assets/images/shop_pedagogy_guide_1797867461320.jpg';
import vinylRecordingImg from '../assets/images/shop_vinyl_recording_1797867460587.jpg';
import yorubaFolioImg from '../assets/images/shop_yoruba_folio_1797867463186.jpg';

export const SHOP_HERO_IMAGE = yorubaFolioImg;

export const DEFAULT_SHOP_ITEMS: Product[] = [
  {
    id: 'heritage-of-grace-satb-score',
    title: 'Heritage of Grace — SATB Choral Score',
    category: 'Choral Scores',
    description:
      'Complete engraved score for mixed voices (SATB), piano, and optional Amapiano log drum percussion. Originally published in the Journal of Music Composition (JOMUSCOM, Vol. 2, No. 5, 2026), licensed for church, school, and concert choir rehearsals.',
    price: 7500,
    currency: 'NGN',
    fulfillmentType: 'digital',
    sku: 'MB-SC-001',
    stock: 999,
    coverImageUrl: choralScoreImg,
    features: [
      'Print-ready PDF full score (SATB + Piano & Percussion)',
      'Rehearsal performance notes on rhythmic integration',
      'Licensed for one ensemble (up to 40 singers)',
      'Instant digital access upon verified Paystack payment',
    ],
    status: 'active',
  },
  {
    id: 'yoruba-choral-praise-folio',
    title: "Oniruu'ru Iyin & Yorùbá Choral Folio",
    category: 'Manuscripts',
    description:
      'Curated archival folio uniting Oniruu’ru Iyin (Various Praise) and Ayo Keresi (The Joy of Christmas) alongside pronunciation guides and conducting annotations prepared for the Havilland Family Chorale.',
    price: 18500,
    currency: 'NGN',
    fulfillmentType: 'physical',
    sku: 'MB-FL-002',
    stock: 35,
    coverImageUrl: yorubaFolioImg,
    features: [
      'Heavyweight cream archival score sheets in linen ribbon tie',
      'Yorùbá lyric transliteration and diction notes',
      'SATB parts with optional traditional percussion cues',
      'Ships nationwide across Nigeria within 3–5 business days',
    ],
    status: 'active',
  },
  {
    id: 'early-childhood-music-workbook',
    title: 'Indigenous Music Pedagogy Workbook',
    category: 'Education Guides',
    description:
      'Practical classroom workbook translating Dr. Bakare’s early childhood music education research (JONMED No. 11 & No. 14) into lesson plans, indigenous folk rhymes, rhythmic games, and notation exercises for Nigerian schools.',
    price: 12000,
    currency: 'NGN',
    fulfillmentType: 'physical',
    sku: 'MB-ED-003',
    stock: 60,
    coverImageUrl: pedagogyGuideImg,
    features: [
      'Spiral-bound lay-flat teacher & student workbook',
      'Structured notation sheets and call-and-response games',
      'Aligned with early childhood and junior secondary curricula',
      'Includes choral warm-up sequences for school choirs',
    ],
    status: 'active',
  },
  {
    id: 'havilland-choral-collector-edition',
    title: 'The Choral Harmony — Collector Audio Edition',
    category: 'Audio Recordings',
    description:
      'Curated recording anthology celebrating contemporary Nigerian sacred and gospel-classical choral repertoire directed by Dr. Micheal Adeleke Bakare. Mastered for high-fidelity listening and study by conductors and choirs.',
    price: 25000,
    currency: 'NGN',
    fulfillmentType: 'physical',
    sku: 'MB-AU-004',
    stock: 20,
    coverImageUrl: vinylRecordingImg,
    features: [
      'Numbered collector sleeve with programme essays',
      'Curated sacred & intercultural choral performances',
      'Companion liner notes by Dr. Micheal Adeleke Bakare',
      'Dispatched from Lagos with protective archival packaging',
    ],
    status: 'active',
  },
  {
    id: 'school-choir-career-handbook',
    title: 'From School Choir to Professional Stage — Digital Guide',
    category: 'Books & Monographs',
    description:
      'A concise research-backed monograph and mentorship handbook examining choral pathways in Lagos State secondary schools, designed for music directors, parents, and emerging vocalists planning sustained musical careers.',
    price: 5000,
    currency: 'NGN',
    fulfillmentType: 'digital',
    sku: 'MB-BK-005',
    stock: 999,
    coverImageUrl: '',
    features: [
      'High-resolution PDF monograph (84 pages)',
      'Structured choral audition and pathway checklists',
      'Includes curriculum recommendations for school administrators',
      'Reference citations from AJRMA Vol. 19 (2026)',
    ],
    status: 'active',
  },
  {
    id: 'choral-director-rehearsal-kit',
    title: 'Gospel & Classical Choral Rehearsal Toolkit',
    category: 'Digital Resources',
    description:
      'Essential rehearsal templates, intonation warm-ups, sectional schedules, and RAMBMUSCAFRICA worship stewardship frameworks created for church music directors and university ensemble leaders.',
    price: 9500,
    currency: 'NGN',
    fulfillmentType: 'digital',
    sku: 'MB-DG-006',
    stock: 999,
    coverImageUrl: '',
    features: [
      'Editable rehearsal planners and vocal balance charts',
      '12-week concert preparation calendar template',
      'Choral diction and phrasing guide for bilingual repertoire',
      'Digital PDF bundle ready after checkout',
    ],
    status: 'active',
  },
];

export const DEFAULT_SHOP_MAP: Record<string, Product> = DEFAULT_SHOP_ITEMS.reduce(
  (acc, item) => {
    if (item.id) acc[item.id] = item;
    return acc;
  },
  {} as Record<string, Product>
);
