export async function runWeatherAgent() {
  const res = await fetch('https://wttr.in/Tokyo?format=j1');
  if (!res.ok) {
    throw new Error(`wttr.in fetch failed: ${res.status}`);
  }
  const data = await res.json();
  const today = data?.weather?.[0];
  const current = data?.current_condition?.[0];

  const summary = [
    `場所: Tokyo`,
    `現在気温: ${current?.temp_C ?? 'N/A'}°C`,
    `体感: ${current?.FeelsLikeC ?? 'N/A'}°C`,
    `天気: ${current?.weatherDesc?.[0]?.value ?? 'N/A'}`,
    `最高/最低: ${today?.maxtempC ?? 'N/A'}°C / ${today?.mintempC ?? 'N/A'}°C`
  ].join(' | ');

  return { summary };
}
