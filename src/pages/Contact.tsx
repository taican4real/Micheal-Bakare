import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db, storage } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, getDocs, query, where } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { BUDGET_RANGES, Service } from '../types';
import {
  UploadCloud,
  CheckCircle,
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import SEO from '../components/SEO';
import { RuleDraw, EDITORIAL_EASE } from '../components/ScrollReveal';
import { SCHOLAR_LINKS, SCHOLAR_PROFILE, REAL_SERVICES } from '../data/scholarProfile';

const CONTACT_FAQS = [
  {
    q: 'What types of academic and musical inquiries are welcomed?',
    a: 'You may inquire about music education and early childhood curriculum consulting, choral commissions or SATB arrangements, guest lectures, conference keynotes, research collaborations, or choral workshops.',
  },
  {
    q: 'Is Dr. Bakare available for international choral festivals and academic visits?',
    a: 'Yes. Dr. Bakare has participated in international choral festivals and academic network events in Indonesia, South Africa, and Costa Rica, and welcomes both virtual and in-person invitations.',
  },
  {
    q: 'Where can I access his published journal articles and research papers?',
    a: 'Verified publications—including works in JONMED, AJRMA, Yoruba Studies Review, Southern Semiotic Review, JOMUSCOM, and Anchor University Journal—are linked directly on the Works Archive and via Google Scholar, ResearchGate, and ORCID.',
  },
];

export default function Contact() {
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeServices, setActiveServices] = useState<Service[]>(REAL_SERVICES);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    organisation: '',
    service: location.state?.selectedService || '',
    projectDescription: '',
    preferredDate: '',
    budgetRange: '',
    location: '',
    additionalRequirements: '',
  });

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const q = query(collection(db, 'services'), where('status', '==', 'active'));
        const snap = await getDocs(q);
        const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Service));
        if (data.length > 0) {
          setActiveServices(data);
        }
      } catch (error) {
        console.error('Failed to load services for dropdown', error);
      }
    };
    fetchServices();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const acceptFile = (selectedFile: File) => {
    if (selectedFile.size > 10 * 1024 * 1024) {
      setSubmitError('File size exceeds 10MB limit.');
      return;
    }
    setFile(selectedFile);
    setSubmitError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      acceptFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      acceptFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    setUploadProgress(0);

    try {
      let fileUploadUrl = '';

      if (file) {
        const fileRef = ref(storage, `quotes/${Date.now()}_${file.name}`);
        const uploadTask = uploadBytesResumable(fileRef, file);

        fileUploadUrl = await new Promise((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploadProgress(Math.round(progress));
            },
            (error) => reject(error),
            async () => {
              const url = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(url);
            }
          );
        });
      }

      await addDoc(collection(db, 'quotes'), {
        ...formData,
        fileUploadUrl,
        status: 'NEW',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSubmitSuccess(true);
    } catch (err: any) {
      console.error(err);
      setSubmitError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3.5 bg-canvas border border-border-subtle rounded-xl focus:border-ink focus:ring-1 focus:ring-ink outline-none text-sm text-ink placeholder:text-zinc-400 transition-colors';

  return (
    <div className="w-full pb-28">
      <SEO
        title="Contact & Inquiries | Dr. Micheal Adeleke Bakare"
        description="Submit inquiries for music education consulting, choral composition, guest lectures, and research collaborations with Dr. Micheal Adeleke Bakare (University of Lagos)."
        url="/contact"
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-10 pb-12 sm:pt-14 sm:pb-16 md:pt-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-20 items-start">
          {/* Left Sticky Directory */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8 sm:space-y-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-4">
                Academic &amp; Musical Inquiries
              </p>
              <h1 className="font-serif text-[2.2rem] sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-ink mb-5 sm:mb-6">
                Request a Proposal or Invitation.
              </h1>
              <p className="text-base sm:text-lg text-ink-muted font-light leading-relaxed">
                Share details regarding choral commissions, guest lectures, curriculum consulting,
                or scholarly collaborations with {SCHOLAR_PROFILE.displayName}.
              </p>
            </motion.div>

            <div className="border-t border-border-subtle divide-y divide-border-subtle text-sm">
              <div className="py-6 space-y-2.5">
                <h2 className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                  Institutional Affiliations
                </h2>
                <p className="text-ink-muted font-light leading-relaxed">
                  <strong className="text-ink font-medium">Primary:</strong>{' '}
                  {SCHOLAR_PROFILE.primaryAffiliation}, {SCHOLAR_PROFILE.location}
                </p>
                <p className="text-ink-muted font-light leading-relaxed">
                  <strong className="text-ink font-medium">Associated:</strong>{' '}
                  {SCHOLAR_PROFILE.secondaryAffiliation}
                </p>
                <p className="text-ink-muted font-light leading-relaxed">
                  <strong className="text-ink font-medium">Directorship:</strong> Founder,
                  RAMBMUSCAFRICA · Havilland Chorale
                </p>
              </div>

              <div className="py-6 space-y-2.5">
                <h2 className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                  Verified Academic Profiles
                </h2>
                <div className="flex flex-col gap-2">
                  {[
                    { label: 'Google Scholar (nTSKdToAAAAJ)', url: SCHOLAR_LINKS.googleScholar },
                    { label: 'ResearchGate (Micheal-Bakare-3)', url: SCHOLAR_LINKS.researchGate },
                    { label: `ORCID (${SCHOLAR_PROFILE.orcidId})`, url: SCHOLAR_LINKS.orcid },
                  ].map((item) => (
                    <a
                      key={item.url}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between text-ink hover:text-accent transition-colors font-serif text-base py-1"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight size={14} className="text-ink-muted" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="py-6 flex items-start gap-3 text-xs text-ink-muted font-light">
                <ShieldCheck size={17} className="text-ink shrink-0 mt-0.5" />
                <span>
                  All submitted inquiries and supporting briefs are stored securely for direct
                  review by Dr. Bakare.
                </span>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {submitSuccess ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                  className="bg-surface p-6 sm:p-14 rounded-2xl sm:rounded-3xl border border-border-subtle text-center"
                >
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle size={30} />
                  </div>
                  <h2 className="font-serif text-3xl text-ink mb-4">Inquiry Received</h2>
                  <p className="text-ink-muted font-light leading-relaxed mb-9 max-w-md mx-auto">
                    Thank you for reaching out. Your proposal brief has been recorded for direct
                    review by Dr. Micheal Adeleke Bakare.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitSuccess(false);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        organisation: '',
                        service: '',
                        projectDescription: '',
                        preferredDate: '',
                        budgetRange: '',
                        location: '',
                        additionalRequirements: '',
                      });
                      setFile(null);
                    }}
                    className="inline-flex items-center justify-center gap-2 text-xs uppercase tracking-widest font-medium bg-ink text-canvas px-8 py-4 rounded-full hover:bg-zinc-800 transition-colors"
                  >
                    Submit Another Inquiry
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.1, ease: EDITORIAL_EASE }}
                  onSubmit={handleSubmit}
                  className="bg-surface border border-border-subtle p-5 sm:p-11 rounded-2xl sm:rounded-3xl space-y-6 sm:space-y-8"
                >
                  {submitError && (
                    <div className="p-4 bg-red-50 text-red-700 rounded-xl flex gap-3 text-sm border border-red-200">
                      <AlertCircle size={18} className="shrink-0 mt-0.5" />
                      <p>{submitError}</p>
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                        Full Name *
                      </label>
                      <input
                        required
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="Adaeze Okafor"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="name@institution.edu"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="+234 800 000 0000"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                        Institution / Choir / Org
                      </label>
                      <input
                        name="organisation"
                        value={formData.organisation}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="University, School, or Ensemble"
                      />
                    </div>
                  </div>

                  <hr className="border-border-subtle" />

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                        Requested Service *
                      </label>
                      <select
                        required
                        name="service"
                        value={formData.service}
                        onChange={handleInputChange}
                        className={`${inputClass} cursor-pointer`}
                      >
                        <option value="" disabled>
                          Select a service category
                        </option>
                        {activeServices.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                        <option value="Other">Other Custom Commission</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                        Estimated Budget Range
                      </label>
                      <select
                        name="budgetRange"
                        value={formData.budgetRange}
                        onChange={handleInputChange}
                        className={`${inputClass} cursor-pointer`}
                      >
                        <option value="" disabled>
                          Select approximate range
                        </option>
                        {BUDGET_RANGES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                        Target Timeline
                      </label>
                      <input
                        name="preferredDate"
                        value={formData.preferredDate}
                        onChange={handleInputChange}
                        placeholder="e.g. Q4 2026 or Spring 2027"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                        Location / Format
                      </label>
                      <input
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="Lagos / Virtual / International"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                      Project Overview &amp; Objectives *
                    </label>
                    <textarea
                      required
                      name="projectDescription"
                      rows={5}
                      value={formData.projectDescription}
                      onChange={handleInputChange}
                      className={`${inputClass} resize-none`}
                      placeholder="Describe the occasion, repertoire or research scope, instrumentation, and key deadlines..."
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                      Supporting Brief (Optional)
                    </label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                      accept=".pdf,.doc,.docx,.zip,.txt"
                    />
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      className={`w-full px-4 py-7 border border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors ${
                        isDragging
                          ? 'border-ink bg-zinc-100'
                          : 'border-border-subtle hover:border-ink bg-canvas/70'
                      }`}
                    >
                      <UploadCloud size={22} className="text-ink-muted mb-2" />
                      <p className="text-sm font-medium text-ink mb-1">
                        {file ? file.name : 'Drop a brief here or click to upload'}
                      </p>
                      <p className="text-xs text-ink-muted">PDF, DOC, ZIP (Max 10MB)</p>
                    </div>
                    {isSubmitting && uploadProgress > 0 && uploadProgress < 100 && (
                      <div className="w-full bg-zinc-200 h-1 rounded-full mt-3 overflow-hidden">
                        <div
                          className="bg-ink h-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted mb-2">
                      Additional Notes
                    </label>
                    <textarea
                      name="additionalRequirements"
                      rows={3}
                      value={formData.additionalRequirements}
                      onChange={handleInputChange}
                      className={`${inputClass} resize-none`}
                      placeholder="Vocal voicing, rehearsal dates, publication guidelines, or confidentiality notes..."
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-between bg-ink text-canvas px-8 py-4 rounded-full font-medium text-sm hover:bg-zinc-800 transition-colors disabled:opacity-60 group"
                    >
                      <span>
                        {isSubmitting ? 'Submitting Brief...' : 'Transmit Proposal Brief'}
                      </span>
                      {isSubmitting ? (
                        <Loader2 className="animate-spin" size={18} />
                      ) : (
                        <ArrowRight
                          className="group-hover:translate-x-1 transition-transform"
                          size={18}
                        />
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Interactive FAQ Accordion */}
        <div className="mt-16 sm:mt-28 pt-8 sm:pt-12 max-w-4xl">
          <RuleDraw className="mb-12" />
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-3">
            Commissioning Guidelines
          </p>
          <h2 className="font-serif text-3xl md:text-4xl text-ink mb-10">
            Frequently Asked Questions
          </h2>

          <div className="divide-y divide-border-subtle border-y border-border-subtle">
            {CONTACT_FAQS.map((faq, idx) => {
              const isExpanded = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isExpanded ? null : idx)}
                    aria-expanded={isExpanded}
                    className="w-full text-left py-5 flex items-center justify-between gap-4 hover:text-accent transition-colors"
                  >
                    <span className="font-serif text-lg sm:text-xl text-ink">{faq.q}</span>
                    <ChevronDown
                      size={18}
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
                        className="pb-6 text-sm sm:text-base text-ink-muted font-light leading-relaxed max-w-2xl"
                      >
                        {faq.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
