#!/usr/bin/env python3
"""Build the Markdown files that agents read.

Writes a Markdown mirror next to every page (index.md, work/maillead.md, ...)
and llms-full.txt, the whole site in one file. The HTML pages stay the source
of truth: after you change a page, run this from the repo root and commit what
it writes.

    python3 scripts/build-agent-files.py

Standard library only. No build step runs on GitHub Pages, so the output is
committed.
"""

from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin

SITE = "https://kennethjohnsontech.github.io/"
ROOT = Path(__file__).resolve().parent.parent

# Order matters: llms-full.txt follows it.
PAGES = [
    "index.html",
    "work.html",
    "work/maillead.html",
    "work/lazyleadz.html",
    "work/leadquest.html",
    "work/slack-reimagined.html",
    "writing.html",
    "writing/i-bought-a-micro-saas.html",
    "writing/how-to-almost-fully-automate-a-b2b-newsletter.html",
]

# Pages llms-full.txt leaves out because other pages repeat everything on them.
FULL_SKIP = {"work.html", "writing.html"}

# Plain-text files appended to a page's section in llms-full.txt.
APPENDICES = {
    "work/slack-reimagined.html": "media/slack-reimagined-transcript.txt",
}

# Elements dropped with everything inside them.
SKIP_TAGS = {"script", "style", "nav", "form", "template", "noscript", "svg", "button"}
SKIP_CLASSES = {"win-bar", "desk-icons", "address", "details-head", "hint", "back-link", "detail-link", "signature"}
SKIP_IDS = {"terminal", "bin"}

LIST_ITEM = re.compile(r"^\s*(-|\d+\.) ")
BLOCK_TAGS = {"p", "h1", "h2", "h3", "h4", "li", "figcaption", "tr", "blockquote"}
VOID_TAGS = {"br", "img", "hr", "source", "track", "meta", "link", "input"}


def collapse(text: str) -> str:
    return re.sub(r"[ \t\r\n ]+", " ", text).strip()


