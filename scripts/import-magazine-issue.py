"""Import the reviewed magazine HTML into web article data.

Usage: python scripts/import-magazine-issue.py path/to/issue.html
Requires lxml. The original HTML remains the edition archive; this output is
the searchable reading format. Review the generated copy before publication.
"""

import base64
import argparse
import json
import re
from pathlib import Path

from lxml import etree, html


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_GROUPS = [
    ("travel-calendar-2027", [4, 5, 6]),
    ("mauritius-beyond-beaches", [7, 8]),
    ("maldives-or-mauritius", [9]),
    ("three-trip-styles", [10]),
    ("hotel-photo-check", [11]),
    ("family-room-check", [12]),
    ("villa-privacy", [13]),
    ("compare-total-cost", [14]),
    ("three-experiences", [15]),
    ("europe-entry-updates", [16]),
    ("before-you-pay", [17]),
]
ALLOWED_TAGS = {"a", "aside", "b", "bdi", "div", "figcaption", "figure", "h3", "img", "input", "label", "li", "ol", "p", "span", "strong", "table", "tbody", "td", "th", "thead", "tr", "ul"}
ALLOWED_CLASSES = {"body", "season-grid", "season", "month-list", "month", "two", "steps", "step", "stepnum", "cards", "card", "note", "fine", "refs", "photo", "real-photo", "budget", "pricehero", "intro-band", "pull", "smallpull", "news", "status", "live", "checklist", "qa"}


def clean(node, assets, slug):
    for child in list(node):
        if not isinstance(child.tag, str):
            node.remove(child)
            continue
        if child.tag not in ALLOWED_TAGS:
            raise ValueError(f"Unexpected tag: {child.tag}")
        attributes = dict(child.attrib)
        child.attrib.clear()
        classes = " ".join(c for c in attributes.get("class", "").split() if c in ALLOWED_CLASSES)
        if classes:
            child.set("class", classes)
        if child.tag == "a":
            href = attributes.get("href", "")
            if href.startswith("#source") and href[7:].isdigit():
                child.set("href", f"/magazine/{slug}{href}")
            elif href.startswith("https://"):
                child.set("href", href)
            else:
                raise ValueError(f"Unexpected link: {href}")
        if child.tag == "img":
            src = attributes.get("src", "")
            if not src.startswith("data:image/jpeg;base64,"):
                raise ValueError("Unexpected image source")
            image_name = f"article-{len(assets) + 1}.jpg"
            assets.append((image_name, base64.b64decode(src.split(",", 1)[1], validate=True)))
            child.set("src", f"/magazine/{slug}/{image_name}")
            child.set("alt", attributes.get("alt", ""))
            child.set("loading", "lazy")
        if child.tag == "input":
            if attributes.get("type") != "checkbox":
                raise ValueError("Unexpected input")
            child.set("type", "checkbox")
        if child.tag == "bdi" and attributes.get("dir") == "ltr":
            child.set("dir", "ltr")
        clean(child, assets, slug)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--slug", default="2027-01", help="Issue YYYY-MM")
    parser.add_argument("--group-map", type=Path, help='JSON list of [article-slug, [page numbers]]')
    args = parser.parse_args()
    if not re.fullmatch(r"\d{4}-\d{2}", args.slug):
        parser.error("--slug must be YYYY-MM")
    groups = json.loads(args.group_map.read_text()) if args.group_map else DEFAULT_GROUPS
    if not groups or any(not isinstance(pages, list) or not pages for _, pages in groups):
        parser.error("--group-map must contain nonempty page lists")
    source = args.source
    document = html.parse(str(source))
    assets = []
    articles = []
    for slug, pages in groups:
        sections = []
        for number in pages:
            matches = document.xpath(f'//section[@id="p{number}"]')
            if len(matches) != 1:
                raise ValueError(f"Missing or duplicate page {number}")
            page = matches[0]
            heading = page.xpath('./h2')
            dek = page.xpath('./p[contains(concat(" ",normalize-space(@class)," ")," dek ")]')
            body = page.xpath('./div[contains(concat(" ",normalize-space(@class)," ")," body ")]')
            if len(heading) != 1 or len(dek) != 1 or len(body) != 1:
                raise ValueError(f"Incomplete page {number}")
            body = body[0]
            clean(body, assets, args.slug)
            sections.append({
                "heading": " ".join(heading[0].itertext()).strip(),
                "intro": " ".join(dek[0].itertext()).strip(),
                "html": "".join(etree.tostring(child, encoding="unicode", method="html") for child in body),
            })
        articles.append({"slug": slug, "pages": pages, "sections": sections})

    sources = []
    for item in document.xpath('//section[@id="p18"]//ol[contains(@class,"sources")]/li'):
        link = item.xpath('./a')
        if len(link) != 1 or not link[0].get("href", "").startswith("https://"):
            raise ValueError("Unexpected source entry")
        sources.append({"id": item.get("id"), "name": " ".join(link[0].itertext()).strip(), "url": link[0].get("href")})
    if not sources or len(articles) != len(groups):
        raise ValueError("Issue inventory changed; review the importer")

    out = ROOT / f"src/lib/magazine/issue-{args.slug}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"articles": articles, "sources": sources}, ensure_ascii=False, indent=2) + "\n")
    asset_dir = ROOT / f"public/magazine/{args.slug}"
    asset_dir.mkdir(parents=True, exist_ok=True)
    for name, data in assets:
        (asset_dir / name).write_bytes(data)
    print(f"Imported {len(articles)} articles, {len(sources)} sources, {len(assets)} images")


if __name__ == "__main__":
    main()
