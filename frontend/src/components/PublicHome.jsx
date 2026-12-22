import React, { useState, useEffect, useCallback } from 'react';
import {
  Menu,
  X,
  Phone,
  MapPin,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  BookOpen,
  ShieldCheck,
  Users,
  GraduationCap,
  FlaskConical,
  Library,
  Bus,
  Trophy,
  CheckCircle2,
  MessageCircle,
  Lock,
  User,
  ArrowRight,
  
  ArrowUp,Sparkles,
  Image as ImageIcon,
  Calendar,
  Building2,
} from 'lucide-react';

const SCHOOL_INFO = {
  name: 'Sai Excellent School',
  tagline: 'Learn • Practice • Excel',
  locationShort: 'Julurupadu, Bhadradri Kothagudem',
  locationFull: 'Main Road, Julurupadu Mandal, Bhadradri Kothagudem, Telangana — 507166',
  utilityBanner: 'Telangana Recognized K–12 & +2 Campus • Julurupadu, Bhadradri Kothagudem',
  admissionBadge: 'Admissions Open 2026–27 • Nursery to Class 12 (+2)',
  phoneDisplay: '+91 94417 00094',
  phoneHref: 'tel:+919441700094',
  whatsappHref:
    'https://wa.me/919441700094?text=Hello%20Sai%20Excellent%20School%2C%20I%20would%20like%20to%20enquire%20about%20admissions%20for%202026%E2%80%9327.',
  mapsUrl: 'https://maps.app.goo.gl/bkoDvdyKtiSewJ429',
  chairman: {
    name: 'Areboina Krishna Prasad',
    role: 'Chairman',
    photo: '/chairman.jpg',
    message:
      'At Sai Excellent School, Julurupadu, our commitment is to provide a disciplined, caring, and academically strong environment where every student is encouraged to learn with curiosity, practice with consistency, and excel with character.',
  },
};

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'academics', label: 'Academics' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'admissions', label: 'Admissions' },
  { id: 'contact', label: 'Contact' },
];

const WHY_CHOOSE_US = [
  {
    icon: BookOpen,
    title: 'Quality Education',
    description:
      'Structured academic instruction from Nursery through Class 12 (+2) aligned with Telangana state standards.',
  },
  {
    icon: Users,
    title: 'Student-Focused Learning',
    description:
      'Individual mentorship and attentive classroom guidance that help each learner build confidence and conceptual clarity.',
  },
  {
    icon: GraduationCap,
    title: 'Academic Development',
    description:
      'Regular practice assessments, foundational literacy and numeracy, and focused board preparation for SSC and Intermediate streams.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe Learning Environment',
    description:
      'A disciplined, respectful campus culture with attentive supervision designed to help students feel secure and supported.',
  },
];

