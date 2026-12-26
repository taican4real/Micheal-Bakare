import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StaggerContainer, StaggerItem, RuleDraw, EDITORIAL_EASE } from '../components/ScrollReveal';
import SEO from '../components/SEO';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Service } from '../types';
import ResponsiveImage from '../components/ResponsiveImage';
import { ChevronDown, ArrowRight, Check } from 'lucide-react';
import { REAL_SERVICES } from '../data/scholarProfile';

export default function Services() {
  const navigate = useNavigate();

  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedFaqs, setExpandedFaqs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'services'),
      (snapshot) => {
        const liveServices = snapshot.docs
          .map((doc) => {
            const d = doc.data();
            const statusStr = String(d.status || '').toLowerCase();
            return {
              id: doc.id,
              title: d.title || '',
              description: d.description || '',
              category: d.category || 'Consulting',
              coverImageUrl: d.coverImageUrl || '',
              deliverables: d.deliverables || [],
              requirements: d.requirements || [],
              faqs: d.faqs || [],
              seoTitle: d.seoTitle || '',
              seoDescription: d.seoDescription || '',
              status: (statusStr === 'inactive' ? 'inactive' : 'active') as 'active' | 'inactive',
            } as Service;
          })
          .filter((s) => s.status === 'active');

        setServices(liveServices.length > 0 ? liveServices : REAL_SERVICES);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching live services:', error);
        setServices(REAL_SERVICES);
        setIsLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const toggleFaq = (key: string) => {
    setExpandedFaqs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="w-full">
      <SEO
        title="Consulting, Choral & Lectures | Dr. Micheal Adeleke Bakare"
        description="Engage Dr. Micheal Adeleke Bakare for music education consulting, choral composition and direction, guest lectures, and research collaborations."
        url="/services"
      />

      {/* Editorial Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-10 pb-10 sm:pt-14 sm:pb-12 md:pt-20 md:pb-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
          className="max-w-4xl"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-4">
            Academic &amp; Musical Services
          </p>
          <h1 className="font-serif text-[2.2rem] sm:text-5xl md:text-7xl leading-[1.06] tracking-tight text-ink mb-6 sm:mb-7">
            Music education, choral direction &amp; scholarship.
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-ink-muted max-w-2xl leading-relaxed font-light">
            Collaborate with Dr. Micheal Adeleke Bakare across early childhood music curriculum
            consulting, SATB choral composition and conducting, guest lectures, and musicological
            research.
          </p>
        </motion.div>
        <RuleDraw className="mt-14" />
      </section>

      {/* Architectural Numbered Services Rows */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 mb-16 sm:mb-28">
        <div className="divide-y divide-border-subtle">
          {isLoading ? (
            <div className="py-24 text-center text-ink-muted font-light">
              Loading services catalogue...
            </div>
          ) : (
            services.map((service, index) => (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
                className="grid md:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 py-12 sm:py-16 md:py-24 items-start"
              >
                {/* Sticky Left Column */}
                <div className="md:col-span-5 md:sticky md:top-28">
                  <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-accent mb-4">
                    <span>0{index + 1}</span>
                    <span className="w-6 h-px bg-border-subtle" />
                    <span className="text-ink-muted">{service.category}</span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl text-ink mb-7 leading-tight">
                    {service.title}
                  </h2>
                  {service.coverImageUrl && (
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100 border border-border-subtle">
                      <ResponsiveImage
                        loading="lazy"
                        src={service.coverImageUrl}
                        alt={service.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                {/* Right Detail Column */}
                <div className="md:col-span-7 space-y-10 pt-1">
                  <div className="text-base sm:text-lg font-light leading-[1.78] text-ink-muted space-y-4">
                    {service.description
                      ? service.description.split('\n\n').map((paragraph, idx) => (
                          <p key={idx}>{paragraph}</p>
                        ))
                      : null}
                  </div>

                  {/* Deliverables */}
                  {service.deliverables && service.deliverables.length > 0 && (
                    <div className="pt-8 border-t border-border-subtle">
                      <h3 className="font-mono text-[11px] uppercase tracking-widest text-ink mb-5">
                        Core Deliverables
                      </h3>
                      <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-3.5">
                        {service.deliverables.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm text-ink-muted font-light leading-relaxed">
                            <Check size={15} className="text-accent mt-0.5 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Prerequisites */}
                  {service.requirements && service.requirements.length > 0 && (
                    <div className="pt-8 border-t border-border-subtle">
                      <h3 className="font-mono text-[11px] uppercase tracking-widest text-ink-muted mb-4">
                        Prerequisites &amp; Brief Input
                      </h3>
                      <ul className="space-y-2 text-sm text-ink-muted font-light">
                        {service.requirements.map((req, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <span className="font-mono text-[11px] text-accent mt-0.5">—</span>
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Expandable FAQs */}
                  {service.faqs && service.faqs.length > 0 && (
                    <div className="pt-8 border-t border-border-subtle">
                      <h3 className="font-mono text-[11px] uppercase tracking-widest text-ink-muted mb-4">
                        Frequently Asked
                      </h3>
                      <div className="divide-y divide-border-subtle border-y border-border-subtle">
                        {service.faqs.map((faq, fIdx) => {
                          const key = `${service.id}-${fIdx}`;
                          const isExpanded = Boolean(expandedFaqs[key]);
                          return (
                            <div key={fIdx}>
                              <button
                                type="button"
                                onClick={() => toggleFaq(key)}
                                aria-expanded={isExpanded}
                                className="w-full text-left py-4 flex items-center justify-between gap-4 hover:text-accent transition-colors"
                              >
                                <span className="font-serif text-base sm:text-lg text-ink">
                                  {faq.question}
                                </span>
                                <ChevronDown
                                  size={16}
                                  className={`text-ink-muted transition-transform duration-300 shrink-0 ${
                                    isExpanded ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>
                              <AnimatePresence initial={false}>
                                {isExpanded && (
                                  <motion.div
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                                    className="pb-5 text-sm text-ink-muted font-light leading-relaxed"
                                  >
                                    {faq.answer}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-5 pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        navigate('/contact', { state: { selectedService: service.title } })
                      }
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-sm font-medium bg-ink text-canvas px-7 py-3.5 rounded-full hover:bg-zinc-800 transition-colors group"
                    >
                      Request a Proposal
                      <ArrowRight
                        size={15}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </button>
                    <Link
                      to="/works"
                      className="text-xs uppercase tracking-widest font-medium text-ink border-b border-ink/30 hover:border-ink pb-1 transition-colors"
                    >
                      Related Repertoire
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))
          )}
        </div>
      </section>

      {/* Engagement Methodology Band */}
      <section className="bg-ink text-canvas py-16 sm:py-28 md:py-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
          <div className="max-w-3xl mb-20">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400 mb-3">
              Methodology &amp; Workflow
            </p>
            <h2 className="font-serif text-3xl md:text-5xl leading-tight">
              How Engagements &amp; Collaborations Work
            </h2>
          </div>

          <StaggerContainer className="grid md:grid-cols-3 border-t border-zinc-800 divide-y md:divide-y-0 md:divide-x divide-zinc-800">
            {[
              {
                num: 'I.',
                title: 'Inquiry & Scope',
                desc: 'Submit details about your institution, choir, conference, or research project along with preferred dates and objectives.',
              },
              {
                num: 'II.',
                title: 'Curriculum or Score Design',
                desc: 'Tailored lecture outlines, choral arrangements, early childhood frameworks, or research plans are developed for your context.',
              },
              {
                num: 'III.',
                title: 'Delivery & Performance',
                desc: 'Engagements conclude with live workshops, keynote presentations, rehearsal clinics, or engraved choral scores and reports.',
              },
            ].map((step, idx) => (
              <StaggerItem
                key={step.num}
                className={`py-10 ${idx === 0 ? 'md:pr-10' : idx === 2 ? 'md:pl-10' : 'md:px-10'}`}
              >
                <span className="font-serif italic text-4xl text-zinc-500 block mb-6">
                  {step.num}
                </span>
                <h3 className="font-serif text-2xl mb-3 text-canvas">{step.title}</h3>
                <p className="text-zinc-400 font-light leading-relaxed text-sm sm:text-base">
                  {step.desc}
                </p>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <div className="mt-16 pt-12 border-t border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <p className="text-zinc-400 text-sm sm:text-base font-light">
              Ready to discuss a lecture, workshop, or choral commission?
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 bg-canvas text-ink px-8 py-4 rounded-full font-medium text-sm hover:bg-zinc-200 transition-colors whitespace-nowrap"
            >
              Start Your Inquiry
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
