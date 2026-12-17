'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { getFastOfEsther2027 } from '../utils/getFastTimes';
import { translations } from '../utils/translations';
import {
  ManualCitySelector,
  SocialShareBar,
  HiddenBlueprintCard,
  ProudToBeJewishCard,
  WhyFastCard,
  StrongerTogetherCard,
  EveryStepCountsCard,
} from '../utils/CampaignWidgets';

import { FEATURED_COUNTRIES, COUNTRIES, CITIES_BY_COUNTRY } from '../utils/countries';
const LANGUAGE_BUTTONS = [
  { code: 'en', label: 'English' },
  { code: 'he', label: 'עברית (Hebrew)' },
  { code: 'yi', label: 'ייִדיש (Yiddish)' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'ru', label: 'Русский' },
  { code: 'pt', label: 'Português' },
  { code: 'de', label: 'Deutsch' },
  { code: 'it', label: 'Italiano' },
  { code: 'ar', label: 'العربية' },
  { code: 'fa', label: 'فارسی' },
];

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function FastOfEstherApp() {
  const [lang, setLang] = useState('en');
  const t = translations[lang] || translations.en;

const [count, setCount] = useState(0);
const [totalHours, setTotalHours] = useState(0);

  const [recentVideos, setRecentVideos] = useState([]);
  const [times, setTimes] = useState(null);
const [formData, setFormData] = useState({
  firstName: '',
  lastName: '',
  country: '',
  city: '',
  fastDuration: translations.en.durationOptions,
});

  const [videoFile, setVideoFile] = useState(null);
  const [status, setStatus] = useState({ loading: false, message: '', error: false });

  const fetchDashboardData = async () => {
        const { data: allRows } = await supabase
      .from('participants')
      .select('fast_duration');

    if (allRows) {
      setCount(allRows.length);

      const hoursSum = allRows.reduce((sum, row) => {
        const dur = (row.fast_duration || '').trim();

        // Match explicit 1-12 hour increments ("1 Hour", "5 Hours", etc.)
        const hourMatch = dur.match(/^(\d+)\s*Hour/i);
        if (hourMatch) return sum + parseInt(hourMatch[1], 10);

        // Match Full Fast (Dawn to Nightfall = 13 hours) across all 11 languages
        if (
          /full|dawn|מלא|גאַנצער|completo|complet|полный|ganzer|كامل|کامل/i.test(dur)
        ) {
          return sum + 13;
        }

        // Match Half Day / Until Noon (~6.5 hours)
        if (
          /half|noon|חצי|צהריים|האַלב|medio|midi|половина|meio|halber|mezza|نصف|نیمی/i.test(dur)
        ) {
          return sum + 6.5;
        }

        return sum;
      }, 0);

      setTotalHours(Math.round(hoursSum));
    }

       const { data: videoRows } = await supabase
      .from('participants')
      .select('id, full_name, country, fast_duration, video_url')
      .eq('approved', true)
      .not('video_url', 'is', null)
      .order('created_at', { ascending: false })
      .limit(12);

    if (videoRows) {
      const videosWithUrls = videoRows.map((row) => {
        const { data } = supabase.storage.from('videos').getPublicUrl(row.video_url);
        return { ...row, publicUrl: data.publicUrl };
      });
      setRecentVideos(videosWithUrls);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const fastData = await getFastOfEsther2027(
          pos.coords.latitude,
          pos.coords.longitude,
          tz
        );
        setTimes(fastData);
      });
    }
  }, []);

  const handleLanguageChange = (newLang) => {
    setLang(newLang);
    setFormData((prev) => ({
      ...prev,
      fastDuration: translations[newLang].durationOptions[0],
    }));
  };

  const handleVideoChange = (e) => {
    const file = e.target.files ? e.target.files[0] : null;
    if (!file) return;

    const videoEl = document.createElement('video');
    videoEl.preload = 'metadata';
    videoEl.onloadedmetadata = () => {
      window.URL.revokeObjectURL(videoEl.src);
      if (videoEl.duration > 10.5) {
        setStatus({ loading: false, message: t.errorDuration, error: true });
        e.target.value = '';
        setVideoFile(null);
      } else {
        setStatus({ loading: false, message: '', error: false });
        setVideoFile(file);
      }
    };
    videoEl.src = URL.createObjectURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, message: '', error: false });

    let uploadedVideoUrl = null;

    if (videoFile) {
      const fileName = `${Date.now()}-${videoFile.name.replace(/\s+/g, '_')}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('videos')
        .upload(fileName, videoFile);

      if (uploadError) {
        setStatus({ loading: false, message: uploadError.message, error: true });
        return;
      }
      uploadedVideoUrl = uploadData.path;
    }

    const combinedName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;
    const locationDisplay =
      formData.city && formData.city !== 'Other'
        ? `${formData.city}, ${formData.country}`
        : formData.country;

    const { error: dbError } = await supabase.from('participants').insert([
      {
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim(),
        full_name: combinedName,
        country: locationDisplay,
        fast_duration: formData.fastDuration,
        video_url: uploadedVideoUrl,
        language: lang,
      },
    ]);

    if (dbError) {
      setStatus({ loading: false, message: dbError.message, error: true });
    } else {
      setStatus({ loading: false, message: t.successMsg, error: false });
      setFormData({ firstName: '', lastName: '', country: '', city: '', fastDuration: t.durationOptions });
      setVideoFile(null);
      fetchDashboardData();
    }


  };
  return (
    <main dir={t.dir} className="max-w-4xl mx-auto p-6 font-sans">
      {/* Colorful Language Switcher (highlights active language in royal indigo) */}
                {/* Royal Language Switcher (6 on top, 5 below) */}
      <div className="flex flex-col items-center gap-3 mb-8">
        {[LANGUAGE_BUTTONS.slice(0, 6), LANGUAGE_BUTTONS.slice(6)].map((row, rowIdx) => (
          <div key={rowIdx} className="flex flex-wrap justify-center gap-2.5 sm:gap-3">
            {row.map(({ code, label }) => (
              <button
                key={code}
                type="button"
                onClick={() => handleLanguageChange(code)}
                className={`px-5 py-2.5 rounded-full text-sm sm:text-base font-bold border-2 transition shadow-md cursor-pointer ${
                  lang === code
                    ? 'bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-800 text-amber-300 border-amber-400 scale-105 shadow-lg'
                    : 'bg-white text-indigo-950 border-indigo-200 hover:border-amber-400 hover:bg-amber-50/70'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Language Switcher Buttons */}
<div className="flex justify-center gap-2 mb-6">
  {/* ...your existing language buttons... */}
</div>

{/* Esther Illustration */}
<div className="flex justify-center my-6">
  <img
    src="/esther-hero.jpg.jpg"
    alt="Illustration of Queen Esther"
    className="w-48 sm:w-64 h-auto rounded-2xl border-2 border-amber-400 shadow-lg object-contain"
  />
</div>

               {/* Esther 4:14 Verse Callout */}
      <div className="max-w-5xl mx-auto my-8 px-4 sm:px-8 text-center">
        <p
          style={{ fontFamily: 'var(--font-cormorant), serif' }}
          className="text-2xl sm:text-4xl md:text-5xl italic font-bold text-indigo-950 leading-snug drop-shadow-sm"
        >
          {t.megillahVerse ||
            '“And who knows whether it was just for such a time as this that you attained royal position!” — Esther 4:14'}
        </p>
      </div>


                     {/* Unity Call-to-Action Banner */}
      <div className="max-w-5xl mx-auto mb-10 px-6 sm:px-10 py-10 sm:py-14 min-h-[160px] sm:min-h-[210px] rounded-3xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 border-4 border-amber-500 shadow-2xl flex items-center justify-between gap-4 sm:gap-8">
        {/* Left Medallion (Vertically Centered) */}
        <div
          aria-hidden="true"
          className="shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-indigo-950 text-amber-300 border-2 border-amber-500 shadow-md flex items-center justify-center text-2xl sm:text-3xl select-none"
        >
          ♛
        </div>

        {/* Centered Headline Text */}
        <p
          style={{ fontFamily: 'var(--font-cinzel), serif' }}
          className="flex-1 text-center text-2xl sm:text-4xl md:text-5xl font-black tracking-wide leading-tight text-indigo-950 drop-shadow-sm"
        >
          {t.unityBanner || 'Now is the Time for the Jewish People to Unite!'}
        </p>

        {/* Right Medallion (Vertically Centered) */}
        <div
          aria-hidden="true"
          className="shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-indigo-950 text-amber-300 border-2 border-amber-500 shadow-md flex items-center justify-center text-2xl sm:text-3xl select-none"
        >
          ♛
        </div>
      </div>



           {/* Royal Hero Banner */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-purple-900 to-indigo-900 text-white p-8 sm:p-12 mb-10 shadow-2xl border border-amber-400/30 text-center">
        {/* Subtle Ambient Glow Orbs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-purple-500/25 blur-3xl" />

        <div className="relative z-10 max-w-2xl mx-auto">
          {/* Date & Hebrew Date Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-5 text-xs sm:text-sm font-bold tracking-widest uppercase rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/40 shadow-sm">
            <span>✨ March 22, 2027</span>
            <span>•</span>
            <span>13 Adar II 5787</span>
          </div>

          {/* Main Title — Classic Engraved Roman/Royal Serif */}
          <h1
            style={{ fontFamily: 'var(--font-cinzel), serif' }}
            className="text-4xl sm:text-6xl font-black tracking-wider mb-4 bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-500 bg-clip-text text-transparent drop-shadow-sm"
          >
            {t.title}
          </h1>

          {/* Decorative Gold Divider */}
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-amber-400/70" />
            <span className="text-amber-300 text-sm">✦</span>
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-amber-400/70" />
          </div>

          {/* Subtitle — Editorial Literary Serif */}
          <p
            style={{ fontFamily: 'var(--font-cormorant), serif' }}
            className="text-indigo-100 text-xl sm:text-2xl leading-relaxed mb-8 font-medium"
          >
            {t.subtitle}
          </p>

          {/* Live Voices & Total Hours Counter */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 shadow-inner grid grid-cols-1 sm:grid-cols-2 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-white/15">
            <div>
              <div className="text-4xl sm:text-5xl font-black tracking-tight text-amber-300">
                {count.toLocaleString()}
              </div>
              <div className="text-xs sm:text-sm uppercase tracking-widest text-indigo-200 mt-2 font-semibold">
                {t.counterLabel}
              </div>
            </div>

         <div className="pt-4 sm:pt-0">
           <div className="text-4xl sm:text-5xl font-black tracking-tight text-amber-300">
             {totalHours.toLocaleString()}
           </div>
           <div className="text-xs sm:text-sm uppercase tracking-widest text-indigo-200 mt-2 font-semibold">
             {t.hoursLabel || 'Total Hours Pledged'}
           </div>
         </div>
          </div>

          {/* Quick Jump Button to Registration Form */}
          <div className="mt-7">
            <a
              href="#pledge-form"
              className="inline-block px-8 py-3.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-indigo-950 font-extrabold text-base sm:text-lg shadow-lg hover:brightness-105 transition transform hover:-translate-y-0.5"
            >
              {t.submitBtn} ↓
            </a>
          </div>
        </div>
      </header>

      {/* Warm Gold-Accented Dedication Card */}
      <section className="max-w-2xl mx-auto bg-white/90 backdrop-blur border-t-4 border-amber-400 rounded-2xl p-6 mb-8 shadow-md text-center">
        <h2 className="text-xl font-bold text-indigo-950 mb-2">{t.storyTitle}</h2>
        <p className="text-gray-700 leading-relaxed">{t.storyBody}</p>
      </section>

        {/* Sunrise-to-Sunset Fast Times Card + Manual City Selector */}
   <section className="max-w-2xl mx-auto bg-gradient-to-r from-amber-100 via-orange-100 to-rose-100 border border-amber-300 rounded-2xl p-5 mb-8 text-center shadow-md">
     <h2 className="font-bold text-amber-950 mb-3 text-lg">
       {t.fastTimesHeader} {times?.locationName ? `(${times.locationName})` : ''}
     </h2>
            {times ? (
          <div className="flex flex-col sm:flex-row justify-around gap-3 text-lg">
            <div className="bg-white/80 px-4 py-2 rounded-xl shadow-sm text-amber-900">
              🌅 <strong>{t.starts}:</strong> {times.fastStarts}
            </div>
            <div className="bg-white/80 px-4 py-2 rounded-xl shadow-sm text-indigo-950">
              ✨ <strong>{t.ends}:</strong> {times.fastEnds}
            </div>
          </div>
        ) : (
      <p className="text-sm text-amber-900">Select your city below to view your March 22, 2027 fast times:</p>
  <p className="mt-3 text-base sm:text-lg font-semibold text-indigo-900">
  {t.fastEncouragement ||
    'Whether you fast for 1 hour or more, make yourself a part of the Jewish People!'}
</p>

     )}
<ManualCitySelector onSelectTimes={setTimes} lang={lang} />
   </section>

        <HiddenBlueprintCard lang={lang} />

      <ProudToBeJewishCard lang={lang} />

      <WhyFastCard lang={lang} />

      <StrongerTogetherCard lang={lang} />

      <EveryStepCountsCard lang={lang} />
      
<SocialShareBar lang={lang} />
   {/* Social Share Bar */}
  
      {/* Styled Registration & Video Form */}
     <form id="pledge-form" onSubmit={handleSubmit} className="scroll-mt-8 max-w-2xl mx-auto space-y-4 bg-white/95 p-7 border-t-4 border-indigo-600 rounded-2xl shadow-lg mb-14">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
       <div>
         <label className="block font-semibold text-indigo-950 mb-1">
           {t.firstNameLabel || 'First Name'}
         </label>
         <input
           type="text"
           required
           value={formData.firstName}
           onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
           className="w-full border border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none p-2.5 rounded-xl transition"
         />
       </div>

       <div>
         <label className="block font-semibold text-indigo-950 mb-1">
           {t.lastNameLabel || 'Last Name'}
         </label>
         <input
           type="text"
           required
           value={formData.lastName}
           onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
           className="w-full border border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none p-2.5 rounded-xl transition"
         />
       </div>
     </div>


            <div>
          <label className="block font-semibold text-indigo-950 mb-1">{t.countryLabel}</label>
          <select
            required
            value={formData.country}
            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            className="w-full border border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none p-2.5 rounded-xl bg-white transition"
          >
            <option value="">-- {t.countryLabel} --</option>
         <optgroup label={t.quickSelectLabel || '★ Quick Select'}>
           {FEATURED_COUNTRIES.map((country) => (
             <option key={`featured-${country}`} value={country}>
               {country}
             </option>
           ))}
         </optgroup>
         <optgroup label={t.allCountriesLabel || 'All Countries (A–Z)'}>
           {COUNTRIES.map((country) => (
             <option key={country} value={country}>
               {country}
             </option>
           ))}
         </optgroup>
          </select>
        </div>
        {formData.country && (
          <div>
            <label className="block font-semibold text-indigo-950 mb-1">
              {t.cityLabel || 'City / Metropolitan Area'}
            </label>
            {CITIES_BY_COUNTRY[formData.country] ? (
              <select
                required
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full border border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none p-2.5 rounded-xl bg-white transition"
              >
                <option value="">{t.citySelectPlaceholder || '-- Select Your City --'}</option>
                {CITIES_BY_COUNTRY[formData.country].map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder={t.cityInputPlaceholder || 'Enter your city'}
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full border border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none p-2.5 rounded-xl transition"
              />
            )}
          </div>
        )}

                   <div>
          <label className="block font-semibold text-indigo-950 mb-1">{t.durationLabel}</label>
          <select
            value={formData.fastDuration}
            onChange={(e) => setFormData({ ...formData, fastDuration: e.target.value })}
            className="w-full border border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none p-2.5 rounded-xl bg-white transition"
          >
         <optgroup label={t.standardOptionsLabel || 'Standard Options'}>
           {t.durationOptions.map((opt) => (
             <option key={opt} value={opt}>{opt}</option>
           ))}
         </optgroup>
         <optgroup label={t.hourlyIncrementsLabel || '1-Hour Increments'}>
           {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((hr) => {
             const valueLabel = hr === 1 ? '1 Hour' : `${hr} Hours`;
             const displayLabel =
               hr === 1
                 ? t.hourSingular || '1 Hour'
                 : `${hr} ${t.hoursPlural || 'Hours'}`;
             return (
               <option key={valueLabel} value={valueLabel}>
                 {displayLabel}
               </option>
             );
           })}
         </optgroup>
          </select>
        </div>

            <div>
          <label className="block font-semibold text-indigo-950 mb-1">{t.videoLabel}</label>
          <div className="mb-2.5 p-3 rounded-xl bg-amber-50/90 border border-amber-300 text-indigo-950 text-sm italic">
            🎬 &ldquo;{t.videoScriptPrefix || 'My name is'}{' '}
            <span className="font-bold not-italic text-indigo-900">
              {formData.firstName.trim() || t.firstNamePlaceholder || '(first name)'}
            </span>{' '}
            <span className="font-bold not-italic text-indigo-900">
              {formData.lastName.trim() || t.lastNamePlaceholder || '(last name)'}
            </span>{' '}
            {t.videoScriptSuffix || 'and I am proud to be Jewish. Am Yisrael Chai!'}&rdquo;
          </div>

          <input
            type="file"
            accept="video/*"
            onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
            className="w-full border border-indigo-200 p-2 rounded-xl bg-indigo-50/40"
          />
        </div>


               <button
          type="submit"
          disabled={status.loading}
          className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-600 text-white font-bold text-lg py-3.5 rounded-xl shadow-md hover:opacity-95 transition transform active:scale-[0.99]"
        >
          {status.loading ? '...' : t.submitBtn}
        </button>

       <p className="text-xs text-center text-indigo-800/80 pt-1">
          {t.privacyNote || '🔒 For your privacy, only your first name and last initial will appear publicly.'}
        </p>

        {status.message && (
          <p className={`text-center font-semibold p-2 rounded-lg ${status.error ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'}`}>
            {status.message}
          </p>
        )}

      </form>

      {/* Colorful Video Gallery */}
      <section className="mt-10">
        <h2 className="text-3xl font-extrabold text-center mb-8 text-indigo-950">{t.galleryTitle}</h2>
        
        {recentVideos.length === 0 ? (
          <p className="text-center text-indigo-800/70 bg-white/70 p-6 rounded-2xl max-w-md mx-auto">{t.noVideos}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                       {recentVideos.map((item) => (
              <div key={item.id} className="bg-white border-b-4 border-purple-500 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition">
                <video
                  src={item.publicUrl}
                  controls
                  playsInline
                  preload="auto"
                  className="w-full h-48 object-cover bg-indigo-950"
                />
                <div className="p-4">
                  <div className="font-bold text-lg text-indigo-950">
                    {(() => {
                      if (item.first_name) {
                        return `${item.first_name}${item.last_name ? ` ${item.last_name.charAt(0).toUpperCase()}.` : ''}`;
                      }
                      const parts = (item.full_name || '').trim().split(/\s+/);
                      if (parts.length > 1) {
                        return `${parts[0]} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
                      }
                      return parts[0] || '';
                    })()}
                  </div>
                  <div className="text-sm font-medium text-purple-700">📍 {item.country}</div>
                  <span className="inline-block mt-2 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-900">
                    {item.fast_duration}
                  </span>
                </div>
              </div>
                        ))}
          </div>
        )}
      </section>
    </main>
  );
}