const ACADEMIC_WINGS = [
  {
    id: 'pre-primary',
    label: 'Pre-Primary',
    range: 'Nursery – UKG',
    defaultApplyGrade: 'Nursery',
    subtitle: 'Foundational Years & Joyful Discovery',
    description:
      'Activity-based classrooms introducing young learners to early language, numeracy, motor skills, and positive social habits.',
    highlights: [
      'Activity-based early learning and guided play',
      'Phonics, reading readiness, and number concepts',
      'Creative expression through art, music, and storytelling',
      'Caring classroom supervision and parent communication',
    ],
    streams: null,
  },
  {
    id: 'primary-middle',
    label: 'Primary & Middle',
    range: 'Grades 1 – 8',
    defaultApplyGrade: 'Class 1 to 5 (Primary)',
    subtitle: 'Building Strong Core Fundamentals',
    description:
      'Students strengthen core concepts across languages, mathematics, science, and social studies while developing independent study skills.',
    highlights: [
      'Conceptual clarity across core academic subjects',
      'Structured reading, writing, and problem-solving practice',
      'Hands-on learning through projects and classroom activities',
      'Regular feedback to support steady progress',
    ],
    streams: null,
  },
  {
    id: 'high-school',
    label: 'High School',
    range: 'Grades 9 – 10 (SSC)',
    defaultApplyGrade: 'Class 10 (SSC)',
    subtitle: 'Focused Board Preparation & Discipline',
    description:
      'Prepares students for the SSC board examinations with structured revision schedules, conceptual reinforcement, and attentive mentoring.',
    highlights: [
      'Comprehensive coverage of Telangana SSC syllabus',
      'Systematic practice tests and doubt-clearing sessions',
      'Time management and exam-writing guidance',
      'Balanced focus on academic consistency and wellbeing',
    ],
    streams: null,
  },
  {
    id: 'junior-college',
    label: 'Junior College',
    range: '+1 & +2 Intermediate',
    defaultApplyGrade: 'Class 11 (+2) — MPC (Maths, Physics, Chemistry)',
    subtitle: 'Specialized Streams for Higher Education',
    description:
      'Senior Secondary (+2) wing offering four established streams designed to build strong subject foundations for higher studies.',
    highlights: [
      'Dedicated academic track aligned with Intermediate curriculum',
      'Concept-driven classroom sessions and guided practice',
      'Supportive mentoring for board exam readiness',
      'Clear progression from school fundamentals to higher studies',
    ],
    streams: [
      { code: 'MPC', title: 'Mathematics, Physics & Chemistry' },
      { code: 'BiPC', title: 'Biology, Physics & Chemistry' },
      { code: 'MEC', title: 'Mathematics, Economics & Commerce' },
      { code: 'CEC', title: 'Civics, Economics & Commerce' },
    ],
  },
];

const FACILITIES = [
  {
    icon: Building2,
    title: 'Classrooms',
    description:
      'Well-organized, ventilated learning spaces designed for attentive instruction and collaborative student participation.',
  },
  {
    icon: FlaskConical,
    title: 'Science & Computer Labs',
    description:
      'Dedicated laboratory spaces supporting practical demonstrations, foundational experiments, and guided digital literacy.',
  },
  {
    icon: Library,
    title: 'Library',
    description:
      'A calm reading environment offering curriculum reference materials and age-appropriate books.',
  },
  {
    icon: Trophy,
    title: 'Playground & Sports',
    description:
      'Open outdoor space for physical education, team games, and daily movement.',
  },
  {
    icon: Bus,
    title: 'Safe Transportation',
    description:
      'School transport support connecting students across Julurupadu and nearby routes.',
  },
];

const GALLERY_ITEMS = [
  {
    id: 'campus-front',
    title: 'Main Campus Building',
    category: 'Campus',
    src: '/campus-hero.jpg',
    caption: 'Sai Excellent School main campus building, Julurupadu.',
  },
  {
    id: 'leadership',
    title: 'Chairman Profile',
    category: 'Campus',
    src: '/chairman.jpg',
    caption: 'Areboina Krishna Prasad, Chairman, Sai Excellent School.',
  },
];

function SchoolEmblem({ className = 'w-11 h-11' }) {
  const [imgErr, setImgErr] = useState(false);
  if (imgErr) {
    return (
      <div
        className={`${className} rounded-full bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#0f172a] border-2 border-[#d4af37] flex items-center justify-center shadow-sm shrink-0`}
        aria-hidden="true"
      >
        <GraduationCap className="w-5 h-5 text-[#eab308]" />
      </div>
    );
  }
  return (
    <img
      src="/school-logo.png"
      alt="Sai Excellent School Logo"
      onError={() => setImgErr(true)}
      className={`${className} object-contain shrink-0`}
    />
  );
}

function SafeImage({ src, alt, className = '', fallbackLabel = 'Sai Excellent School', icon: FallbackIcon = Building2 }) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#0f172a] text-white p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <FallbackIcon className="w-10 h-10 text-[#eab308]/90 mb-2" />
        <span className="text-sm font-semibold tracking-wide text-slate-100">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setHasError(true)}
    />
  );
}

