const env = process.env;
const graph = () => `https://graph.facebook.com/${env.META_GRAPH_VERSION || "v23.0"}`;
async function post(url, params) {
  const r = await fetch(url, { method: "POST", body: new URLSearchParams(params), signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error?.message || `HTTP ${r.status}`);
  return j;
}
export const configured = () => ({ facebook: !!(env.FB_PAGE_ID && env.FB_PAGE_TOKEN), instagram: !!(env.IG_USER_ID && env.IG_TOKEN) });
export async function publish(channel, { message, link, imageUrl }) {
  if (!configured()[channel]) throw new Error(`${channel} is not connected. Add its keys to .env and restart.`);
  if (channel === "facebook") {
    const auth = { access_token: env.FB_PAGE_TOKEN };
    return imageUrl
      ? post(`${graph()}/${env.FB_PAGE_ID}/photos`, { ...auth, url: imageUrl, caption: `${message}\n\n${link}` })
      : post(`${graph()}/${env.FB_PAGE_ID}/feed`, { ...auth, message, link });
  }
  if (!imageUrl) throw new Error("Instagram posts need an image.");
  const auth = { access_token: env.IG_TOKEN };
  const box = await post(`${graph()}/${env.IG_USER_ID}/media`, { ...auth, image_url: imageUrl, caption: `${message}\n\n${link}` });
  for (let i = 0; i < 10; i++) {
    const s = await (await fetch(`${graph()}/${box.id}?fields=status_code&access_token=${encodeURIComponent(env.IG_TOKEN)}`)).json();
    if (s.status_code === "FINISHED") break;
    if (s.status_code === "ERROR") throw new Error("Instagram could not process the image.");
    await new Promise(r => setTimeout(r, 3000));
  }
  return post(`${graph()}/${env.IG_USER_ID}/media_publish`, { ...auth, creation_id: box.id });
}
