import type { SocialHighlight } from "@/lib/social-highlights";
import { MAX_HIGHLIGHTS, tiktokVideoId } from "@/lib/social-highlights";
import type { SocialStrip } from "@/lib/social/selection";

const videoId = "7721584082454465810";
const featured: SocialHighlight = {
  id: `tiktok-${videoId}`,
  platform: "tiktok",
  href: `https://www.tiktok.com/@safrbwai/video/${videoId}`,
  title: { ar: "فيديو مختار من سافر بوعي", en: "Featured SafrBwai video" },
  description: { ar: "شاهد المقطع من حساب سافر بوعي على تيك توك.", en: "Watch the original video on SafrBwai’s TikTok account." },
  action: { ar: "شاهد على تيك توك", en: "Watch on TikTok" },
};

// Apply after the weekly cache. An editorial pick is not a views ranking.
export function withFeaturedTikTok(strip: SocialStrip): SocialStrip {
  const matches = (item: SocialHighlight) => tiktokVideoId(item.href) === videoId;
  const first = strip.items.find(matches) ?? featured;
  return {
    source: "manual",
    items: [first, ...strip.items.filter(item => !matches(item))].slice(0, MAX_HIGHLIGHTS),
  };
}
