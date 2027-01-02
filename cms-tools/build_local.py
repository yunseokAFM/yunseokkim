"""build_local.py - render the Jekyll site locally with python-liquid (no Ruby needed) into _site/, for previewing.

    python cms-tools/build_local.py <site-dir> [--compare]

Pages with front matter are rendered (Liquid, site.data from _data/*.yml) and wrapped in _layouts/<layout>.html; other
files are copied, like GitHub Pages does (paths in _config.yml "exclude" and names starting with _ or . are skipped).
--compare checks every page against cms-tools/_orig/<page>.html (parsed HTML, whitespace and the search-only data-s
attribute ignored) and prints the first difference.
"""
import datetime
import difflib
import glob
import os
import re
import shutil
import sys

import yaml
from bs4 import BeautifulSoup
from liquid import Environment

ENV = Environment()


def split_fm(s):
    if not s.startswith("---"):
        return None, s
    _, fm, body = s.split("---", 2)
    return yaml.safe_load(fm) or {}, body.lstrip("\n")


def expand(site, src):
    """Jekyll's {% include file.html key=value %}, written inline because python-liquid's include has another syntax."""
    def one(m):
        body = open(os.path.join(site, "_includes", m[1]), encoding="utf8").read()
        body = re.sub(r"{%-? comment.*?endcomment -?%}\s*", "", body, flags=re.S)
        sets = "".join("{%%- assign include_%s = %s -%%}" % kv for kv in re.findall(r"(\w+)=(\S+)", m[2]))
        return sets + body.replace("include.", "include_")
    return re.sub(r"{%-?\s*include\s+(\S+)\s*(.*?)\s*-?%}", one, src)


def build(site):
    cfg = yaml.safe_load(open(os.path.join(site, "_config.yml"), encoding="utf8")) or {}
    excl = set(cfg.get("exclude", []))
    data = {os.path.splitext(os.path.basename(f))[0]: yaml.safe_load(open(f, encoding="utf8"))
            for f in glob.glob(os.path.join(site, "_data", "*.yml"))}
    site_vars = {"data": data}
    for name in (cfg.get("collections") or {}):                 # Jekyll collections: _<name>/*.md front matter
        docs = []
        for f in sorted(glob.glob(os.path.join(site, "_" + name, "*.md"))):
            fm, _ = split_fm(open(f, encoding="utf8").read())
            fm = fm or {}
            for k, v in fm.items():                              # Jekyll gives dates as Time; python-liquid needs datetime
                if isinstance(v, datetime.date) and not isinstance(v, datetime.datetime):
                    fm[k] = datetime.datetime(v.year, v.month, v.day)
            docs.append(fm)
        site_vars[name] = docs
    out = os.path.join(site, "_site")
    shutil.rmtree(out, ignore_errors=True)
    for root, dirs, files in os.walk(site):
        rel = os.path.relpath(root, site)
        top = rel.split(os.sep)[0]
        if rel != "." and (top.startswith(("_", ".")) or top in excl):
            dirs[:] = []
            continue
        for f in files:
            if rel == "." and (f.startswith(("_", ".")) or f in excl):
                continue
            src = os.path.join(root, f)
            dst = os.path.join(out, rel, f)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if f.endswith(".html"):
                fm, body = split_fm(open(src, encoding="utf8").read())
                if fm is not None:
                    ctx = {"site": site_vars, "page": fm}
                    content = ENV.parse(expand(site, body)).render(ctx)
                    layout = open(os.path.join(site, "_layouts", fm.get("layout", "default") + ".html"), encoding="utf8").read()
                    open(dst, "w", encoding="utf8").write(ENV.parse(layout).render({"content": content, **ctx}))
                    continue
            shutil.copy(src, dst)
    return out


def norm(html):
    soup = BeautifulSoup(html, "html.parser")
    for t in soup.find_all(attrs={"data-s": True}):
        del t["data-s"]
    s = str(soup)
    s = re.sub(r">\s+<", "><", s)
    return re.sub(r"\s+", " ", s)


def compare(site, out):
    ok = True
    for f in sorted(glob.glob(os.path.join(site, "cms-tools", "_orig", "*.html"))):
        name = os.path.basename(f)
        a, b = norm(open(f, encoding="utf8").read()), norm(open(os.path.join(out, name), encoding="utf8").read())
        if a == b:
            print("same     ", name)
            continue
        ok = False
        sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag != "equal":
                print("DIFFERENT", name, tag, "\n   orig:", a[max(i1 - 80, 0):i2 + 80], "\n   new :", b[max(j1 - 80, 0):j2 + 80])
                break
    return ok


if __name__ == "__main__":
    site = os.path.abspath(sys.argv[1])
    out = build(site)
    print("built", out)
    if "--compare" in sys.argv:
        sys.exit(0 if compare(site, out) else 1)
