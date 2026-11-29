export async function getFastOfEsther2027(latitude, longitude, timezone) {
  const date = '2027-03-22';
  const url = `https://hebcal.com{latitude}&longitude=${longitude}&date=${date}`;

  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch Zmanim');

  const data = await response.json();
  const times = data.times || {};

  const formatTime = (isoString) => {
    if (!isoString) return 'N/A';
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return 'N/A';
    return d.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone || data.location?.tzid || 'UTC',
    });
  };

  const startIso = times.alotHaShachar || times.sunrise;
  const endIso = times.tzeit7083deg || times.tzeit85deg || times.sunset;

  return {
    fastStarts: formatTime(startIso),
    fastEnds: formatTime(endIso),
    locationName: data.location?.title || 'Your Location',
  };
}
