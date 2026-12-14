'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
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
      {/* Top Esther Sketch - Homepage Only */}
      <div className="flex justify-center mb-6">
        <div className="p-2 rounded-2xl bg-gradient-to-b from-amber-300 via-yellow-200 to-amber-400 border-2 border-amber-500 shadow-xl">
          <Image
            src="/esther-sketch.png"
            alt="Her Name Was Esther sketch"
            width={240}
            height={240}
            priority
            className="rounded-xl object-contain"
          />
        </div>
      </div>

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
          aria-hi