export default function PublicHome({
  onLoginClick,
  inquiryForm,
  setInquiryForm,
  handleInquirySubmit,
  inquirySuccess,
  publicNotices = [],
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [activeWingId, setActiveWingId] = useState('pre-primary');
  const [galleryCategory, setGalleryCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [heroImgError, setHeroImgError] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      for (let i = NAV_LINKS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_LINKS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(NAV_LINKS[i].id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = useCallback((id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const filteredGallery =
    galleryCategory === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === galleryCategory);

  const activeWing = ACADEMIC_WINGS.find((w) => w.id === activeWingId) || ACADEMIC_WINGS[0];

  const handleApplyForWing = (grade) => {
    if (setInquiryForm) {
      setInquiryForm((prev) => ({ ...prev, applying_grade: grade }));
    }
    scrollToSection('admissions');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#334155] font-sans antialiased overflow-x-hidden selection:bg-[#1e3a8a] selection:text-white">
      {/* Utility Bar */}
      <div className="bg-[#0f172a] text-slate-200 text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row items-center justify-between gap-1.5">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <MapPin className="w-3.5 h-3.5 text-[#eab308] shrink-0" aria-hidden="true" />
            <span className="font-medium tracking-wide">{SCHOOL_INFO.utilityBanner}</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={SCHOOL_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#eab308] hover:underline font-semibold"
            >
              Campus Map
            </a>
            <a
              href={SCHOOL_INFO.phoneHref}
              className="inline-flex items-center gap-1.5 text-slate-100 hover:text-[#eab308] transition-colors font-semibold"
            >
              <Phone className="w-3.5 h-3.5 text-[#eab308]" aria-hidden="true" />
              <span>Office: {SCHOOL_INFO.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm overflow-x-clip overflow-hidden overflow-x-clip max-w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px] gap-2 min-w-0 overflow-hidden">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              className="flex items-center gap-3 shrink-0"
            >
              <SchoolEmblem className="w-10 h-10 sm:w-11 sm:h-11" />
              <div className="leading-tight">
                <span className="block text-base sm:text-lg font-bold text-[#0f172a] tracking-tight whitespace-nowrap">
                  {SCHOOL_INFO.name}
                </span>
                <span className="block text-[11px] font-medium text-slate-500 tracking-wide whitespace-nowrap">
                  {SCHOOL_INFO.tagline}
                </span>
              </div>
            </a>

            <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1 xl:gap-2 shrink-0">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.id);
                    }}
                    className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-[#1e3a8a] bg-blue-50 font-semibold'
                        : 'text-slate-700 hover:text-[#1e3a8a] hover:bg-slate-50'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            <div className="hidden lg:flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => scrollToSection('admissions')}
                className="px-4 py-2 rounded-lg bg-[#eab308] hover:bg-[#d4af37] text-[#0f172a] text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                Enquire Now
              </button>
              <button
                type="button"
                onClick={onLoginClick}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#0f172a] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ERP Login</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 lg:hidden shrink-0">
              <button
                id="erp-login-mobile-header-btn"
                type="button"
                onClick={onLoginClick}
                className="inline-flex items-center rounded-lg bg-[#0f172a] hover:bg-[#1e3a8a] text-white text-xs font-bold px-3 py-1.5 shadow-sm transition-colors whitespace-nowrap"
              >
                ERP Login
              </button>
              <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center p-2.5 rounded-lg text-[#0f172a] hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 shadow-lg">
            <nav aria-label="Mobile Navigation" className="flex flex-col px-4 py-4 space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.id);
                  }}
                  className="flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </a>
              ))}
              <div className="pt-3 mt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('admissions')}
                  className="w-full px-4 py-3 rounded-xl bg-[#eab308] text-[#0f172a] text-sm font-bold"
                >
                  Enquire Now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLoginClick();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1e3a8a] text-white text-sm font-semibold"
                >
                  <Lock className="w-4 h-4" />
                  <span>ERP Login</span>
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section
          id="home"
          className="relative min-h-[500px] md:min-h-[560px] flex items-center bg-[#0f172a] overflow-hidden border-b-4 border-[#d4af37]"
        >
          {!heroImgError && (
            <img
              src="/campus-hero.jpg"
              alt="Sai Excellent School Campus Building, Julurupadu"
              className="absolute inset-0 w-full h-full object-cover object-[center_65%]"
              onError={() => setHeroImgError(true)}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0f172a]/90 via-[#0f172a]/65 to-[#0f172a]/35" />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 w-full">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#eab308]/95 text-[#0f172a] text-xs sm:text-sm font-bold shadow-sm mb-6">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>{SCHOOL_INFO.admissionBadge}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-[1.15] mb-5">
                Quality Education & Caring Mentorship From Nursery to +2
              </h1>
              <p className="text-base sm:text-lg text-slate-200 leading-relaxed mb-8 max-w-xl">
                {SCHOOL_INFO.name}, {SCHOOL_INFO.locationShort} offers strong academic foundations from Pre-Primary and High School (SSC) through Senior Secondary +2 (MPC, BiPC, MEC, CEC).
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('admissions')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#eab308] hover:bg-[#d4af37] text-[#0f172a] font-bold text-sm sm:text-base shadow-lg transition-all"
                >
                  <span>Admissions Enquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white font-semibold text-sm sm:text-base transition-all"
                >
                  <Phone className="w-4 h-4" />
                  <span>Contact Us</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* About & Chairman */}
        <section id="about" className="py-12 md:py-16 bg-white scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-10">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a] mb-2">
                About Our School
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] mb-3">
                Guiding Young Minds With Clarity & Care
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Located in Julurupadu, Bhadradri Kothagudem, {SCHOOL_INFO.name} is a Telangana recognized K–12 and +2 campus dedicated to consistent academic mentorship and a supportive learning environment.
              </p>
              {aboutExpanded && (
                <p className="mt-3 text-slate-600 text-base leading-relaxed border-l-2 border-[#d4af37] pl-4">
                  From early childhood discovery in Nursery through focused board preparation in SSC and Senior Secondary Intermediate streams (MPC, BiPC, MEC, and CEC), we emphasize regular practice, conceptual understanding, and clear communication with parents.
                </p>
              )}
              <button
                type="button"
                onClick={() => setAboutExpanded((prev) => !prev)}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1e3a8a]"
              >
                <span>{aboutExpanded ? 'Show Less' : 'Read More'}</span>
                {aboutExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              <div className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6">
                <div className="w-10 h-10 rounded-xl bg-[#1e3a8a] text-white flex items-center justify-center mb-3">
                  <Sparkles className="w-5 h-5 text-[#eab308]" />
                </div>
                <h3 className="text-lg font-bold text-[#0f172a] mb-1.5">Our Vision</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  To nurture confident, responsible, and knowledgeable learners equipped with strong academic foundations and character.
                </p>
              </div>
              <div className="bg-[#f8fafc] rounded-2xl border border-slate-200 p-6">
                <div className="w-10 h-10 rounded-xl bg-[#0f172a] text-white flex items-center justify-center mb-3">
                  <BookOpen className="w-5 h-5 text-[#eab308]" />
                </div>
                <h3 className="text-lg font-bold text-[#0f172a] mb-1.5">Our Mission</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  To provide structured teaching, attentive student mentoring, and a safe, disciplined campus where every child can excel.
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#0f172a] to-[#1e3a8a] rounded-3xl p-6 sm:p-8 text-white shadow-lg">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-2 border-[#d4af37] shrink-0 bg-slate-800">
                  <SafeImage
                    src={SCHOOL_INFO.chairman.photo}
                    alt={`${SCHOOL_INFO.chairman.name}, ${SCHOOL_INFO.chairman.role}`}
                    className="w-full h-full object-cover object-top"
                    fallbackLabel={SCHOOL_INFO.chairman.name}
                    icon={User}
                  />
                </div>
                <div className="text-center md:text-left flex-1">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#eab308]/20 border border-[#eab308]/40 text-[#eab308] text-xs font-bold uppercase tracking-wider mb-2">
                    {SCHOOL_INFO.chairman.role}
                  </span>
                  <h3 className="text-2xl font-bold text-white mb-1">{SCHOOL_INFO.chairman.name}</h3>
                  <p className="text-xs text-slate-300 mb-4">{SCHOOL_INFO.name}, {SCHOOL_INFO.locationShort}</p>
                  <blockquote className="text-slate-200 text-sm sm:text-base leading-relaxed italic border-l-2 border-[#d4af37] pl-4 text-left">
                    “{SCHOOL_INFO.chairman.message}”
                  </blockquote>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-12 md:py-16 bg-[#f8fafc] border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a] mb-2">
                Why Choose Us
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a]">
                A Foundation Parents Can Trust
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WHY_CHOOSE_US.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1e3a8a] flex items-center justify-center mb-3">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-[#0f172a] mb-1.5">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Academic Programs */}
        <section id="academics" className="py-12 md:py-16 bg-white scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a] mb-2">
                Academic Programs
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a]">
                Classes & +2 Streams Offered
              </h2>
            </div>
            <div className="flex flex-wrap gap-2 mb-6">
              {ACADEMIC_WINGS.map((wing) => {
                const isActive = wing.id === activeWingId;
                return (
                  <button
                    key={wing.id}
                    type="button"
                    onClick={() => setActiveWingId(wing.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                      isActive
                        ? 'bg-[#0f172a] text-white border-[#0f172a]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#1e3a8a]'
                    }`}
                  >
                    {wing.label} <span className={`text-xs ${isActive ? 'text-[#eab308]' : 'text-slate-500'}`}>({wing.range})</span>
                  </button>
                );
              })}
            </div>
            <div className="bg-[#f8fafc] rounded-3xl border border-slate-200 p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#1e3a8a]/10 text-[#1e3a8a] text-xs font-bold uppercase mb-3">
                    {activeWing.range}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0f172a] mb-2">
                    {activeWing.label} — {activeWing.subtitle}
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-5">
                    {activeWing.description}
                  </p>
                  {activeWing.streams && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                      {activeWing.streams.map((stream) => (
                        <div key={stream.code} className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
                          <span className="px-2.5 py-1 rounded-lg bg-[#0f172a] text-[#eab308] text-xs font-extrabold">{stream.code}</span>
                          <span className="text-xs sm:text-sm font-medium text-slate-700">{stream.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleApplyForWing(activeWing.defaultApplyGrade)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#0f172a] text-white text-sm font-semibold"
                  >
                    <span>Enquire About {activeWing.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0f172a] mb-3">Key Focus Areas</h4>
                  <ul className="space-y-2.5">
                    {activeWing.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Facilities & Live Notice Board */}
        <section id="facilities" className="py-12 md:py-16 bg-[#f8fafc] border-y border-slate-200 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a] mb-2">
                Campus & Facilities
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] mb-6">
                Designed for Safe, Effective Learning
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {FACILITIES.map((facility) => {
                  const Icon = facility.icon;
                  return (
                    <div key={facility.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                      <div className="w-10 h-10 rounded-xl bg-[#0f172a] text-[#eab308] flex items-center justify-center mb-3">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-[#0f172a] mb-1">{facility.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{facility.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1e3a8a]">
                Notice Board
              </span>
              <h3 className="text-lg font-bold text-[#0f172a] mt-0.5 mb-4">
                Latest Circulars
              </h3>
              <div className="space-y-3">
                {(publicNotices.length > 0
                  ? publicNotices
                  : [
                      {
                        id: 'n1',
                        title: '2026–27 Admissions Open (Nursery to Class 12 +2)',
                        body: 'Visit the campus office Mon–Sat (8:30 AM – 5:00 PM) or submit an enquiry below.',
                      },
                    ]
                ).map((n) => (
                  <div key={n.id} className="bg-[#f8fafc] p-3.5 rounded-xl border border-slate-200 text-xs">
                    <div className="font-bold text-[#0f172a]">{n.title}</div>
                    <p className="text-slate-600 mt-1 leading-relaxed">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Gallery */}
        <section id="gallery" className="py-12 md:py-16 bg-white scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a] mb-2">
                  School Gallery
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a]">
                  Inside Sai Excellent School
                </h2>
              </div>
              <div className="flex gap-2">
                {['All', 'Campus'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGalleryCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold border ${
                      galleryCategory === cat
                        ? 'bg-[#1e3a8a] text-white border-[#1e3a8a]'
                        : 'bg-[#f8fafc] text-slate-700 border-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredGallery.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/3] text-left shadow-sm"
                >
                  <SafeImage
                    src={item.src}
                    alt={item.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    fallbackLabel={item.title}
                    icon={ImageIcon}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/85 via-transparent to-transparent flex flex-col justify-end p-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#eab308]">{item.category}</span>
                    <span className="text-sm font-semibold text-white">{item.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Admissions Enquiry (Connected directly to App.jsx state) */}
        <section id="admissions" className="py-12 md:py-16 bg-[#f8fafc] border-t border-slate-200 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a] mb-2">
                Admissions 2026–27
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] mb-3">
                Admission Enquiry Form
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-5">
                Share your child's details below. Our school office will contact you with admission and fee details.
              </p>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
                <a href={SCHOOL_INFO.phoneHref} className="flex items-center gap-3 text-sm font-bold text-[#0f172a]">
                  <Phone className="w-4 h-4 text-[#1e3a8a]" />
                  <span>{SCHOOL_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={SCHOOL_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              <div className="mt-5 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
                <div className="rounded-xl overflow-hidden border border-slate-200">
                  <iframe
                    title="Sai Excellent School Julurupadu Location Map"
                    src="https://maps.google.com/maps?q=Julurupadu,+Telangana+507166&t=&z=14&ie=UTF8&iwloc=&output=embed"
                    className="w-full h-56 border-0"
                    loading="lazy"
                  />
                </div>
                <a
                  href="https://maps.app.goo.gl/bkoDvdyKtiSewJ429"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#0f172a] hover:bg-[#1e3a8a] text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#eab308]" />
                  <span>Open Location in Google Maps ?</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              {inquirySuccess && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl mb-5 font-semibold">
                  {inquirySuccess}
                </div>
              )}
              <form onSubmit={handleInquirySubmit} className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Student Name *</label>
                  <input
                    required
                    value={inquiryForm.student_name}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, student_name: e.target.value })}
                    placeholder="e.g. Aarav Reddy"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Parent Mobile Number *</label>
                  <input
                    required
                    value={inquiryForm.parent_phone}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, parent_phone: e.target.value })}
                    placeholder="e.g. 94417 00094"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Class / +2 Stream *</label>
                  <select
                    value={inquiryForm.applying_grade}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, applying_grade: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                  >
                    <option>Nursery</option>
                    <option>LKG (PP-I)</option>
                    <option>UKG (PP-II)</option>
                    <option>Class 1 to 5 (Primary)</option>
                    <option>Class 6 to 8 (Middle School)</option>
                    <option>Class 9 (High School)</option>
                    <option>Class 10 (SSC)</option>
                    <option>Class 11 (+2) — MPC (Maths, Physics, Chemistry)</option>
                    <option>Class 11 (+2) — BiPC (Biology, Physics, Chemistry)</option>
                    <option>Class 11 (+2) — MEC (Maths, Economics, Commerce)</option>
                    <option>Class 11 (+2) — CEC (Civics, Economics, Commerce)</option>
                    <option value="Class 12 (+2) — MPC">Class 12 (+2) — MPC</option>
                    <option value="Class 12 (+2) — BiPC">Class 12 (+2) — BiPC</option>
                    <option value="Class 12 (+2) — MEC">Class 12 (+2) — MEC</option>
                    <option value="Class 12 (+2) — CEC">Class 12 (+2) — CEC</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Village / Previous School</label>
                  <input
                    value={inquiryForm.previous_school}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, previous_school: e.target.value })}
                    placeholder="Optional"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <label className="sm:col-span-2 flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inquiryForm.transport_required}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, transport_required: e.target.checked })}
                  />
                  Need School Bus Transport
                </label>
                <button
                  type="submit"
                  className="sm:col-span-2 bg-[#0f172a] hover:bg-[#1e3a8a] text-white font-bold py-3 rounded-xl text-sm transition-colors"
                >
                  Submit Admission Enquiry
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* Events, Brochure & FAQ Accordion */}
        <section id="faq" className="py-12 md:py-16 bg-white border-t border-slate-200 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a]">
                Admissions Guide
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a]">
                Campus Overview & Brochure
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Save or print a summary of our Nursery to Class 12 (+2) wings, office hours, and contact details for offline review.
              </p>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0f172a] hover:bg-[#1e3a8a] text-white text-sm font-semibold transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#eab308]" />
                <span>Print / Save School Summary</span>
              </button>
            </div>
            <div className="lg:col-span-7 space-y-3">
              <h3 className="text-lg font-bold text-[#0f172a] mb-2">Frequently Asked Questions</h3>
              {[
                {
                  q: "Which classes and streams are offered for 2026?27?",
                  a: "We offer Pre-Primary (Nursery?UKG), Primary & Middle (Grades 1?8), High School (SSC), and Junior College (+1 & +2) streams including MPC, BiPC, MEC, and CEC."
                },
                {
                  q: "How can parents confirm exact fee details and concessions?",
                  a: "Indicative figures are discussed with the admissions desk; final individual fee structure and any approved concessions are confirmed by the school office upon review."
                },
                {
                  q: "How do I access the Student, Parent, or Staff ERP portal?",
                  a: "Use the ERP Login button in the header or footer to sign in with your issued credentials."
                }
              ].map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q} className="rounded-2xl border border-slate-200 bg-[#f8fafc] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-bold text-[#0f172a]"
                    >
                      <span>{item.q}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="bg-[#0f172a] text-slate-300 border-t-4 border-[#d4af37]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <SchoolEmblem className="w-10 h-10" />
                <div>
                  <h3 className="text-base font-bold text-white">{SCHOOL_INFO.name}</h3>
                  <p className="text-xs text-[#eab308]">{SCHOOL_INFO.tagline}</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{SCHOOL_INFO.locationFull}</p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Quick Links</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.id);
                    }}
                    className="text-slate-400 hover:text-[#eab308]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Office & ERP Portal</h4>
              <p className="text-xs text-slate-300 mb-3">Phone: {SCHOOL_INFO.phoneDisplay}</p>
              <button
                type="button"
                onClick={onLoginClick}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/20 hover:border-[#eab308] text-white hover:text-[#eab308] text-xs font-semibold"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>ERP Login</span>
              </button>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-white/10 text-xs text-slate-400 text-center">
            © {new Date().getFullYear()} {SCHOOL_INFO.name}, Julurupadu. All rights reserved.
          </div>
        </div>
      </footer>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-[#0f172a]/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-[#0f172a]/80 text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-[16/10] bg-slate-900">
              <SafeImage src={lightboxItem.src} alt={lightboxItem.title} className="w-full h-full object-contain" />
            </div>
            <div className="p-4 bg-white">
              <h3 className="text-base font-bold text-[#0f172a]">{lightboxItem.title}</h3>
              <p className="text-sm text-slate-600">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed bottom-20 right-4 z-40 p-3 rounded-full bg-[#0f172a] hover:bg-[#1e3a8a] text-[#eab308] border border-white/20 shadow-lg transition-colors"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