class PageToMarkdown(HTMLParser):
    """Turns the <main> of one page into Markdown."""

    def __init__(self, page_url: str):
        super().__init__(convert_charrefs=True)
        self.page_url = page_url
        self.title = ""
        self.description = ""
        self.canonical = page_url
        self._in_title = False
        self._in_main = 0  # depth inside <main>
        self._skip = 0  # depth inside a skipped element
        self._stack: list[tuple[str, bool]] = []  # (tag, opened a skip)
        self.blocks: list[str] = []
        self._buf: list[str] | None = None
        self._block_tag = ""
        self._links: list[tuple[int, str]] = []
        self._list_stack: list[list] = []  # ["ul"|"ol", counter]
        self._table: list[list[str]] | None = None
        self._row: list[str] | None = None
        self._cell: list[str] | None = None
        self._meta_line = False

    # ---------- helpers ----------
    def _abs(self, href: str) -> str:
        return urljoin(self.page_url, href)

    def _emit(self, text: str) -> None:
        if self._cell is not None:
            self._cell.append(text)
        elif self._buf is not None:
            self._buf.append(text)
        elif text.strip():
            # Loose text inside <main> with no block around it.
            self._buf = [text]
            self._block_tag = "p"

    def _start_block(self, tag: str) -> None:
        self._flush()
        self._buf = []
        self._block_tag = tag

    def _flush(self) -> None:
        if self._buf is None:
            return
        text = collapse("".join(self._buf))
        tag = self._block_tag
        self._buf = None
        if not text:
            return
        if tag in ("h1", "h2", "h3", "h4"):
            text = "#" * int(tag[1]) + " " + text
        elif tag == "li":
            depth = max(0, len(self._list_stack) - 1)
            kind = self._list_stack[-1] if self._list_stack else ["ul", 0]
            if kind[0] == "ol":
                kind[1] += 1
                bullet = f"{kind[1]}."
            else:
                bullet = "-"
            text = "  " * depth + f"{bullet} {text}"
        elif tag == "figcaption":
            text = f"*{text}*"
        elif tag == "blockquote":
            text = f"> {text}"
        self.blocks.append(text)

    # ---------- parser hooks ----------
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in VOID_TAGS:
            self._void(tag, a)
            return
        classes = set((a.get("class") or "").split())
        skip = (
            self._skip > 0
            or tag in SKIP_TAGS
            or a.get("aria-hidden") == "true"
            or classes & SKIP_CLASSES
            or a.get("id") in SKIP_IDS
        )
        opened_skip = skip and self._skip == 0
        if skip:
            self._skip += 1
        self._stack.append((tag, opened_skip))

        if tag == "title":
            self._in_title = True
        if tag == "main":
            self._in_main += 1
        if self._skip or not self._in_main:
            return

        if tag in ("ul", "ol"):
            self._flush()
            self._list_stack.append([tag, 0])
        elif tag == "table":
            self._flush()
            self._table = []
        elif tag == "tr" and self._table is not None:
            self._row = []
        elif tag in ("td", "th") and self._row is not None:
            self._cell = []
        elif tag in BLOCK_TAGS:
            self._start_block(tag)
            self._meta_line = "work-meta" in classes
        elif tag == "a":
            href = a.get("href")
            if href and not href.startswith("#"):
                self._emit("[")
                self._links.append((len(self._stack), self._abs(href)))
        elif tag in ("strong", "b") and not self._meta_line:
            self._emit("**")
        elif tag in ("em", "i"):
            self._emit("*")
        elif tag == "code":
            self._emit("`")
        elif tag == "small":
            self._emit(" (")
        elif tag == "span" and self._meta_line:
            self._emit(" ")
        elif tag == "iframe" and a.get("src"):
            self._flush()
            self.blocks.append(f"[{a.get('title') or 'Embedded page'}]({self._abs(a['src'])})")
        elif tag == "video":
            self._flush()
            label = a.get("aria-label") or "Video"
            self.blocks.append(f"Video: {label}")
        elif tag in ("section", "article", "div", "header", "figure"):
            self._flush()

    def _void(self, tag, a):
        if self._skip or not self._in_main:
            if tag == "meta" and a.get("name") == "description":
                self.description = a.get("content", "")
            if tag == "link" and a.get("rel") == "canonical":
                self.canonical = a.get("href", self.page_url)
            return
        if set((a.get("class") or "").split()) & SKIP_CLASSES or a.get("aria-hidden") == "true":
            return
        if tag == "br":
            self._emit(" ")
        elif tag == "img" and a.get("alt"):
            self._flush()
            self.blocks.append(f"![{a['alt']}]({self._abs(a.get('src', ''))})")

    def handle_endtag(self, tag):
        if tag in VOID_TAGS:
            return
        # Pop to the matching tag; tolerate sloppy nesting.
        while self._stack:
            open_tag, opened_skip = self._stack.pop()
            depth = len(self._stack) + 1
            self._close(open_tag, depth)
            if opened_skip or self._skip:
                self._skip -= 1
            if open_tag == tag:
                break

    def _close(self, tag, depth):
        if tag == "title":
            self._in_title = False
        if tag == "main":
            self._flush()
            self._in_main -= 1
        if self._skip or not self._in_main:
            return
        if tag in ("ul", "ol"):
            self._flush()
            if self._list_stack:
                self._list_stack.pop()
        elif tag in ("td", "th") and self._cell is not None and self._row is not None:
            self._row.append(collapse("".join(self._cell)).replace("|", "\\|"))
            self._cell = None
        elif tag == "tr" and self._row is not None and self._table is not None:
            self._table.append(self._row)
            self._row = None
        elif tag == "table" and self._table is not None:
            self._table_out()
        elif tag in BLOCK_TAGS:
            self._flush()
            self._meta_line = False
        elif tag == "a" and self._links and self._links[-1][0] == depth:
            _, href = self._links.pop()
            self._emit(f"]({href})")
        elif tag in ("strong", "b") and not self._meta_line:
            self._emit("**")
        elif tag in ("em", "i"):
            self._emit("*")
        elif tag == "code":
            self._emit("`")
        elif tag == "small":
            self._emit(")")
        elif tag == "span" and self._meta_line:
            self._emit(" ")
        elif tag in ("section", "article", "div", "header", "figure"):
            self._flush()

    def _table_out(self):
        rows = [r for r in self._table if r]
        self._table = None
        if not rows:
            return
        width = max(len(r) for r in rows)
        rows = [r + [""] * (width - len(r)) for r in rows]
        lines = ["| " + " | ".join(rows[0]) + " |", "|" + "---|" * width]
        lines += ["| " + " | ".join(r) + " |" for r in rows[1:]]
        self.blocks.append("\n".join(lines))

    def handle_data(self, data):
        if self._in_title:
            self.title += data
            return
        if self._skip or not self._in_main:
            return
        self._emit(data)


