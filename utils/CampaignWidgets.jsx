'use client';

import { useState } from 'react';
import { getFastOfEsther2027 } from './getFastTimes';
import { getEssays } from './essays';
import { translations } from './translations';

const MAJOR_CITIES = [
  { name: 'Jerusalem, Israel', lat: 31.7683, lng: 35.2137, tz: 'Asia/Jerusalem' },
  { name: 'Tel Aviv, Israel', lat: 32.0853, lng: 34.7818, tz: 'Asia/Jerusalem' },
  { name: 'New York, USA', lat: 40.7128, lng: -74.0060, tz: 'America/New_York' },
  { name: 'Atlanta, USA', lat: 33.7490, lng: -84.3880, tz: 'America/New_York' },
  { name: 'Los Angeles, USA', lat: 34.0522, lng: -118.2437, tz: 'America/Los_Angeles' },
  { name: 'Miami, USA', lat: 25.7617, lng: -80.1918, tz: 'America/New_York' },
  { name: 'Chicago, USA', lat: 41.8781, lng: -87.6298, tz: 'America/Chicago' },
  { name: 'Toronto, Canada', lat: 43.6532, lng: -79.3832, tz: 'America/Toronto' },
  { name: 'London, UK', lat: 51.5074, lng: -0.1278, tz: 'Europe/London' },
  { name: 'Paris, France', lat: 48.8566, lng: 2.3522, tz: 'Europe/Paris' },
  { name: 'Berlin, Germany', lat: 52.5200, lng: 13.4050, tz: 'Europe/Berlin' },
  { name: 'Rome, Italy', lat: 41.9028, lng: 12.4964, tz: 'Europe/Rome' },
  { name: 'Madrid, Spain', lat: 40.4168, lng: -3.7038, tz: 'Europe/Madrid' },
  { name: 'Moscow, Russia', lat: 55.7558, lng: 37.6173, tz: 'Europe/Moscow' },
  { name: 'Buenos Aires, Argentina', lat: -34.6037, lng: -58.3816, tz: 'America/Argentina/Buenos_Aires' },
  { name: 'São Paulo, Brazil', lat: -23.5505, lng: -46.6333, tz: 'America/Sao_Paulo' },
  { name: 'Johannesburg, South Africa', lat: -26.2041, lng: 28.0473, tz: 'Africa/Johannesburg' },
  { name: 'Melbourne, Australia', lat: -37.8136, lng: 144.9631, tz: 'Australia/Melbourne' },
];

