import { describe, expect, it } from "vitest";
import { withFeaturedTikTok } from "./featured-tiktok";
import { tiktokPlayerUrl, tiktokVideoId } from "@/lib/social-highlights";

describe("homepage featured TikTok", () => {
  const pick = withFeaturedTikTok({source:"manual", items:[]}).items[0];
  const other = ["1","2","3","4"].map(id => ({...pick,id,href:"https://www.tiktok.com/@safrbwai/video/"+id}));

  it("links the supplied post and player even without a weekly selection", () => {
    expect(pick.href).toBe("https://www.tiktok.com/@safrbwai/video/7721584082454465810");
    expect(tiktokPlayerUrl(tiktokVideoId(pick.href)!)).toBe("https://www.tiktok.com/player/v1/7721584082454465810");
  });

  it("preserves three other picks in order without a false ranking claim", () => {
    const result = withFeaturedTikTok({source:"ranked", items:other, poolSize:18});
    expect(result).toEqual({source:"manual", items:[pick, ...other.slice(0,3)]});
  });

  it("keeps the actual platform title and avoids duplicate embeds on refresh", () => {
    const actual = {...pick,title:{ar:"عنوان المقطع",en:"Video title"}};
    const result = withFeaturedTikTok({source:"ranked", items:[other[0],actual,other[1]]});
    expect(result.items).toEqual([actual,other[0],other[1]]);
  });
});
