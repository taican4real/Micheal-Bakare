import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
  RuleDraw,
  EDITORIAL_EASE,
} from '../components/ScrollReveal';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import ResponsiveImage from '../components/ResponsiveImage';
import { db } from '../lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Award, Compass, Music, BookOpen, ArrowUpRight, ArrowRight } from 'lucide-react';
import { SCHOLAR_LINKS, SCHOLAR_PROFILE } from '../data/scholarProfile';

interface BiographyItem {
  id: string;
  title?: string;
  content?: string;
  status?: string;
  order?: number;
}

interface CareerItem {
  id: string;
  title: string;
  year?: string;
  description?: string;
  status?: string;
  category?: string;
}

interface AchievementItem {
  id: string;
  title: string;
  organization?: string;
  year?: string;
  status?: string;
}

const DEFAULT_TIMELINE = [
  {
    id: 'tl-2026-jomuscom',
    year: '2026',
    category: 'Composition & Journal Article',
    title: 'Heritage of Grace Published in JOMUSCOM (Vol. 2, No. 5)',
    description:
      'Published "Heritage of Grace: An Amapiano-Infused Nigerian Choral Anthem for Christmas Thanksgiving" (pp. 121–143, December 2026), written for SATB choir, piano, and percussion.',
  },
  {
    id: 'tl-2026-ysr',
    year: '2026',
    category: 'Ethnographic Study',
    title: 'Musicking the Structure of Deeper Christian Life Ministries',
    description:
      'Co-authored with Opeyemi Adeyinka Asaolu in Yoruba Studies Review, Vol. 11, No. 2, pp. 177–200 (September 2026; DOI: 10.32473/ysr.11.2.143220).',
  },
  {
    id: 'tl-2026-ssr',
    year: '2026',
    category: 'Semiotic Study',
    title: 'Historical Significance of Kogókogó Anthem',
    description:
      'Co-authored with Opeyemi Adeyinka Asaolu in Southern Semiotic Review, Issue 22 (DOI: 10.33234/SSR.22.12), examining church music and unity at the Cathedral Church of Holy Trinity, Mọfẹ.',
  },
  {
    id: 'tl-2026-ajrma',
    year: '2026',
    category: 'Music Education',
    title: 'From School Choir to Professional Stage (AJRMA)',
    description:
      'Published in Awka Journal of Research in Music and the Arts (AJRMA), Vol. 19, No. 1, pp. 21–29, examining career pathways emerging from secondary school choral participation in Lagos State.',
  },
  {
    id: 'tl-2024-malthouse',
    year: '2024',
    category: 'Book Chapter',
    title: "Appraisal of Ayo Oluranti's Ingenuity in Bigi Man",
    description:
      'Chapter 8 in Emerging Trends in Nigerian Art Music Composition and Performance, edited by Oghenemudiakevwe Igbi (Malthouse Press).',
  },
  {
    id: 'tl-2023-jonmed',
    year: '2023',
    category: 'Popular Music Analysis',
    title: 'Analysis of Creative Components in Selected Songs of Don Jazzy',
    description:
      'Published in The Journal of Nigerian Music Education (JONMED), No. 15 (May 2023, ISSN 1597-2443).',
  },
  {
    id: 'tl-2022-jonmed',
    year: '2022',
    category: 'Choral Pedagogy',
    title: 'Beyond Singing: Implications of Choral Music Performance in Nigerian Schools',
    description:
      'Published in The Journal of Nigerian Music Education (JONMED), No. 14, pp. 25–30.',
  },
  {
    id: 'tl-2020-anchor',
    year: '2020',
    category: 'Interdisciplinary Studies',
    title: 'Music Therapy in the Bible & Social Media Music During COVID-19',
    description:
      'Co-authored "An Exploration of Music Therapy in the Bible" (Anchor University Journal, Vol. 1, No. 1, p. 61) with O. S. Babalola, and "Relevance of Music on Social Media: COVID-19 Pandemic — Lagos State, Nigeria in Focus" with Sunday Babalola.',
  },
  {
    id: 'tl-2019-jonmed-choral',
    year: '2019',
    category: 'Cultural Preservation & Choral Releases',
    title: "Early Childhood Music Study, Oniruu'ru Iyin & Ayo Keresi",
    description:
      "Published \"Early Childhood Music as Panacea for Preserving Yorùbá Musical Culture in Nigeria\" (JONMED No. 11, pp. 1–14) and released choral works \"Oniruu'ru Iyin (Various Praise)\" (October 2019) and \"Ayo Keresi (The Joy of Christmas)\" (December 2019) with the Havilland Family Chorale.",
  },
];

