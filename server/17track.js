const BASE = "https://api.17track.net/track/v2.4";
export async function call17(path, body) {
  if (!process.env.TRACK17_API_KEY) throw new Error("Missing TRACK17_API_KEY on the server.");
  const r = await fetch(`${BASE}/${path}`, {method:"POST",headers:{"17token":process.env.TRACK17_API_KEY,"Content-Type":"application/json"},body:JSON.stringify(body)});
  const data = await r.json();
  if (!r.ok || data.code !== 0) throw new Error(data.msg || `17TRACK API error (${r.status})`);
  return data;
}
export async function registerNumber(number) { return call17("register", [{number, lang:"en"}]); }
export async function queryNumbers(numbers) { return call17("gettrackinfo", numbers.map(number=>({number}))); }
