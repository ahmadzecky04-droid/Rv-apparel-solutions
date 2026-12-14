#!/usr/bin/env python3
"""Dependency-free quality checks for the R&V static website."""
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
PAGES = [
    "index.html",
    "privacy.html",
    "panduan-brief-produksi-denim.html",
]
REQUIRED = {
    "index.html": [
        "R&V Apparel Solutions",
        'id="transparansi"',
        'id="faq"',
        'id="rfq"',
        'name="material"',
        'name="sizeRange"',
        'name="location"',
        'name="consent" required',
        "Data tidak dikirim atau disimpan oleh server website",
        "panduan-brief-produksi-denim.html",
        "privacy.html",
    ],
    "privacy.html": [
        "Kebijakan Privasi",
        "tidak mengirim isi formulir ke server R&amp;V",
        "@rvapparelsolutions",
    ],
    "panduan-brief-produksi-denim.html": [
        "Panduan Brief Produksi",
        "melakukan pembayaran",
        "workshop mitra",
        "Siapkan brief produksi Anda",
    ],
}

class PageInspector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.duplicates = set()
        self.anchor_refs = []
        self.local_pages = []
        self.title_seen = False
        self.in_title = False
        self.title_text = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        element_id = attrs.get("id")
        if element_id:
            if element_id in self.ids:
                self.duplicates.add(element_id)
            self.ids.add(element_id)
        href = attrs.get("href", "")
        if href.startswith("#") and len(href) > 1:
            self.anchor_refs.append(href[1:])
        elif href and not re.match(r"^(https?:|mailto:|tel:|data:|javascript:)", href):
            path = href.split("#", 1)[0].split("?", 1)[0]
            if path.endswith(".html"):
                self.local_pages.append(path.lstrip("./"))
        if tag.lower() == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag.lower() == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title_text.append(data)

def fail(message):
    print("FAIL:", message)
    return False

def main():
    ok = True
    inspectors = {}
    contents = {}
    for name in PAGES:
        path = ROOT / name
        if not path.is_file():
            ok = fail(f"missing page: {name}") and ok
            continue
        content = path.read_text(encoding="utf-8")
        contents[name] = content
        for needle in REQUIRED[name]:
            if needle not in content:
                ok = fail(f"{name} is missing required content: {needle}") and ok
        inspector = PageInspector()
        inspector.feed(content)
        inspector.close()
        inspectors[name] = inspector
        if not "".join(inspector.title_text).strip():
            ok = fail(f"{name} has no page title") and ok
        if inspector.duplicates:
            ok = fail(f"{name} has duplicate IDs: {sorted(inspector.duplicates)}") and ok
        missing_anchors = sorted(set(inspector.anchor_refs) - inspector.ids)
        if missing_anchors:
            ok = fail(f"{name} has broken in-page anchors: {missing_anchors}") and ok
        for local_page in inspector.local_pages:
            if not (ROOT / local_page).is_file():
                ok = fail(f"{name} links to missing local page: {local_page}") and ok

    sitemap_path = ROOT / "sitemap.xml"
    try:
        tree = ET.parse(sitemap_path)
        locations = {
            node.text.strip()
            for node in tree.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")
            if node.text
        }
        base = "https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/"
        for page in ["", "privacy.html", "panduan-brief-produksi-denim.html"]:
            if base + page not in locations:
                ok = fail(f"sitemap.xml is missing {page or 'homepage'}") and ok
    except Exception as exc:
        ok = fail(f"sitemap.xml is invalid: {exc}") and ok

    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    if "Sitemap: https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/sitemap.xml" not in robots:
        ok = fail("robots.txt does not reference the XML sitemap") and ok

    if ok:
        print("PASS: website pages, RFQ disclosures, internal links, privacy notice and sitemap are consistent.")
        return 0
    return 1

if __name__ == "__main__":
    sys.exit(main())