export default function About() {
  const [biographyList, setBiographyList] = useState<BiographyItem[]>([]);
  const [careerList, setCareerList] = useState<CareerItem[]>([]);
  const [achievementsList, setAchievementsList] = useState<AchievementItem[]>([]);

  useEffect(() => {
    const unsubBio = onSnapshot(
      collection(db, 'biography'),
      (snapshot) => {
        const items = snapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() } as BiographyItem))
          .filter(
            (b) =>
              b.status !== 'Inactive' &&
              b.status !== 'Draft' &&
              b.status !== 'inactive' &&
              b.status !== 'draft'
          );
        setBiographyList(items);
      },
      (error) => {
        console.error('Error fetching biography:', error);
      }
    );

    const unsubCareer = onSnapshot(
      collection(db, 'career'),
      (snapshot) => {
        const items = snapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() } as CareerItem))
          .filter(
            (c) =>
              c.status !== 'Inactive' &&
              c.status !== 'Draft' &&
              c.status !== 'inactive' &&
              c.status !== 'draft'
          );
        items.sort((a, b) => (b.year || '0').localeCompare(a.year || '0'));
        setCareerList(items);
      },
      (error) => {
        console.error('Error fetching career milestones:', error);
      }
    );

    const unsubAchievements = onSnapshot(
      collection(db, 'achievements'),
      (snapshot) => {
        const items = snapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() } as AchievementItem))
          .filter(
            (a) =>
              a.status !== 'Inactive' &&
              a.status !== 'Draft' &&
              a.status !== 'inactive' &&
              a.status !== 'draft'
          );
        setAchievementsList(items);
      },
      (error) => {
        console.error('Error fetching achievements:', error);
      }
    );

    return () => {
      unsubBio();
      unsubCareer();
      unsubAchievements();
    };
  }, []);

  const timelineItems =
    careerList.length > 0
      ? careerList.map((c) => ({
          id: c.id,
          year: c.year || 'Current',
          category: c.category || 'Milestone',
          title: c.title,
          description: c.description || '',
        }))
      : achievementsList.length > 0
      ? achievementsList.map((a) => ({
          id: a.id,
          year: a.year || 'Recognition',
          category: a.organization || 'Award',
          title: a.title,
          description: `Conferred by ${a.organization || 'Academic Institution'}.`,
        }))
      : DEFAULT_TIMELINE;

  const corePillars = [
    {
      icon: BookOpen,
      title: 'Music Education',
      text: 'Advancing early childhood music education, indigenous Yorùbá cultural preservation, and secondary school choral career pathways in Nigeria.',
    },
    {
      icon: Compass,
      title: 'Musicology & Church Music',
      text: 'Examining semiotic unity, Pentecostal musicking, biblical music therapy, and African art music scholarship through qualitative and analytical inquiry.',
    },
    {
      icon: Music,
      title: 'Choral Composition',
      text: 'Creating contemporary Nigerian choral works that unite classical SATB structure with Aladura church traditions, Yorùbá praise, and popular idioms like Amapiano.',
    },
    {
      icon: Award,
      title: 'Global Associations',
      text: 'Active member of ISME, ANIM, SOMEN, and PASMAE, with international choral festival participation in Indonesia, South Africa, and Costa Rica.',
    },
  ];

  return (
    <div className="w-full">
      <SEO
        title="About Dr. Micheal Adeleke Bakare | University of Lagos"
        description="Biography, institutional affiliations, professional memberships, and verified publication chronology of Dr. Micheal Adeleke Bakare (Ph.D., UNILAG)."
        url="/about"
        type="profile"
      />

      {/* Editorial Monograph Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-10 pb-10 sm:pt-14 sm:pb-12 md:pt-20 md:pb-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
          className="max-w-4xl"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-4">
            Biography &amp; Academic Profile
          </p>
          <h1 className="font-serif text-[2.2rem] sm:text-5xl md:text-7xl leading-[1.06] tracking-tight text-ink mb-6 sm:mb-7">
            {SCHOLAR_PROFILE.displayName},{' '}
            <span className="italic font-normal">{SCHOLAR_PROFILE.degree}</span>
          </h1>
          <p className="text-lg md:text-xl text-ink-muted max-w-2xl leading-relaxed font-light mb-9">
            Nigerian music educator, musicologist, composer, Afro-classic pianist, producer, and
            choral director affiliated with the University of Lagos (UNILAG) and Meadow Hall College
            of Education in Lagos State.
          </p>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-xs uppercase tracking-widest font-medium text-ink">
            <a
              href={SCHOLAR_LINKS.googleScholar}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border-b border-border-subtle hover:border-ink pb-1 transition-colors"
            >
              Google Scholar <ArrowUpRight size={13} />
            </a>
            <a
              href={SCHOLAR_LINKS.researchGate}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border-b border-border-subtle hover:border-ink pb-1 transition-colors"
            >
              ResearchGate <ArrowUpRight size={13} />
            </a>
            <a
              href={SCHOLAR_LINKS.orcid}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono border-b border-border-subtle hover:border-ink pb-1 transition-colors"
            >
              ORCID {SCHOLAR_PROFILE.orcidId} <ArrowUpRight size={13} />
            </a>
          </div>
        </motion.div>
        <RuleDraw className="mt-14" />
      </section>

      {/* Sticky Portrait & Drop-Cap Biography */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pb-16 sm:pb-28">
        <div className="grid md:grid-cols-12 gap-10 md:gap-12 lg:gap-20 items-start">
          <ScrollReveal className="md:col-span-5">
            <figure className="md:sticky md:top-28">
              <div className="aspect-[3/4] bg-zinc-200 rounded-2xl overflow-hidden border border-border-subtle shadow-sm">
                <ResponsiveImage
                  src={SCHOLAR_PROFILE.portraitUrl}
                  alt="Dr. Micheal Adeleke Bakare Portrait"
                  className="w-full h-full object-cover object-top"
                  forceEager={true}
                />
              </div>
              <figcaption className="flex items-center justify-between pt-3 text-[11px] font-mono text-ink-muted">
                <span>Fig. 01 — Official Portrait</span>
                <span>UNILAG, Lagos</span>
              </figcaption>
            </figure>
          </ScrollReveal>

          <ScrollReveal delay={0.12} className="md:col-span-7 pt-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted mb-8 pb-4 border-b border-border-subtle">
              Academic &amp; Musical Biography
            </p>

            <div className="space-y-10 text-ink-muted font-light text-base sm:text-lg leading-[1.78]">
              {biographyList.length > 0 ? (
                biographyList.map((item, idx) => (
                  <div key={item.id || idx}>
                    {item.title && item.title.toLowerCase() !== 'biography' && (
                      <h2 className="font-serif text-2xl sm:text-3xl text-ink font-normal mb-4">
                        {item.title}
                      </h2>
                    )}
                    {item.content
                      ? item.content.split('\n').map((para, pIdx) =>
                          para.trim() ? (
                            <p
                              key={pIdx}
                              className={`mb-5 ${idx === 0 && pIdx === 0 ? 'editorial-dropcap' : ''}`}
                            >
                              {para}
                            </p>
                          ) : null
                        )
                      : null}
                  </div>
                ))
              ) : (
                <>
                  <div>
                    <h2 className="font-serif text-2xl sm:text-3xl text-ink font-normal mb-5">
                      Academic Appointments &amp; Research Scope
                    </h2>
                    <p className="mb-5 editorial-dropcap">
                      Dr. Micheal Adeleke Bakare (also published as Micheal A. Bakare / Michael A.
                      Bakare; ORCID{' '}
                      <span className="font-mono text-sm text-ink">{SCHOLAR_PROFILE.orcidId}</span>)
                      serves as a music educator, musicologist, and researcher in the Department of
                      Music and Sound Production (formerly Music Unit) at the University of Lagos
                      (UNILAG), Nigeria, and has lectured at Meadow Hall College of Education in
                      Lagos State.
                    </p>
                    <p>
                      His primary fields of study on Google Scholar encompass Music Education,
                      Musicology, Composition, Gender Studies, and Popular Music. He also works as a
                      consultant on Music for Early Childhood in Nigeria.
                    </p>
                  </div>

                  <div className="pt-8 border-t border-border-subtle">
                    <h2 className="font-serif text-2xl sm:text-3xl text-ink font-normal mb-5">
                      Choral Leadership &amp; RAMBMUSCAFRICA
                    </h2>
                    <p className="mb-5">
                      Beyond scholarly publishing, Dr. Bakare is an Afro-classic pianist, composer,
                      producer, and choral director. He is the founder of{' '}
                      <strong className="text-ink font-medium">RAMBMUSCAFRICA</strong>, an African
                      global brand dedicated to gospel music stewardship, training, and resources.
                    </p>
                    <p>
                      He directs the Lagos-based inter-denominational ensemble{' '}
                      <strong className="text-ink font-medium">Havilland Chorale</strong> (also
                      known as the Havilland Family Chorale), releasing original gospel-classical
                      and Yorùbá choral works including{' '}
                      <em className="font-serif text-ink">Oniruu&apos;ru Iyin (Various Praise)</em>{' '}
                      and{' '}
                      <em className="font-serif text-ink">Ayo Keresi (The Joy of Christmas)</em>.
                    </p>
                  </div>

                  <div className="pt-8 border-t border-border-subtle">
                    <h2 className="font-serif text-2xl sm:text-3xl text-ink font-normal mb-5">
                      Professional Memberships &amp; International Reach
                    </h2>
                    <div className="divide-y divide-border-subtle border-y border-border-subtle my-6">
                      {SCHOLAR_PROFILE.memberships.map((m) => (
                        <div
                          key={m.code}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
                        >
                          <span className="font-mono font-medium text-ink">{m.code}</span>
                          <span className="text-ink-muted">{m.name}</span>
                        </div>
                      ))}
                    </div>
                    <p>
                      He has participated in international choral festivals and network events in
                      Indonesia, South Africa, and Costa Rica.
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 pt-8 border-t border-border-subtle">
              <Link
                to="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-ink text-canvas px-8 py-4 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors group"
              >
                Inquire for Collaboration
                <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/works"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-ink border border-border-subtle hover:border-ink px-8 py-4 rounded-full text-sm font-medium transition-colors"
              >
                Explore Works Archive
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Areas of Practice — Clean Hairline Ledger */}
      <section className="bg-surface py-16 sm:py-24 border-y border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
          <div className="max-w-3xl mb-14">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-3">
              Areas of Practice
            </p>
            <h2 className="font-serif text-3xl md:text-5xl text-ink leading-tight">
              Research, Pedagogy &amp; Choral Direction
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-t border-border-subtle divide-y sm:divide-y-0 sm:divide-x divide-border-subtle">
            {corePillars.map((pillar, idx) => {
              const IconComp = pillar.icon;
              return (
                <div
                  key={idx}
                  className={`py-9 ${idx === 0 ? 'sm:pr-7' : 'sm:px-7'} ${
                    idx === 3 ? 'lg:pr-0' : ''
                  } flex flex-col`}
                >
                  <div className="flex items-center justify-between mb-6 text-ink">
                    <IconComp size={20} strokeWidth={1.6} />
                    <span className="font-mono text-xs text-ink-muted">0{idx + 1}</span>
                  </div>
                  <h3 className="font-serif text-xl text-ink mb-3">{pillar.title}</h3>
                  <p className="text-sm text-ink-muted font-light leading-relaxed">{pillar.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Verified Chronology Timeline (2019–2026) */}
      <section className="bg-ink text-canvas py-16 sm:py-28 md:py-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
          <div className="max-w-3xl mb-12 sm:mb-16">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400 mb-3">
              Selected Chronology · 2019–2026
            </p>
            <h2 className="font-serif text-3xl md:text-5xl leading-tight">
              Publications &amp; Choral Releases
            </h2>
          </div>

          <StaggerContainer className="border-t border-zinc-800" stagger={0.05}>
            {timelineItems.map((item) => (
              <StaggerItem
                key={item.id}
                className="grid md:grid-cols-12 gap-3 sm:gap-4 md:gap-8 py-7 sm:py-9 border-b border-zinc-800/90 group hover:bg-white/[0.02] transition-colors px-0 sm:px-2 sm:-mx-2 rounded-lg"
              >
                <div className="md:col-span-3">
                  <p className="font-serif text-3xl text-canvas tabular-nums">{item.year}</p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 mt-1.5">
                    {item.category}
                  </p>
                </div>
                <div className="md:col-span-9">
                  <h3 className="font-serif text-xl sm:text-2xl mb-2.5 text-canvas leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-zinc-400 font-light leading-relaxed max-w-3xl text-sm sm:text-base">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>
    </div>
  );
}
