import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import type { JobFilters, PageRoute } from '../types';
import { FAQ_ITEMS, JOB_CATEGORIES, REGIONS } from '../data/mockData';

interface InfoPageProps {
  page: 'about' | 'faq' | 'contact' | 'sitemap';
  navigate: (route: PageRoute, opts?: { filters?: Partial<JobFilters> }) => void;
  onNotify: (msg: string) => void;
  onSubmitContactMessage?: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

export const InfoPages: React.FC<InfoPageProps> = ({
  page,
  navigate,
  onNotify,
  onSubmitContactMessage,
}) => {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [contactSent, setContactSent] = useState(false);
  const [contactSending, setContactSending] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', subject: 'General Inquiry', message: '' });

  const handleSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject,
      message: form.message.trim(),
    };
    if (!payload.name || !payload.email.includes('@') || !payload.message) return;

    setContactError(null);
    if (!onSubmitContactMessage) {
      setContactSent(true);
      onNotify('Thank you! Your message has been sent to our Accra advisory team.');
      return;
    }

    setContactSending(true);
    const res = await onSubmitContactMessage(payload);
    setContactSending(false);
    if (!res.ok) {
      setContactError(res.error || 'Could not send your message. Please try again.');
      return;
    }
    setContactSent(true);
    onNotify('Thank you! Your message has been sent to our Accra advisory team.');
  };

  if (page === 'about') {
    return (
      <div className="bg-white">
        <section className="bg-[#faf5f2] py-14 border-b border-slate-100">
          <div className="max-w-[920px] mx-auto px-4 sm:px-6 text-center">
            <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#3b82f6] mb-2">About Us</p>
            <h1 className="font-display text-[36px] font-extrabold text-[#1e2028] mb-3">
              About GhanaJob
            </h1>
            <p className="text-[15px] text-[#6e7483] max-w-[600px] mx-auto">
              Connecting ambitious talent with leading employers across Ghana and 37 African countries.
            </p>
          </div>
        </section>

        <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-14 space-y-10 text-[14.5px] leading-relaxed text-[#4b5162]">
          <div>
            <h2 className="font-display text-[24px] font-extrabold text-[#1e2028] mb-3">Our Mission</h2>
            <p className="mb-6">
              GhanaJob exists to strengthen employment transparency and human capital growth across Ghana. Whether you are a recent university graduate searching in Accra or Kumasi, an executive seeking regional leadership, or an HR director scaling a specialized team, our platform delivers reliable matching, transparent packages, and dedicated advisory support.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-2xl overflow-hidden shadow-md aspect-[4/3] bg-slate-100">
                <img
                  src="/src/assets/images/about_team_collab_1797936530718.jpg"
                  alt="GhanaJob collaborating team in Accra"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden shadow-md aspect-[4/3] bg-slate-100">
                <img
                  src="/src/assets/images/employers_hero_team_1797936532737.jpg"
                  alt="Employer welcoming a new hire"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-8 px-6 rounded-3xl bg-[#faf5f2] text-center">
            <div>
              <p className="font-display text-[32px] font-extrabold text-[#8e63f6] tabular-nums">1.5M+</p>
              <p className="text-[13px] text-[#6e7483]">Monthly visits across network</p>
            </div>
            <div>
              <p className="font-display text-[32px] font-extrabold text-[#1e2028] tabular-nums">37</p>
              <p className="text-[13px] text-[#6e7483]">African country portals</p>
            </div>
            <div>
              <p className="font-display text-[32px] font-extrabold text-[#8e63f6] tabular-nums">900+</p>
              <p className="text-[13px] text-[#6e7483]">New companies monthly</p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-[24px] font-extrabold text-[#1e2028] mb-3">Privacy &amp; Terms</h2>
            <p>
              We use essential browser storage solely to remember your saved jobs, alert preferences, and active session. Candidate CVs remain anonymized until employers request direct contact access. For inquiries, visit our{' '}
              <button type="button" onClick={() => navigate('contact')} className="text-[#8e63f6] font-semibold underline cursor-pointer">
                Contact page
              </button>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (page === 'faq') {
    return (
      <div className="bg-white min-h-[75vh] py-14">
        <div className="max-w-[820px] mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#3b82f6] mb-2">Support</p>
            <h1 className="font-display text-[34px] font-extrabold text-[#1e2028] mb-2">
              Frequently Asked Questions
            </h1>
            <p className="text-[14.5px] text-[#6e7483]">
              Clear answers for job seekers, employers, and recruitment agencies in Ghana.
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="bg-white border border-slate-100 soft-float-shadow rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    className="w-full px-6 py-4.5 text-left font-display text-[16px] font-bold text-[#1e2028] flex items-center justify-between gap-4 hover:text-[#8e63f6] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`w-4 h-4 text-[#8e63f6] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="px-6 pb-5 text-[14px] text-[#6e7483] leading-relaxed border-t border-slate-100 pt-3.5">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (page === 'sitemap') {
    return (
      <div className="bg-white py-14">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6">
          <h1 className="font-display text-[34px] font-extrabold text-[#1e2028] mb-8">Site Map</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-[14px]">
            <div>
              <h2 className="font-display text-[18px] font-bold text-[#8e63f6] mb-3">Main Pages</h2>
              <ul className="space-y-2 text-[#4b5162]">
                <li><button type="button" onClick={() => navigate('home')} className="hover:text-[#8e63f6] cursor-pointer">Home</button></li>
                <li><button type="button" onClick={() => navigate('jobs')} className="hover:text-[#8e63f6] cursor-pointer">Browse Jobs</button></li>
                <li><button type="button" onClick={() => navigate('employers')} className="hover:text-[#8e63f6] cursor-pointer">Employers &amp; Pricing</button></li>
                <li><button type="button" onClick={() => navigate('cvs')} className="hover:text-[#8e63f6] cursor-pointer">CV Library</button></li>
                <li><button type="button" onClick={() => navigate('about')} className="hover:text-[#8e63f6] cursor-pointer">About Us</button></li>
                <li><button type="button" onClick={() => navigate('faq')} className="hover:text-[#8e63f6] cursor-pointer">FAQ</button></li>
                <li><button type="button" onClick={() => navigate('contact')} className="hover:text-[#8e63f6] cursor-pointer">Contact</button></li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-[18px] font-bold text-[#8e63f6] mb-3">Jobs by Category</h2>
              <ul className="space-y-1.5 text-[#4b5162]">
                {JOB_CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => navigate('jobs', { filters: { category: [cat], query: '' } })}
                      className="hover:text-[#8e63f6] text-left cursor-pointer"
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-display text-[18px] font-bold text-[#8e63f6] mb-3">Jobs by Region</h2>
              <ul className="space-y-1.5 text-[#4b5162]">
                {REGIONS.map((reg) => (
                  <li key={reg}>
                    <button
                      type="button"
                      onClick={() => navigate('jobs', { filters: { region: [reg], query: '' } })}
                      className="hover:text-[#8e63f6] text-left cursor-pointer"
                    >
                      {reg}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white py-14">
      <div className="max-w-[980px] mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#3b82f6] mb-2">Contact</p>
          <h1 className="font-display text-[34px] font-extrabold text-[#1e2028] mb-2">
            Talk to Our Accra Team
          </h1>
          <p className="text-[14.5px] text-[#6e7483]">
            Reach our recruitment advisors for job packages, CV credits, agency partnerships, or training.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-[#9775fa] to-[#7041e8] text-white rounded-3xl p-7 space-y-5 shadow-xl shadow-[#8e63f6]/20">
            <h2 className="font-display text-[21px] font-bold">Accra Office</h2>
            <div className="space-y-4 text-[13.5px] text-white/90">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Airport Residential Area, Liberation Road, Accra, Ghana</span>
              </p>
              <p className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 mt-0.5 shrink-0" />
                <span className="tabular-nums">+233 30 200 4510</span>
              </p>
              <p className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 shrink-0" />
                <span>advisors@ghanajob.com</span>
              </p>
            </div>
            <div className="border-t border-white/20 pt-4 text-[12px] text-white/80">
              Monday – Friday: 08:30 – 17:30 GMT
            </div>
          </div>

          <div className="md:col-span-2 bg-[#faf5f2] rounded-3xl border border-slate-100 p-7 sm:p-9">
            {contactSent ? (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#8e63f6] mx-auto" />
                <h2 className="font-display text-[22px] font-bold text-[#1e2028]">Message Received</h2>
                <p className="text-[14px] text-[#6e7483]">
                  Our advisory team will reply to <strong>{form.email}</strong> within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setContactSent(false);
                    setForm({ name: '', email: '', subject: 'General Inquiry', message: '' });
                  }}
                  className="mt-2 px-6 py-2.5 rounded-xl bg-white border border-slate-200 text-[#1e2028] text-[13px] font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitContact} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#4b5162] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#4b5162] mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#4b5162] mb-1">Subject</label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
                  >
                    <option>General Inquiry</option>
                    <option>Employer Job Ad Packages</option>
                    <option>CV Database Access</option>
                    <option>Agency / Staffing Partnership</option>
                    <option>Employee Training Program</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#4b5162] mb-1">Message *</label>
                  <textarea
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
                  />
                </div>
                {contactError && (
                  <p role="alert" className="text-[13px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
                    {contactError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={contactSending}
                  className="px-8 py-3 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] disabled:opacity-60 text-white text-[13.5px] font-semibold cursor-pointer shadow-sm shadow-[#8e63f6]/25"
                >
                  {contactSending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
