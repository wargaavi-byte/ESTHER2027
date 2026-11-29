'use client';

import { useState } from 'react';
import { getFastOfEsther2027 } from './getFastTimes';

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

export function ManualCitySelector({ onSelectTimes }) {
  const [selectedCity, setSelectedCity] = useState('');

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
        <option value="">🌍 Or select a city manually...</option>
        {MAJOR_CITIES.map((city) => (
          <option key={city.name} value={city.name}>
            {city.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function SocialShareBar() {
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = encodeURIComponent(
    'Join me and 15 million voices worldwide on March 22, 2027 for Her Name Was Esther — fasting, remembrance, and solidarity:'
  );

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white/90 border border-indigo-200 rounded-2xl p-5 mb-8 shadow-sm text-center">
      <div className="text-sm font-bold uppercase tracking-wider text-indigo-900 mb-3">
        📣 Invite Others to Join the 15 Million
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
          {copied ? '✅ Link Copied!' : '🔗 Copy Link'}
        </button>
      </div>
    </div>
  );
}
export function HiddenBlueprintCard() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="max-w-2xl mx-auto bg-white/95 backdrop-blur border-t-4 border-purple-600 rounded-2xl p-6 sm:p-8 mb-8 shadow-md text-left">
      <h2
        style={{ fontFamily: 'var(--font-cinzel), serif' }}
        className="text-2xl sm:text-3xl font-extrabold text-indigo-950 mb-4 text-center"
      >
        The Hidden Blueprint: Why the Story of Purim Still Matters
      </h2>

      <div className="space-y-4 text-gray-700 leading-relaxed text-base">
        <p>
          On the surface, the Book of Esther reads like a political thriller set in ancient Persia. There is a volatile king, a power-hungry advisor, a secret identity, and a dramatic last-minute rescue. Unlike the story of Passover—which features parting seas, plagues, and open miracles—the Book of Esther is famous for one striking omission: God’s name is never mentioned once.
        </p>

        {expanded && (
          <>
            <p>
              For many secular readers, that absence makes the story instantly relatable. It feels less like a distant myth and more like real history, where outcomes depend on human courage, timing, and strategy rather than divine intervention. Yet, according to Jewish wisdom, the complete absence of God’s name is the entire point of the story.
            </p>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                1. The Power of What Is Hidden
              </h3>
              <p className="mb-3">
                The name &ldquo;Esther&rdquo; shares a Hebrew root with the word <em>hester</em>, meaning &ldquo;hidden.&rdquo; In the Torah, this points to a profound idea about how the world works: the most important forces shaping our lives are often operating behind the scenes.
              </p>
              <p>
                In life, we rarely see flashing neon signs telling us what to do or proving that everything will work out. Instead, we experience coincidences, unexpected turns, and moments where things quietly fall into place. Purim teaches that what looks like &ldquo;luck&rdquo; or random chance—a king having insomnia on the exact right night, an orphan rising to the throne just before a crisis—is actually a connected chain of events. The Torah perspective isn&apos;t asking you to wait for a miracle; it&apos;s inviting you to look closer at the hidden patterns in everyday reality.
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                2. Stepping Up When No One Is Watching
              </h3>
              <p className="mb-3">
                Because there are no open miracles in the Purim story, human beings have to do the heavy lifting. When the Jewish people face annihilation, Esther doesn&apos;t sit back and pray for the sky to split open. She steps into the arena, risks her life by approaching the king uninvited, and uses sharp political intuition to outmaneuver her enemies.
              </p>
              <blockquote className="my-3 pl-4 border-l-4 border-amber-400 italic text-indigo-950 font-medium bg-amber-50/70 py-2 pr-3 rounded-r-lg">
                &ldquo;Who knows if it was for a moment just like this that you attained your royal position?&rdquo;
              </blockquote>
              <p>
                Her uncle, Mordechai, delivers that defining line of the entire story. For a secular audience, this is a timeless call to personal responsibility. You don&apos;t need to be religious to recognize that your unique skills, platform, or privileges were given to you for a reason. When a crisis hits, the Torah&apos;s message is clear: you are the miracle you&apos;ve been waiting for.
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                3. Embracing Complexity Over Perfection
              </h3>
              <p className="mb-3">
                Traditional heroes are often flawless, almost untouchable figures. Esther and Mordechai are anything but. Esther hides her Jewish identity to survive in a toxic royal court; Mordechai refuses to bow to a tyrant, sparking a massive crisis that puts his entire community in danger. They operate in the messy, morally gray realities of politics and assimilation.
              </p>
              <p>
                Purim celebrates the fact that you don&apos;t have to be a saint—or live a perfectly traditional life—to play a vital role in Jewish history. Even when your identity feels complicated, hidden, or disconnected from tradition, your actions still carry immense weight.
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                4. Turning Anxiety into Celebration
              </h3>
              <p className="mb-3">
                Purim isn&apos;t a solemn day of fasting and regret; it’s a loud, joyful celebration marked by costumes, feasts, and giving to others. The masks we wear on Purim mirror the central theme of the story: things are rarely what they seem on the outside. Beneath the surface of chaos, fear, and assimilation lies resilience, connection, and purpose.
              </p>
              <p className="font-medium text-indigo-950">
                Ultimately, the Torah&apos;s message of Purim is deeply empowering: even when the universe feels silent, your choices matter, your timing is never an accident, and you have the power to flip the script.
              </p>
            </div>
          </>
        )}
      </div>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="px-5 py-2 rounded-full bg-purple-100 text-purple-900 border border-purple-300 text-sm font-bold hover:bg-purple-200 transition"
        >
          {expanded ? 'Show Less ↑' : 'Read Full Essay ↓'}
        </button>
      </div>
    </section>
  );
}

export function ProudToBeJewishCard() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="max-w-2xl mx-auto bg-white/95 backdrop-blur border-t-4 border-amber-500 rounded-2xl p-6 sm:p-8 mb-8 shadow-md text-left">
      <h2
        style={{ fontFamily: 'var(--font-cinzel), serif' }}
        className="text-2xl sm:text-3xl font-extrabold text-indigo-950 mb-4 text-center"
      >
        Why Be Proud to Be Jewish? A Perspective from the Torah
      </h2>

      <div className="space-y-4 text-gray-700 leading-relaxed text-base">
        <p>
          You don’t have to be strictly observant to feel a deep sense of pride in being Jewish. When you strip away the labels and look at the Torah not just as a religious rulebook, but as the foundational story and blueprint of our people, it offers a powerful answer to why our heritage matters today.
        </p>

        {expanded && (
          <>
            <p className="font-medium text-indigo-950">
              Here is what the Torah says about who we are—and why it’s worth being proud of.
            </p>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                1. We Were Built to Question Everything
              </h3>
              <p className="mb-2">
                From the very beginning, Judaism wasn&apos;t built on blind obedience. Our story starts with Abraham challenging the status quo of his entire world—and even arguing with God over justice in Sodom. Even the name Israel (<em>Yisrael</em>) literally translates to &ldquo;one who struggles with God.&rdquo;
              </p>
              <p className="pl-3 border-l-2 border-indigo-300 text-gray-800">
                <strong>What it means for us:</strong> The Torah champions critical thinking, debate, and wrestling with tough questions. Being Jewish means belonging to a culture that values your intellect, encourages you to ask &ldquo;why,&rdquo; and refuses to accept injustice just because &ldquo;that&apos;s the way it&apos;s always been.&rdquo;
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                2. You Are Part of an Unbroken 3,000-Year Story
              </h3>
              <p className="mb-2">
                The Torah isn&apos;t just ancient history; it’s a family album. Every generation of Jews has carried this story forward through empires, exiles, and unimaginable challenges, refusing to disappear.
              </p>
                           <p className="pl-3 border-l-2 border-indigo-300 text-gray-800">
                <strong>What it means for us:</strong> You don’t need a synagogue to live out Torah values. Practicing fairness in business, showing up for a friend in need, taking a true day to unplug from work, and repairing the world (<em>Tikkun Olam</em>) are all deeply rooted in the Torah’s blueprint for a good life.
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                5. A Radical Vision of Human Dignity
              </h3>
              <p className="mb-2">
                Thousands of years ago, when ancient societies were built on rigid class systems and absolute rulers, the Torah introduced revolutionary ideas: that every single human being is created in the divine image (<em>B&apos;tzelem Elohim</em>), that no ruler is above the law, and that a society is judged by how it treats the vulnerable—the stranger, the widow, and the orphan.
              </p>
              <p className="pl-3 border-l-2 border-indigo-300 text-gray-800">
                <strong>What it means for us:</strong> Modern concepts of human rights, social justice, and universal education have deep roots in our text. Being proud to be Jewish means taking pride in a heritage that helped introduce moral responsibility to the world.
              </p>
            </div>

                       <div className="mt-4 p-4 rounded-xl bg-amber-50/80 border border-amber-300 text-indigo-950">
              <div className="font-bold text-amber-950 mb-1">The Bottom Line:</div>
              <p>
                The Torah doesn&apos;t ask you to check your brain at the door or fit into a rigid box. It reminds you that you come from a people of thinkers, survivors, and builders who have spent thousands of years trying to make the world a little bit better. That is a legacy worth claiming—on your own terms.
              </p>
            </div>
          </>
        )}
      </div>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="px-5 py-2 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-sm font-bold hover:bg-amber-200 transition"
        >
          {expanded ? 'Show Less ↑' : 'Read Full Essay ↓'}
        </button>
      </div>
    </section>
  );
}
export function WhyFastCard() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="max-w-2xl mx-auto bg-white/95 backdrop-blur border-t-4 border-indigo-600 rounded-2xl p-6 sm:p-8 mb-8 shadow-md text-left">
      <h2
        style={{ fontFamily: 'var(--font-cinzel), serif' }}
        className="text-2xl sm:text-3xl font-extrabold text-indigo-950 mb-4 text-center"
      >
        Why Fast? The Torah’s Perspective on Stepping Back
      </h2>

      <div className="space-y-4 text-gray-700 leading-relaxed text-base">
        <p>
          In modern life, we are constantly consuming—food, information, entertainment, and distractions. When the Torah introduces the concept of fasting, it isn’t about self-punishment, suffering, or earning points with the divine. Instead, it is a deliberate, radical pause designed to strip away physical distractions so you can focus entirely on what actually matters.
        </p>

        {expanded && (
          <>
            <p className="font-medium text-indigo-950">
              Think of a fast day as an intentional system reboot. By temporarily setting aside our most basic physical needs, we create space for clarity, empathy, and personal accountability.
            </p>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                1. Shifting Focus from the Physical to the Essential
              </h3>
              <p>
                Most of our daily routine revolves around maintaining our physical selves—planning meals, eating, and satisfying immediate cravings. Fasting interrupts that autopilot. When you remove the constant cycle of consumption for 25 hours, you suddenly realize how much of your mental energy goes toward physical upkeep, freeing up bandwidth to examine your values, your relationships, and the direction of your life.
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                2. Resetting Your Habits and Mindset
              </h3>
              <p>
                The Hebrew word for repentance or return is <em>Teshuvah</em>, which literally means &ldquo;returning&rdquo; to your best, most authentic self. In Jewish thought, fasting is a tool to aid this reset. Stepping away from physical comforts reminds you that you are not controlled by your impulses or routines. You have the agency to stop, evaluate your choices, and chart a new course.
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                3. Cultivating Deep Empathy
              </h3>
              <p>
                Hunger is a universal human experience, yet for many of us, it is an abstract concept. Voluntarily experiencing hunger and thirst bridges the gap between knowing that others suffer and actually feeling a fraction of that vulnerability. The prophets in the Torah explicitly warn against fasting if it doesn&apos;t lead to action: a meaningful fast must translate into feeding the hungry, supporting the vulnerable, and acting with greater kindness once the fast ends.
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                4. Collective Memory and Resilience
              </h3>
              <p>
                Beyond personal reflection, Jewish fast days are shared communal experiences. Whether it is the introspective reset of Yom Kippur or the historical remembrance of Tisha B&apos;Av, fasting connects you to millions of Jews across the globe—and across thousands of years—who have paused on the exact same day. It is a visceral way of holding onto shared history and resilience without needing a single word.
              </p>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-indigo-50/90 border border-indigo-200 text-indigo-950">
              <div className="font-bold text-indigo-950 mb-1">The Bottom Line:</div>
              <p>
                In the Torah’s view, fasting is never the end goal; it is a catalyst. You don&apos;t fast to feel bad—you fast to clear the noise, sharpen your focus, and return to the world more grounded, compassionate, and intentional than you were the day before.
              </p>
            </div>
          </>
        )}
      </div>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="px-5 py-2 rounded-full bg-indigo-100 text-indigo-950 border border-indigo-300 text-sm font-bold hover:bg-indigo-200 transition"
        >
          {expanded ? 'Show Less ↑' : 'Read Full Essay ↓'}
        </button>
      </div>
    </section>
  );
}
export function StrongerTogetherCard() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="max-w-2xl mx-auto bg-white/95 backdrop-blur border-t-4 border-rose-500 rounded-2xl p-6 sm:p-8 mb-8 shadow-md text-left">
      <h2
        style={{ fontFamily: 'var(--font-cinzel), serif' }}
        className="text-2xl sm:text-3xl font-extrabold text-indigo-950 mb-4 text-center"
      >
        Stronger Together: A Torah Perspective on Jewish Unity (Achdus)
      </h2>

      <div className="space-y-4 text-gray-700 leading-relaxed text-base">
        <p>
          When you hear the word &ldquo;unity,&rdquo; it is easy to picture everyone thinking alike, dressing alike, or agreeing on everything. In the Torah, <em>Achdus</em> (Jewish unity) means the exact opposite.
        </p>

        {expanded && (
          <>
            <p>
              Jews are famously opinionated—there is a reason the old joke says &ldquo;two Jews, three opinions.&rdquo; The Torah doesn’t ask us to erase our differences or fit into a single mold. Instead, it views the Jewish people as one giant, interconnected organism where every distinct part is essential for survival. Here is how the Torah breaks down why standing together matters, no matter how you practice or what you believe.
            </p>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                1. Unity Isn’t Uniformity
              </h3>
              <p className="mb-2">
                When the Jewish people arrived at Mount Sinai to receive the Torah, the text makes a famous grammatical shift. After describing the nation camping in the plural (&ldquo;they camped&rdquo;), it suddenly switches to the singular: &ldquo;Israel camped there&rdquo;—as one person with one heart.
              </p>
              <p className="pl-3 border-l-2 border-indigo-300 text-gray-800">
                <strong>What it means for us:</strong> They didn&apos;t suddenly adopt the same personality or background; they shared a common purpose. You don’t have to share the same politics, lifestyle, or level of observance to be part of the same family. True unity happens when different people show up for each other anyway.
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                2. One Boat, One Crew
              </h3>
              <p className="mb-2">
                A classic Talmudic teaching compares humanity—and the Jewish people—to passengers on a ship. One passenger starts drilling a hole under his own seat. When the others panic and ask what he’s doing, he replies, &ldquo;Why do you care? I&apos;m only drilling under my seat!&rdquo;
              </p>
              <p className="pl-3 border-l-2 border-indigo-300 text-gray-800">
                <strong>What it means for us:</strong> Whether we like it or not, our fates are tied together. What affects one Jew in one corner of the world eventually ripples out to affect us all. Looking out for one another isn&apos;t just a nice moral gesture; it is basic survival.
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                3. Different Parts of the Same Body
              </h3>
              <p className="mb-2">
                Jewish wisdom often compares the entire Jewish nation to a single human body. A body needs a brain, a heart, hands, and feet. If the eyes decided they didn&apos;t need the feet, the body couldn&apos;t go anywhere. If the hands refused to work with the brain, nothing would get built.
              </p>
              <p className="pl-3 border-l-2 border-indigo-300 text-gray-800">
                <strong>What it means for us:</strong> The secular tech innovator, the artist, the traditional scholar, the social activist, and the skeptic all bring vital energy to the table. We don&apos;t succeed despite our diversity—we succeed because of it.
              </p>
            </div>

            <div className="pt-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-1">
                4. The Antidote to History’s Toughest Moments
              </h3>
              <p className="mb-2">
                The Torah and Jewish history are brutally honest about what happens when we turn on each other. According to Jewish tradition, the ancient Temple in Jerusalem wasn&apos;t destroyed simply because external enemies were strong, but because <em>Sinat Chinam</em>—baseless hatred and internal division—weakened the people from the inside out. On the flip side, in the Book of Esther, when the Jewish community faced annihilation, Queen Esther’s first command wasn&apos;t to raise an army—it was &ldquo;Go, gather all the Jews.&rdquo;
              </p>
              <p className="pl-3 border-l-2 border-indigo-300 text-gray-800">
                <strong>What it means for us:</strong> History shows that outside threats rarely distinguish between secular and religious, left and right, or observant and unaffiliated. When we are divided, we are vulnerable. When we stand shoulder-to-shoulder, we are unstoppable.
              </p>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-rose-50/80 border border-rose-200 text-indigo-950">
              <div className="font-bold text-rose-950 mb-1">The Bottom Line:</div>
              <p>
                <em>Achdus</em> doesn&apos;t require you to change who you are or pretend we don&apos;t have deep disagreements. It simply asks us to remember that beneath the debates, labels, and differences, we are family. When we show up for one another, we tap into the greatest source of strength our people have ever known.
              </p>
            </div>
          </>
        )}
      </div>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="px-5 py-2 rounded-full bg-rose-100 text-rose-950 border border-rose-300 text-sm font-bold hover:bg-rose-200 transition"
        >
          {expanded ? 'Show Less ↑' : 'Read Full Essay ↓'}
        </button>
      </div>
    </section>
  );
}

