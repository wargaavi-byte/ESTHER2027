// Pure astronomical calculation for March 22, 2027 (Fast of Esther - 13 Adar II 5787)
// Dawn (Alot HaShachar) = sun 16.1° below horizon
// Nightfall (Tzeit HaKochavim) = sun 8.5° below horizon

function calcSolarTimeUTC(latitude, longitude, zenithDeg, isSunrise) {
  // March 22, 2027 is Day of Year = 81
  const N = 81;
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;

  const lngHour = longitude / 15;
  const t = N + ((isSunrise ? 6 : 18) - lngHour) / 24;

  const M = 0.9856 * t - 3.289;
  let L = M + 1.916 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 282.634;
  L = ((L % 360) + 360) % 360;

  let RA = deg * Math.atan(0.91764 * Math.tan(L * rad));
  RA = ((RA % 360) + 360) % 360;

  const Lquadrant = Math.floor(L / 90) * 90;
  const RAquadrant = Math.floor(RA / 90) * 90;
  RA = (RA + (Lquadrant - RAquadrant)) / 15;

  const sinDec = 0.39782 * Math.sin(L * rad);
  const cosDec = Math.cos(Math.asin(sinDec));

  const cosH =
    (Math.cos(zenithDeg * rad) - sinDec * Math.sin(latitude * rad)) /
    (cosDec * Math.cos(latitude * rad));

  if (cosH > 1 || cosH < -1) return null;

  let H = isSunrise ? 360 - deg * Math.acos(cosH) : deg * Math.acos(cosH);
  H = H / 15;

  const T = H + RA - 0.06571 * t - 6.622;
  let UT = T - lngHour;
  UT = ((UT % 24) + 24) % 24;

  const hours = Math.floor(UT);
  const minutes = Math.round((UT - hours) * 60);
  return new Date(Date.UTC(2027, 2, 22, hours, minutes, 0));
}

export async function getFastOfEsther2027(latitude, longitude, timezone) {
  const dawnDate = calcSolarTimeUTC(latitude, longitude, 106.1, true);
  const nightfallDate = calcSolarTimeUTC(latitude, longitude, 98.5, false);

  const formatLocal = (dateObj) => {
    if (!dateObj || isNaN(dateObj.getTime())) return 'N/A';
    try {
      return dateObj.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
    } catch {
      return dateObj.toUTCString().slice(17, 22) + ' UTC';
    }
  };

  const startFormatted = formatLocal(dawnDate);
  const endFormatted = formatLocal(nightfallDate);

  return {
    fastStarts: startFormatted,
    fastEnds: endFormatted,
    starts: startFormatted,
    ends: endFormatted,
    locationName: 'Your Local Area',
  };
}
