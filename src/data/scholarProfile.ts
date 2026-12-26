import { PortfolioWork, Service } from '../types';
import { EDITORIAL_MEDIA } from './editorialMedia';

export const SCHOLAR_LINKS = {
  googleScholar:
    'https://scholar.google.com/citations?user=nTSKdToAAAAJ&hl=en&citsig=AKLELW9ODPfIuDgr4qTZEROp0OI1',
  researchGate: 'https://www.researchgate.net/profile/Micheal-Bakare-3',
  orcid: 'https://orcid.org/0009-0002-5686-4353',
  jomuscom: 'https://jomuscom.org',
  ysrDoi: 'https://doi.org/10.32473/ysr.11.2.143220',
  ssrDoi: 'https://doi.org/10.33234/SSR.22.12',
} as const;

export const SCHOLAR_PROFILE = {
  displayName: 'Dr. Micheal Adeleke Bakare',
  shortName: 'Micheal Bakare',
  alternateSpelling: 'Michael Adeleke Bakare',
  title: 'Music Educator, Musicologist, Composer & Choral Director',
  degree: 'Ph.D.',
  orcidId: '0009-0002-5686-4353',
  primaryAffiliation: 'Department of Music and Sound Production, University of Lagos (UNILAG)',
  secondaryAffiliation: 'Meadow Hall College of Education, Lagos State, Nigeria',
  location: 'Akoka, Lagos, Nigeria',
  portraitUrl: '/assets/aistudio/Polished_Corporate_Portrait_01f31753.png',
  researchAreas: [
    'Music Education',
    'Musicology',
    'Composition',
    'Gender Studies',
    'Popular Music',
  ],
  memberships: [
    { code: 'ISME', name: 'International Society for Music Education' },
    { code: 'ANIM', name: 'Association of Nigerian Musicologists' },
    { code: 'SOMEN', name: 'Society of Music Educators in Nigeria' },
    { code: 'PASMAE', name: 'Pan African Society for Musical Arts Education' },
  ],
  initiatives: [
    {
      name: 'RAMBMUSCAFRICA',
      description:
        'An African global brand and platform founded by Dr. Bakare focused on gospel music stewardship, training, and resources.',
    },
    {
      name: 'Havilland Chorale',
      description:
        'A Lagos-based inter-denominational choral ensemble (also known as Havilland Family Chorale) directed by Dr. Bakare.',
    },
  ],
  shortBio:
    'Dr. Micheal Adeleke Bakare (Ph.D., ORCID 0009-0002-5686-4353) is a Nigerian music educator, musicologist, composer, Afro-classic pianist, producer, and choral director affiliated with the Department of Music and Sound Production, University of Lagos (UNILAG), and Meadow Hall College of Education in Lagos State. His scholarship spans music education, musicology, composition, gender studies, and popular music. He is the founder of RAMBMUSCAFRICA and artistic/choral director of the Lagos-based Havilland Chorale, and a member of ISME, ANIM, SOMEN, and PASMAE. Profiles: Google Scholar & ResearchGate.',
};

export interface DetailedWork extends PortfolioWork {
  venue?: string;
  doi?: string;
  sections?: string[];
  instrumentation?: string;
  citation?: string;
}