def tidy(text: str) -> str:
    text = re.sub(r"\[\s+", "[", text)
    text = re.sub(r"\s+\]", "]", text)
    text = re.sub(r"\*\*\s+([^*]+?)\s*\*\*", r"**\1**", text)
    text = re.sub(r" \( ", " (", text)
    text = re.sub(r" +\)", ")", text)
    text = re.sub(r" {2,}", " ", text)
    return text


def convert(rel: str) -> tuple[PageToMarkdown, str]:
    url = SITE if rel == "index.html" else SITE + rel
    parser = PageToMarkdown(url)
    parser.feed((ROOT / rel).read_text(encoding="utf-8"))
    parser.close()
    blocks = [b if b.startswith("|") else tidy(b) for b in parser.blocks]
    body = ""
    for i, block in enumerate(blocks):
        if i:
            # Keep list items of one list together.
            tight = LIST_ITEM.match(block) and LIST_ITEM.match(blocks[i - 1])
            body += "\n" if tight else "\n\n"
        body += block
    return parser, body


def mirror_path(rel: str) -> Path:
    return ROOT / (rel[: -len(".html")] + ".md")


def main() -> int:
    full_sections = []
    for rel in PAGES:
        page, body = convert(rel)
        title = collapse(page.title)
        meta = {"title": title, "canonical": page.canonical, "author": "Ken Johnson"}
        if page.description:
            meta["description"] = page.description
        # A JSON string is a valid YAML double-quoted scalar, so values with
        # ": " or quotes in them still parse.
        front = ["---"] + [f"{k}: {json.dumps(v, ensure_ascii=False)}" for k, v in meta.items()] + ["---"]
        mirror = "\n".join(front) + "\n\n" + body + "\n"
        mirror_path(rel).write_text(mirror, encoding="utf-8")
        print(f"wrote {mirror_path(rel).relative_to(ROOT)}")

        if rel in FULL_SKIP:
            continue
        section = f"<!-- Source: {page.canonical} -->\n\n{body}"
        if rel in APPENDICES:
            extra = (ROOT / APPENDICES[rel]).read_text(encoding="utf-8").strip()
            section += f"\n\n### Video transcript\n\nSource: {SITE}{APPENDICES[rel]}\n\n```text\n{extra}\n```"
        full_sections.append(section)

    llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
    m = re.search(r"^> (.+)$", llms, re.M)
    summary = m.group(1) if m else ""
    header = (
        "# Ken Johnson Portfolio: full text\n\n"
        f"> {summary}\n\n"
        "This file holds the full text of every page on "
        f"{SITE} in one place: the homepage biography, all four case studies, and the essays "
        "hosted on the site, followed by the Slack Reimagined video transcript. "
        f"The shorter index is {SITE}llms.txt. Each page also has a Markdown copy at the same "
        "path with .md in place of .html.\n\n"
        "Historical financial figures are approximate work-record accounts, not independently "
        "audited results. Revenue figures are 12-month totals, not sale prices or profit.\n\n"
        "Contact: LinkedIn is the best way to reach Ken: https://www.linkedin.com/in/kennethdjohnson/"
    )
    out = header + "\n\n---\n\n" + "\n\n---\n\n".join(full_sections) + "\n"
    (ROOT / "llms-full.txt").write_text(out, encoding="utf-8")
    print(f"wrote llms-full.txt ({len(out):,} chars)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
