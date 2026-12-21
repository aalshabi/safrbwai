import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AuthorPage, { metadata } from "./page";

describe("author profile", () => {
  it("matches visible identity without claiming review or credentials", () => {
    const doc = new DOMParser().parseFromString(renderToStaticMarkup(<AuthorPage />), "text/html");
    const data = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(data["@type"]).toBe("ProfilePage");
    for (const agency of ["سكاي العالمية", "Sky Global", "skysglobal", "wa.me/"]) {
      expect(doc.body.textContent).not.toContain(agency);
    }
    expect(data.mainEntity.name).toBe(doc.querySelector("h1")!.textContent);
    expect(doc.body.textContent).toContain(data.mainEntity.description);
    expect(Object.keys(data.mainEntity).sort()).toEqual(["@id", "@type", "description", "name", "url"]);
    expect(data.url).toMatch(/\/authors\/abdullah-alshabi$/);
    expect(metadata.alternates?.canonical).toBe("/authors/abdullah-alshabi");
  });
});