export const REAL_WORKS_ARCHIVE: DetailedWork[] = [
  {
    id: 'heritage-of-grace-amapiano-anthem',
    title: 'Heritage of Grace: An Amapiano-Infused Nigerian Choral Anthem for Christmas Thanksgiving',
    category: 'Compositions',
    role: 'Composer & Author',
    year: '2026',
    collaborators: 'Published in Journal of Music Composition (JOMUSCOM)',
    venue: 'Journal of Music Composition (JOMUSCOM), Vol. 2, No. 5, pp. 121–143 (December 2026)',
    coverImageUrl: EDITORIAL_MEDIA.choralHall,
    description: `A contemporary Nigerian choral composition written for mixed voices (SATB), piano, and percussion that reimagines the traditional Christmas thanksgiving anthem through contemporary popular music idioms.

Published in the Journal of Music Composition (JOMUSCOM, Vol. 2, No. 5, pp. 121–143, December 2026), the accompanying study examines how the pitch-bending decay of the Amapiano log drum operates simultaneously as a rhythmic engine and harmonic scaffolding.

The work frames choral composition as a socio-musical archive highlighting the festive intersection between sacred choral art and contemporary popular culture—advancing a model of intercultural compositional modernism within Nigerian art music.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'SATB Choir, Piano & Percussion • JOMUSCOM Vol. 2, No. 5',
    instrumentation: 'Mixed Voices (SATB), Piano, Percussion & Amapiano Log Drum',
    sections: [
      'Sacred Thanksgiving Theme & Choral Statement (SATB)',
      'Amapiano Log Drum Rhythmic-Harmonic Integration',
      'Intercultural Compositional Synthesis & Finale',
    ],
    citation:
      'Bakare, M. A. (2026). Heritage of Grace: An Amapiano-Infused Nigerian Choral Anthem for Christmas Thanksgiving. Journal of Music Composition (JOMUSCOM), 2(5), 121–143.',
    externalLinks: [
      { title: 'Journal of Music Composition (JOMUSCOM)', url: SCHOLAR_LINKS.jomuscom },
      { title: 'Google Scholar Profile', url: SCHOLAR_LINKS.googleScholar },
    ],
    relatedWorks: ['ayo-keresi-joy-of-christmas', 'oniruuru-iyin-various-praise'],
    seoTitle: 'Heritage of Grace | Dr. Micheal Adeleke Bakare',
    seoDescription:
      'Amapiano-infused Nigerian SATB choral anthem published in JOMUSCOM Vol. 2, No. 5 (2026).',
    status: 'published',
  },
  {
    id: 'musicking-deeper-christian-life',
    title: 'Musicking the Structure of Deeper Christian Life Ministries',
    category: 'Scholarly Works',
    role: 'Co-Author (First Author)',
    year: '2026',
    collaborators: 'With Opeyemi Adeyinka Asaolu',
    venue: 'Yoruba Studies Review, Vol. 11, No. 2, pp. 177–200 (September 2026)',
    doi: '10.32473/ysr.11.2.143220',
    coverImageUrl: EDITORIAL_MEDIA.lectureHall,
    description: `An ethnographic and musicological study co-authored by Micheal Bakare and Opeyemi Adeyinka Asaolu investigating church sound, Pentecostal musical practices, and structural hymnody within Deeper Christian Life Ministries.

Published in Yoruba Studies Review (Vol. 11, No. 2, pp. 177–200, September 2026), the article applies the lens of "musicking" to understand how communal music-making shapes institutional identity, worship structure, and congregational participation.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'Journal Article • DOI: 10.32473/ysr.11.2.143220',
    citation:
      'Bakare, M., & Asaolu, O. A. (2026). Musicking the Structure of Deeper Christian Life Ministries. Yoruba Studies Review, 11(2), 177–200. https://doi.org/10.32473/ysr.11.2.143220',
    externalLinks: [
      { title: 'Read via DOI (Yoruba Studies Review)', url: SCHOLAR_LINKS.ysrDoi },
      { title: 'View on ResearchGate', url: SCHOLAR_LINKS.researchGate },
    ],
    relatedWorks: ['kogokogo-anthem-cathedral-mofe'],
    seoTitle: 'Musicking the Structure of Deeper Christian Life Ministries',
    seoDescription:
      'Ethnographic study by Micheal Bakare and Opeyemi Adeyinka Asaolu in Yoruba Studies Review (2026).',
    status: 'published',
  },
  {
    id: 'kogokogo-anthem-cathedral-mofe',
    title:
      'Historical Significance of Kogókogó Anthem as a Musical Representation of Unity in the Cathedral Church of Holy Trinity Mọfẹ, Southwest Nigeria',
    category: 'Scholarly Works',
    role: 'Co-Author',
    year: '2026',
    collaborators: 'With Opeyemi Adeyinka Asaolu (Lead Author)',
    venue: 'Southern Semiotic Review, Issue 22 (ISSN 2202-2783)',
    doi: '10.33234/SSR.22.12',
    coverImageUrl: EDITORIAL_MEDIA.manuscriptDesk,
    description: `Co-authored with Opeyemi Adeyinka Asaolu and published in Southern Semiotic Review (Issue 22), this study examines the Kogókogó anthem at the Cathedral Church of Holy Trinity, Mọfẹ, in Southwest Nigeria.

The paper explores how the anthem operates as a powerful symbol of communal identity, solidarity, and Yorùbá musical heritage within Anglican church life—bridging historical memory, semiotic meaning, and liturgical unity.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'Peer-Reviewed Article • DOI: 10.33234/SSR.22.12',
    citation:
      'Asaolu, O. A., & Bakare, M. A. (2026). Historical Significance of Kogókogó Anthem as a Musical Representation of Unity in the Cathedral Church of Holy Trinity Mọfẹ, Southwest Nigeria. Southern Semiotic Review, Issue 22. https://doi.org/10.33234/SSR.22.12',
    externalLinks: [
      { title: 'Read via DOI (Southern Semiotic Review)', url: SCHOLAR_LINKS.ssrDoi },
      { title: 'Google Scholar Profile', url: SCHOLAR_LINKS.googleScholar },
    ],
    relatedWorks: ['musicking-deeper-christian-life'],
    seoTitle: 'Historical Significance of Kogókogó Anthem | Bakare & Asaolu',
    seoDescription:
      'Semiotic and historical church music study in Southern Semiotic Review Issue 22.',
    status: 'published',
  },
  {
    id: 'school-choir-professional-stage-ajrma',
    title:
      'From School Choir to Professional Stage: Career Pathways Emerging from Choral Participation in Lagos State Secondary Schools',
    category: 'Publications',
    role: 'Author',
    year: '2026',
    collaborators: 'University of Lagos (UNILAG)',
    venue: 'Awka Journal of Research in Music and the Arts (AJRMA), Vol. 19, No. 1, pp. 21–29 (2026)',
    coverImageUrl: EDITORIAL_MEDIA.grandPiano,
    description: `Published in the Awka Journal of Research in Music and the Arts (AJRMA, Vol. 19, No. 1, pp. 21–29, 2026), this study investigates how participation in secondary school choirs shapes musical development and professional career pathways across Lagos State, Nigeria.

Building on Dr. Bakare's ongoing work in Nigerian music education, the article highlights how foundational ensemble singing, aural skills training, and mentorship within school choirs translate into sustained artistic and professional trajectories.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'AJRMA Vol. 19, No. 1 • pp. 21–29',
    citation:
      'Bakare, M. A. (2026). From School Choir to Professional Stage: Career Pathways Emerging from Choral Participation in Lagos State Secondary Schools. Awka Journal of Research in Music and the Arts (AJRMA), 19(1), 21–29.',
    externalLinks: [
      { title: 'Google Scholar Profile', url: SCHOLAR_LINKS.googleScholar },
      { title: 'ResearchGate Profile', url: SCHOLAR_LINKS.researchGate },
    ],
    relatedWorks: ['beyond-singing-choral-music-schools'],
    seoTitle: 'From School Choir to Professional Stage | Dr. Micheal Bakare',
    seoDescription:
      'Research on choral participation and career pathways in Lagos State secondary schools (AJRMA 2026).',
    status: 'published',
  },
  {
    id: 'ayo-oluranti-bigi-man-appraisal',
    title: "Appraisal of Ayo Oluranti's Ingenuity in Art Music Composition as Demonstrated in Bigi Man",
    category: 'Publications',
    role: 'Chapter Author',
    year: '2024',
    collaborators: 'In book edited by Oghenemudiakevwe Igbi (Malthouse Press)',
    venue:
      'Chapter 8, Emerging Trends in Nigerian Art Music Composition and Performance (Malthouse Press, 2024)',
    coverImageUrl: EDITORIAL_MEDIA.manuscriptDesk,
    description: `Published as Chapter 8 in Emerging Trends in Nigerian Art Music Composition and Performance (edited by Oghenemudiakevwe Igbi, Malthouse Press, 2024), this scholarly appraisal examines contemporary Nigerian composer Ayo Oluranti's prominent work Bigi Man.

Utilizing musical analysis, cultural contextualization, interviews, and audience reception insights, the chapter investigates how Oluranti weaves indigenous cultural traditions, folklore, and African vocal/speech-rhythm elements into contemporary art music frameworks—evaluating the piece's technical craft, structural design, and contribution to Nigerian art music identity.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'Book Chapter 8 • Malthouse Press (2024)',
    sections: [
      'Tradition Meets Modernity in Nigerian Art Music',
      'Compositional Prowess & Structural Design of Bigi Man',
      'Cultural Contextualization & Audience Reception',
    ],
    citation:
      "Bakare, M. (2024). Appraisal of Ayo Oluranti's Ingenuity in Art Music Composition as Demonstrated in Bigi Man. In O. Igbi (Ed.), Emerging Trends in Nigerian Art Music Composition and Performance (Ch. 8). Malthouse Press.",
    externalLinks: [
      { title: 'View on ResearchGate', url: SCHOLAR_LINKS.researchGate },
      { title: 'Google Scholar Profile', url: SCHOLAR_LINKS.googleScholar },
    ],
    relatedWorks: ['heritage-of-grace-amapiano-anthem'],
    seoTitle: "Appraisal of Ayo Oluranti's Bigi Man | Dr. Micheal Bakare",
    seoDescription:
      'Chapter 8 in Emerging Trends in Nigerian Art Music Composition and Performance (Malthouse Press, 2024).',
    status: 'published',
  },
  {
    id: 'creative-components-don-jazzy-jonmed',
    title: 'Analysis of Creative Components in Selected Songs of Don Jazzy',
    category: 'Scholarly Works',
    role: 'Author',
    year: '2023',
    collaborators: 'University of Lagos / Meadow Hall College of Education',
    venue: 'The Journal of Nigerian Music Education (JONMED), No. 15 (May 2023), ISSN 1597-2443',
    coverImageUrl: EDITORIAL_MEDIA.grandPiano,
    description: `Published in The Journal of Nigerian Music Education (JONMED, No. 15, May 2023, ISSN 1597-2443), this popular music analysis explores the production aesthetics, stylistic choices, and creative components in selected songs by Nigerian producer and artist Don Jazzy (Michael Collins Ajereh).

The study bridges Nigerian musicology and contemporary popular culture, demonstrating how analytical frameworks can illuminate craft, rhythmic innovation, and cultural resonance in modern Nigerian music production.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'JONMED No. 15 • May 2023 • ISSN 1597-2443',
    citation:
      'Bakare, M. A. (2023). Analysis of Creative Components in Selected Songs of Don Jazzy. The Journal of Nigerian Music Education (JONMED), 15.',
    externalLinks: [
      { title: 'Google Scholar Profile', url: SCHOLAR_LINKS.googleScholar },
      { title: 'ResearchGate Profile', url: SCHOLAR_LINKS.researchGate },
    ],
    relatedWorks: ['relevance-music-social-media-covid19'],
    seoTitle: 'Creative Components in Selected Songs of Don Jazzy | Bakare',
    seoDescription:
      'Popular music production analysis published in JONMED No. 15 (May 2023).',
    status: 'published',
  },
  {
    id: 'beyond-singing-choral-music-schools',
    title: 'Beyond Singing: Implications of Choral Music Performance in Nigerian Schools',
    category: 'Publications',
    role: 'Author',
    year: '2022',
    collaborators: 'Journal of Nigerian Music Education (JONMED)',
    venue: 'The Journal of Nigerian Music Education (JONMED), No. 14, pp. 25–30 (2022)',
    coverImageUrl: EDITORIAL_MEDIA.choralHall,
    description: `Published in The Journal of Nigerian Music Education (JONMED, No. 14, pp. 25–30, 2022), this paper examines choral music education inside Nigerian educational institutions, arguing that the value of school choirs extends far beyond vocal performance or entertainment.

It analyzes the cognitive, social, disciplinary, and collaborative implications of choral training for students, reinforcing its broader developmental role within the Nigerian school curriculum.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'JONMED No. 14 • pp. 25–30 (2022)',
    citation:
      'Bakare, M. A. (2022). Beyond Singing: Implications of Choral Music Performance in Nigerian Schools. Journal of Nigerian Music Education (JONMED), 14, 25–30.',
    externalLinks: [
      { title: 'View on ResearchGate', url: SCHOLAR_LINKS.researchGate },
      { title: 'Google Scholar Profile', url: SCHOLAR_LINKS.googleScholar },
    ],
    relatedWorks: ['school-choir-professional-stage-ajrma', 'early-childhood-music-yoruba-culture'],
    seoTitle: 'Beyond Singing: Choral Music in Nigerian Schools | Bakare',
    seoDescription:
      'Article on developmental implications of school choral performance in JONMED No. 14 (2022).',
    status: 'published',
  },
  {
    id: 'music-therapy-in-the-bible',
    title: 'An Exploration of Music Therapy in the Bible',
    category: 'Scholarly Works',
    role: 'Co-Author (First Author)',
    year: '2020',
    collaborators: 'With O. S. Babalola',
    venue:
      'Anchor University Journal of Humanities, Management and Social Sciences, Vol. 1, No. 1, p. 61 (2020)',
    coverImageUrl: EDITORIAL_MEDIA.lectureHall,
    description: `Co-authored by Michael A. Bakare and O. S. Babalola and published in the Anchor University Journal of Humanities, Management and Social Sciences (Vol. 1, No. 1, p. 61, 2020), this research investigates historical and scriptural accounts of music used for healing, psychological relief, and spiritual restoration.

Drawing notable parallels between ancient biblical accounts—such as David playing the harp for King Saul—and contemporary music therapy frameworks, the paper considers how choice of instruments, rhythm, and setting contribute to therapeutic outcomes.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'Anchor University Journal • Vol. 1, No. 1 (2020)',
    citation:
      'Bakare, M. A., & Babalola, O. S. (2020). An Exploration of Music Therapy in the Bible. Anchor University Journal of Humanities, Management and Social Sciences, 1(1), 61.',
    externalLinks: [
      { title: 'Google Scholar Profile', url: SCHOLAR_LINKS.googleScholar },
      { title: 'ResearchGate Profile', url: SCHOLAR_LINKS.researchGate },
    ],
    relatedWorks: ['musicking-deeper-christian-life'],
    seoTitle: 'An Exploration of Music Therapy in the Bible | Bakare & Babalola',
    seoDescription:
      'Biblical and therapeutic music exploration published in Anchor University Journal (2020).',
    status: 'published',
  },
  {
    id: 'relevance-music-social-media-covid19',
    title: 'Relevance of Music on Social Media: COVID-19 Pandemic — Lagos State, Nigeria in Focus',
    category: 'Scholarly Works',
    role: 'Co-Author',
    year: '2020',
    collaborators: 'With Sunday Babalola (Lagos State University of Education)',
    venue: 'Research Paper • Indexed on ResearchGate (2020; uploaded September 2025)',
    coverImageUrl: EDITORIAL_MEDIA.lectureHall,
    description: `Co-authored by Sunday Babalola (Lagos State University of Education) and Micheal Bakare (University of Lagos), this study examines the intersection of music, social media, and public health communication during the COVID-19 pandemic in Lagos State, Nigeria.

With physical distancing restricting live gatherings, digital platforms served as vital spaces for public sensitization, myth dispelling, coping mechanisms, and cultural resilience across Nigeria's primary commercial and entertainment hub.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'Co-authored Study • Lagos State Focus',
    citation:
      'Babalola, S., & Bakare, M. (2020). Relevance of Music on Social Media Covid-19 Pandemic: Lagos State, Nigeria in Focus. ResearchGate.',
    externalLinks: [{ title: 'View on ResearchGate', url: SCHOLAR_LINKS.researchGate }],
    relatedWorks: ['creative-components-don-jazzy-jonmed'],
    seoTitle: 'Relevance of Music on Social Media During COVID-19 | Bakare',
    seoDescription:
      'Co-authored study on music, social media, and public health advocacy in Lagos State.',
    status: 'published',
  },
  {
    id: 'early-childhood-music-yoruba-culture',
    title: 'Early Childhood Music as Panacea for Preserving Yorùbá Musical Culture in Nigeria',
    category: 'Publications',
    role: 'Author',
    year: '2019',
    collaborators: 'Journal of Nigerian Music Education (JONMED)',
    venue: 'The Journal of Nigerian Music Education (JONMED), No. 11, pp. 1–14 (2019)',
    coverImageUrl: EDITORIAL_MEDIA.grandPiano,
    description: `Published in The Journal of Nigerian Music Education (JONMED, No. 11, pp. 1–14, 2019), this foundational article explores how early childhood music functions as a vital vehicle for cultural transmission and preservation.

The paper highlights how indigenous Nigerian and Yorùbá societies employ children's games, lullabies, folk stories, and rhymes to enculturate young learners—ensuring traditional musical practices, language fluency, and communal values endure across generations.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'JONMED No. 11 • pp. 1–14 (2019)',
    citation:
      'Bakare, M. A. (2019). Early Childhood Music as Panacea for Preserving Yorùbá Musical Culture in Nigeria. Journal of Nigerian Music Education (JONMED), 11, 1–14.',
    externalLinks: [
      { title: 'View on ResearchGate', url: SCHOLAR_LINKS.researchGate },
      { title: 'Google Scholar Profile', url: SCHOLAR_LINKS.googleScholar },
    ],
    relatedWorks: ['beyond-singing-choral-music-schools'],
    seoTitle: 'Early Childhood Music & Yorùbá Musical Culture | Bakare',
    seoDescription:
      'Preserving Yorùbá musical heritage through early childhood music education (JONMED No. 11, 2019).',
    status: 'published',
  },
  {
    id: 'ayo-keresi-joy-of-christmas',
    title: 'Ayo Keresi (The Joy of Christmas)',
    category: 'Compositions',
    role: 'Composer, Arranger & Choral Director',
    year: '2019',
    collaborators: 'Havilland Family Chorale • RAMBMUSCAFRICA',
    venue: 'Choral Release & Official Music Video (December 2019)',
    coverImageUrl: EDITORIAL_MEDIA.choralHall,
    description: `A contemporary gospel-classical Christmas carol composed, arranged, and conducted by Micheal Bakare, performed by the Lagos-based Havilland Family Chorale under the RAMBMUSCAFRICA banner (released December 2019).

The piece blends European classical choral structures with Nigerian indigenous and Aladura church musical idioms, celebrating the festive spirit of Christmas within a distinctly African art-music aesthetic.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'Choral Christmas Work • Havilland Chorale (2019)',
    instrumentation: 'SATB Mixed Choir with accompaniment',
    externalLinks: [
      { title: 'Google Scholar Profile', url: SCHOLAR_LINKS.googleScholar },
      { title: 'ResearchGate Profile', url: SCHOLAR_LINKS.researchGate },
    ],
    relatedWorks: ['oniruuru-iyin-various-praise', 'heritage-of-grace-amapiano-anthem'],
    seoTitle: 'Ayo Keresi (The Joy of Christmas) | Micheal Bakare',
    seoDescription:
      'Contemporary Nigerian gospel-classical Christmas carol featuring the Havilland Family Chorale.',
    status: 'published',
  },
  {
    id: 'oniruuru-iyin-various-praise',
    title: "Oniruu'ru Iyin (Various Praise)",
    category: 'Compositions',
    role: 'Composer, Arranger & Choral Director',
    year: '2019',
    collaborators: 'Havilland Family Chorale • RAMBMUSCAFRICA',
    venue: 'Choral Release & Official Music Video (October 2019)',
    coverImageUrl: EDITORIAL_MEDIA.manuscriptDesk,
    description: `Written, arranged, and conducted by Micheal Bakare and performed by the Havilland Family Chorale (released October 2019), Oniruu'ru Iyin (Various Praise) is a vibrant Yorùbá choral song of praise.

Scored for SATB ensemble with optional percussion, the piece unites joyful African church rhythmic idioms with energetic harmonic writing crafted for concert and liturgical choral ensembles.`,
    gallery: [],
    videoUrl: '',
    audioMetadata: 'SATB Choir & Optional Percussion (2019)',
    instrumentation: 'SATB Ensemble with optional Percussion',
    externalLinks: [
      { title: 'Google Scholar Profile', url: SCHOLAR_LINKS.googleScholar },
      { title: 'ResearchGate Profile', url: SCHOLAR_LINKS.researchGate },
    ],
    relatedWorks: ['ayo-keresi-joy-of-christmas', 'heritage-of-grace-amapiano-anthem'],
    seoTitle: "Oniruu'ru Iyin (Various Praise) | Micheal Bakare",
    seoDescription:
      'Vibrant SATB Yorùbá choral praise work by Micheal Bakare with Havilland Family Chorale.',
    status: 'published',
  },
];

export const REAL_WORKS_MAP: Record<string, DetailedWork> = REAL_WORKS_ARCHIVE.reduce(
  (acc, item) => {
    if (item.id) acc[item.id] = item;
    return acc;
  },
  {} as Record<string, DetailedWork>
);

export const REAL_SERVICES: Service[] = [
  {
    id: 'music-education-curriculum-consulting',
    title: 'Early Childhood & Music Education Consulting',
    category: 'Music Education',
    description:
      'Advisory services for primary, secondary, and tertiary institutions designing culturally grounded music curricula—including early childhood music education rooted in indigenous Nigerian musical traditions and choral pathway development.',
    coverImageUrl: EDITORIAL_MEDIA.lectureHall,
    deliverables: [
      'Early childhood & school music curriculum design and review',
      'Indigenous Yorùbá and African musical culture integration guides',
      'Secondary school choral program structuring and career-pathway advising',
      'Educator training workshops and pedagogical assessment frameworks',
    ],
    requirements: [
      'Institutional level and target student age groups',
      'Current music syllabus or departmental objectives',
      'Preferred workshop or advisory timeline',
    ],
    faqs: [
      {
        question: 'Which educational levels do you consult for?',
        answer:
          'Consultations support early childhood centers, primary and secondary schools, colleges of education, and university music departments across Nigeria and internationally.',
      },
      {
        question: 'Can workshops be delivered remotely or on campus?',
        answer:
          'Both in-person sessions (in Lagos and abroad) and virtual institutional workshops can be arranged depending on scheduling.',
      },
    ],
    seoTitle: 'Music Education Consulting | Dr. Micheal Adeleke Bakare',
    seoDescription:
      'Early childhood music education and curriculum consulting grounded in research at University of Lagos.',
    status: 'active',
  },
  {
    id: 'choral-composition-arranging-direction',
    title: 'Choral Composition, Arranging & Direction',
    category: 'Composition & Choral',
    description:
      'Original SATB choral works, sacred anthems, Yorùbá praise arrangements, and contemporary intercultural compositions bridging classical harmony with African church and popular idioms—informed by work with the Havilland Chorale and RAMBMUSCAFRICA.',
    coverImageUrl: EDITORIAL_MEDIA.choralHall,
    deliverables: [
      'Original SATB choral compositions and seasonal/thanksgiving anthems',
      'African classical and gospel-classical choral arrangements with percussion or piano',
      'Guest choral conducting, clinic rehearsals, and festival preparation',
      'Engraved vocal scores and accompaniment parts for choir ensembles',
    ],
    requirements: [
      'Ensemble voicing, size, and experience level (school, church, or concert choir)',
      'Performance occasion, language preference (English, Yorùbá, or bilingual), and date',
      'Instrumentation availability (a cappella, piano, organ, or percussion)',
    ],
    faqs: [
      {
        question: 'Do you compose specifically for Nigerian and international choirs?',
        answer:
          'Yes. Repertoire can be tailored for church choirs, secondary school ensembles, university chorales, and international choral festivals.',
      },
      {
        question: 'Are gospel music stewardship trainings available through RAMBMUSCAFRICA?',
        answer:
          'Yes. Choir training, worship music stewardship, and ensemble direction clinics can be scheduled as part of institutional or church engagements.',
      },
    ],
    seoTitle: 'Choral Composition & Direction | Dr. Micheal Adeleke Bakare',
    seoDescription:
      'Original SATB choral compositions, arrangements, and conducting by Dr. Micheal Adeleke Bakare.',
    status: 'active',
  },
  {
    id: 'musicology-research-editorial-advisory',
    title: 'Musicological Research, Peer Review & Guest Lectures',
    category: 'Academic & Research',
    description:
      'Scholarly collaboration, keynote lectures, seminar presentations, and advisory support across musicology, African art music analysis, popular music studies, church music ethnography, and gender studies in music.',
    coverImageUrl: EDITORIAL_MEDIA.manuscriptDesk,
    deliverables: [
      'University guest lectures, colloquia, and conference keynote presentations',
      'Collaborative research across musicology, popular music, and church music',
      'Analytical appraisal of Nigerian art music and contemporary production',
      'Academic writing mentorship and editorial review inquiries',
    ],
    requirements: [
      'Event/conference theme, institution, and target academic audience',
      'Proposed dates, presentation format (virtual or in-person), and duration',
    ],
    faqs: [
      {
        question: 'What core research topics do your lectures cover?',
        answer:
          'Lectures draw from Dr. Bakare’s published work: early childhood music education, choral performance pathways, Nigerian art music composition, church music & musicking, biblical music therapy, and popular music production analysis.',
      },
    ],
    seoTitle: 'Musicological Research & Lectures | Dr. Micheal Adeleke Bakare',
    seoDescription:
      'Academic guest lectures, research collaborations, and musicology advisory by Dr. Micheal Adeleke Bakare.',
    status: 'active',
  },
  {
    id: 'piano-performance-music-production',
    title: 'Afro-Classic Piano Performance & Production Advisory',
    category: 'Performance & Production',
    description:
      'Afro-classic piano accompaniment, recital appearances, gospel-classical recording production, and creative direction for choral and cultural projects.',
    coverImageUrl: EDITORIAL_MEDIA.grandPiano,
    deliverables: [
      'Concert, festival, and recital piano performances',
      'Choral recording production and artistic direction',
      'Studio supervision integrating classical and indigenous African rhythms',
    ],
    requirements: [
      'Event venue, piano/keyboard specifications, and schedule',
      'Recording scope, repertoire list, and distribution goals',
    ],
    faqs: [
      {
        question: 'Is Dr. Bakare available for international choral festivals and conferences?',
        answer:
          'Yes. Having participated in international choral festivals and network events in countries including Indonesia, South Africa, and Costa Rica, international engagements can be requested via the inquiry form.',
      },
    ],
    seoTitle: 'Piano Performance & Production | Dr. Micheal Adeleke Bakare',
    seoDescription:
      'Afro-classic piano performance and choral recording production by Dr. Micheal Adeleke Bakare.',
    status: 'active',
  },
];