export function ManualCitySelector({ onSelectTimes, lang = 'en' }) {
  const [selectedCity, setSelectedCity] = useState('');
  const t = translations[lang] || translations.en;

  const handleCityChange = async (e) => {
    const cityName = e.target.value;
    setSelectedCity(cityName);
    const city = MAJOR_CITIES.find((c) => c.name === cityName);
    if (city) {
      const fastData = await getFastOfEsther2027(city.lat, city.lng, city.tz);
      onSelectTimes({ ...fastData, locationName: city.name });
    }
  };

  return (
    <div className="mt-4 pt-3 border-t border-amber-300/60">
      <select
        value={selectedCity}
        onChange={handleCityChange}
        className="w-full sm:w-auto px-4 py-2 rounded-xl border border-amber-400 bg-white text-amber-950 text-sm font-medium shadow-sm outline-none"
      >
        <option value="">{t.manualCityPlaceholder || '🌍 Or select a city manually...'}</option>
        {MAJOR_CITIES.map((city) => (
          <option key={city.name} value={city.name}>
            {city.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function SocialShareBar({ lang = 'en' }) {
  const [copied, setCopied] = useState(false);
  const t = translations[lang] || translations.en;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = encodeURIComponent(
    `${t.title} — ${t.subtitle}`
  );

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white/90 border border-indigo-200 rounded-2xl p-5 mb-8 shadow-sm text-center">
      <div className="text-sm font-bold uppercase tracking-wider text-indigo-900 mb-3">
        {t.shareInviteTitle || '📣 Invite Others Around the World to Join'}
      </div>
      <div className="flex flex-wrap justify-center gap-2.5">
        <a
          href={`https://whatsapp.com{shareText}%20${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-full bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition shadow-sm"
        >
          WhatsApp
        </a>
        <a
          href={`https://facebook.com{encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition shadow-sm"
        >
          Facebook
        </a>
        <a
          href={`https://twitter.com{shareText}&url=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-full bg-gray-900 text-white text-sm font-semibold hover:bg-black transition shadow-sm"
        >
          X / Twitter
        </a>
        <button
          type="button"
          onClick={copyLink}
          className="px-4 py-2 rounded-full bg-indigo-100 text-indigo-900 border border-indigo-300 text-sm font-semibold hover:bg-indigo-200 transition"
        >
          {copied ? (t.copiedBtn || '✅ Link Copied!') : (t.copyLinkBtn || '🔗 Copy Link')}
        </button>
      </div>
    </div>
  );
}

function EssayCard({ data, readMore, showLess, borderColor, badgeBg, badgeText, badgeBorder }) {
  const [expanded, setExpanded] = useState(false);
  if (!data) return null;

  return (
    <section className={`max-w-2xl mx-auto bg-white/95 backdrop-blur border-t-4 ${borderColor} rounded-2xl p-6 sm:p-8 mb-8 shadow-md`}>
      <h2
        style={{ fontFamily: 'var(--font-cinzel), serif' }}
        className="text-2xl sm:text-3xl font-extrabold text-indigo-950 mb-4 text-center"
      >
        {data.title}
      </h2>

      <div className="space-y-4 text-gray-700 leading-relaxed text-base">
        <p>{data.hook}</p>

        {expanded && (
          <>
            <p className="font-medium text-indigo-950">{data.intro}</p>

            {(data.sections || []).map((sec) => (
              <div key={sec.heading} className="pt-2">
                <h3 className="text-lg font-bold text-indigo-900 mb-1">{sec.heading}</h3>
                {sec.paragraphs &&
                  sec.paragraphs.map((p, idx) => (
                    <p key={idx} className="mb-2">{p}</p>
                  ))}
                {sec.quote && (
                  <blockquote className="my-3 px-4 border-s-4 border-amber-400 italic text-indigo-950 font-medium bg-amber-50/70 py-2 rounded-e-lg">
                    {sec.quote}
                  </blockquote>
                )}
                {sec.body && <p className="mb-2">{sec.body}</p>}
                {sec.meaning && (
                  <p className="ps-3 border-s-2 border-indigo-300 text-gray-800">{sec.meaning}</p>
                )}
              </div>
            ))}

            {data.bottomLine && (
              <div className={`mt-4 p-4 rounded-xl ${badgeBg} border ${badgeBorder} text-indigo-950`}>
                <div className="font-bold mb-1">{data.bottomLineTitle}</div>
                <p>{data.bottomLine}</p>
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className={`px-5 py-2 rounded-full ${badgeBg} ${badgeText} border ${badgeBorder} text-sm font-bold hover:opacity-90 transition`}
        >
          {expanded ? showLess : readMore}
        </button>
      </div>
    </section>
  );
}

export function HiddenBlueprintCard({ lang = 'en' }) {
  const e = getEssays(lang);
  return <EssayCard data={e.blueprint} readMore={e.readMore} showLess={e.showLess} borderColor="border-purple-600" badgeBg="bg-purple-100" badgeText="text-purple-950" badgeBorder="border-purple-300" />;
}

export function ProudToBeJewishCard({ lang = 'en' }) {
  const e = getEssays(lang);
  return <EssayCard data={e.proud} readMore={e.readMore} showLess={e.showLess} borderColor="border-amber-500" badgeBg="bg-amber-100" badgeText="text-amber-950" badgeBorder="border-amber-300" />;
}

export function WhyFastCard({ lang = 'en' }) {
  const e = getEssays(lang);
  return <EssayCard data={e.whyFast} readMore={e.readMore} showLess={e.showLess} borderColor="border-indigo-600" badgeBg="bg-indigo-100" badgeText="text-indigo-950" badgeBorder="border-indigo-300" />;
}

export function StrongerTogetherCard({ lang = 'en' }) {
  const e = getEssays(lang);
  return <EssayCard data={e.unity} readMore={e.readMore} showLess={e.showLess} borderColor="border-rose-500" badgeBg="bg-rose-100" badgeText="text-rose-950" badgeBorder="border-rose-300" />;
}

export function EveryStepCountsCard({ lang = 'en' }) {
  const e = getEssays(lang);

  const data = e.everyStep || getEssays('en').everyStep;
  return (
    <EssayCard
      data={data}
      readMore={e.readMore}
      showLess={e.showLess}
      borderColor="border-emerald-600"
      badgeBg="bg-emerald-100"
      badgeText="text-emerald-950"
      badgeBorder="border-emerald-300"
    />
  );
}

export function RoyalFrame({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-950 to-indigo-950 p-2.5 sm:p-5 md:p-7">
      {/* Outer Gold Metallic Frame */}
      <div className="relative max-w-6xl mx-auto rounded-[2rem] p-[3px] bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-300 shadow-[0_0_50px_rgba(251,191,36,0.25)]">
        {/* Inner Royal Parchment / Soft Lavender-Gold Backdrop */}
        <div className="relative rounded-[1.85rem] bg-gradient-to-br from-indigo-50 via-purple-50/95 to-amber-50/95 p-3 sm:p-6 md:p-8 overflow-hidden">
          {/* Secondary Thin Inner Gold Filigree Border */}
          <div className="pointer-events-none absolute inset-2.5 sm:inset-4 rounded-[1.4rem] border border-amber-400/60" />

          {/* Four Ornate Royal Corner Flourishes */}
          <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-6 text-amber-500/80 text-xl sm:text-2xl select-none">
            ❖
          </div>
          <div className="pointer-events-none absolute top-4 right-4 sm:top-6 sm:right-6 text-amber-500/80 text-xl sm:text-2xl select-none">
            ❖
          </div>
          <div className="pointer-events-none absolute bottom-4 left-4 sm:bottom-6 sm:left-6 text-amber-500/80 text-xl sm:text-2xl select-none">
            ❖
          </div>
          <div className="pointer-events-none absolute bottom-4 right-4 sm:bottom-6 sm:right-6 text-amber-500/80 text-xl sm:text-2xl select-none">
            ❖
          </div>

          {/* Top & Bottom Center Crown Ornaments */}
          <div className="pointer-events-none flex justify-center items-center gap-2 text-amber-600/80 text-xs tracking-[0.35em] uppercase font-bold mb-2 select-none">
            <span>✦</span>
            <span>♛</span>
            <span>✦</span>
          </div>

          {/* Page Content */}
          <div className="relative z-10">{children}</div>

          <div className="pointer-events-none flex justify-center items-center gap-2 text-amber-600/80 text-xs tracking-[0.35em] uppercase font-bold mt-4 select-none">
            <span>✦</span>
            <span>♛</span>
            <span>✦</span>
          </div>
        </div>
      </div>
    </div>
  );
}
