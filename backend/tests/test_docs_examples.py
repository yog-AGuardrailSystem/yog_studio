"""The docs at /docs are tested like code (frontend/src/docs/content/**.md).

- Every ```yog block compiles, unless it is marked ```yog error=<code>, in which case it must fail with that diagnostic code.
- Expected results written as comments inside a block must hold:
      # alice can_delete database_1 -> ALLOW
      # bob can_delete database_1 | role(bob, admin); env(prod) -> DENY        (context facts after |, split on ;)
      # {"actor": "a", "action": "run_tool", "resource": "x", "args": {...}} -> REQUIRE_APPROVAL   (a JSON request)
  The decision is ALLOW, DENY, REQUIRE_APPROVAL or ERROR (an evaluation error, which callers treat as DENY).
- They hold on the Python reference engine always, and on the real C `yogc` (exact exit codes 0/3/4) when it is available.
- Every page listed in docs/nav.ts has a file and every file is listed; every internal link points at a page (and heading)
  that exists, or at a real route of the app.
"""
import json
import re
import subprocess
import sys

import pytest

from app.core.config import REPO_ROOT
from app.engine.python_prototype import PythonPrototypeAdapter

DOCS = REPO_ROOT / "frontend" / "src" / "docs"
CONTENT = DOCS / "content"
sys.path.insert(0, str(REPO_ROOT / "engine"))
import yog_ref  # noqa: E402

FENCE = re.compile(r"^```(\S*)[ \t]*(.*?)\n(.*?)^```[ \t]*$", re.M | re.S)
EXPECT = re.compile(r"^\s*#\s*(?P<req>.+?)\s*->\s*(?P<want>ALLOW|DENY|REQUIRE_APPROVAL|ERROR)\s*$")
EXIT = {0: "ALLOW", 3: "DENY", 4: "REQUIRE_APPROVAL"}


def _pages():
    return sorted(CONTENT.rglob("*.md"))


def _blocks():
    out = []
    for path in _pages():
        text = path.read_text(encoding="utf-8")
        for m in FENCE.finditer(text):
            if m.group(1) == "yog":
                line = text[:m.start()].count("\n") + 1
                out.append(pytest.param(m.group(3), m.group(2), id=f"{path.relative_to(CONTENT).as_posix()}:{line}"))
    return out


BLOCKS = _blocks()


def _expectations(src: str):
    for raw in src.splitlines():
        m = EXPECT.match(raw)
        if not m:
            continue
        req = m.group("req").strip()
        if req.startswith("{"):
            yield ("json", json.loads(req), m.group("want"))
        else:
            head, _, ctx = req.partition("|")
            parts = head.split()
            if len(parts) != 3:
                continue                                    # an ordinary comment that happens to contain "->"
            facts = [c.strip() for c in ctx.split(";") if c.strip()]
            yield ("text", (parts[0], parts[1], parts[2], facts), m.group("want"))


def _ref_decision(src: str, kind: str, req) -> str:
    engine = yog_ref.Engine(yog_ref.Parser(yog_ref.tokenize(src)).parse())
    if kind == "json":
        res = yog_ref.check_json(engine, req)
        return "ERROR" if "error" in res else res["decision"]
    actor, action, resource, facts = req
    atoms = [f.head if hasattr(f, "head") else f for f in
             yog_ref.Parser(yog_ref.tokenize("\n".join("fact " + f for f in facts))).parse().facts] if facts else []
    try:
        return engine.check(actor, action, resource, atoms)["decision"]
    except yog_ref.YogError:
        return "ERROR"


def test_the_docs_have_yog_examples():
    assert len(BLOCKS) >= 80, f"only {len(BLOCKS)} yog examples found under {CONTENT}"


@pytest.mark.parametrize("src,meta", BLOCKS)
def test_example_compiles_or_fails_as_stated(src, meta):
    info = PythonPrototypeAdapter().compile_info(src)
    want = re.search(r"error=([a-z_]+)", meta)
    if want:
        assert not info.ok, "marked as an error example, but it compiles"
        assert info.diagnostics and info.diagnostics[0].code == want.group(1), \
            f"expected {want.group(1)}, got {[(d.code, d.message) for d in info.diagnostics]}"
    else:
        assert info.ok, [(d.code, d.message) for d in info.diagnostics]


@pytest.mark.parametrize("src,meta", BLOCKS)
def test_expected_results_hold_on_the_reference_engine(src, meta):
    if "error=" in meta:
        return
    for kind, req, want in _expectations(src):
        assert _ref_decision(src, kind, req) == want, f"{req} should be {want}"


def _yogc():
    from app.engine.c_engine import CEngineAdapter, find_tool
    return find_tool("yogc") if CEngineAdapter.available() else None


@pytest.mark.parametrize("src,meta", BLOCKS)
def test_examples_agree_on_the_c_engine(src, meta, tmp_path):
    yogc = _yogc()
    if yogc is None:
        pytest.skip("no C engine here (CI runs this with YOG_REQUIRE_C=1)")
    policy = tmp_path / "p.yog"
    policy.write_text(src, encoding="utf-8")
    v = subprocess.run([str(yogc), "validate", str(policy)], capture_output=True, timeout=30)
    if "error=" in meta:
        assert v.returncode == 1, "the C engine compiled an example the docs say is an error"
        return
    assert v.returncode == 0, v.stderr.decode(errors="replace")
    for kind, req, want in _expectations(src):
        if kind == "json":
            p = subprocess.run([str(yogc), "check-json", str(policy), "-"], input=json.dumps(req).encode(),
                               capture_output=True, timeout=30)
            got = "ERROR" if b'"error"' in p.stdout[:20] else EXIT.get(p.returncode, f"exit {p.returncode}")
        else:
            actor, action, resource, facts = req
            cmd = [str(yogc), "check", str(policy), actor, action, resource]
            if facts:
                cmd += ["--context", "; ".join("fact " + f for f in facts)]
            p = subprocess.run(cmd, capture_output=True, timeout=30)
            got = "ERROR" if p.returncode == 2 else EXIT.get(p.returncode, f"exit {p.returncode}")
        assert got == want, f"{req}: C engine says {got}, docs say {want} ({p.stdout[:200]!r} {p.stderr[:200]!r})"


# ------------------------------------------------------------------ pages and links
def _nav_pages() -> list[str]:
    nav = (DOCS / "nav.ts").read_text(encoding="utf-8")
    out, section = [], None
    for m in re.finditer(r"slug: '([a-z0-9-]+)', title: '[^']*', (pages|summary)", nav):
        if m.group(2) == "pages":
            section = m.group(1)
        else:
            out.append(f"{section}/{m.group(1)}")
    return out


def _slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9 _-]", "", text.lower().replace("`", "")).strip()
    return re.sub(r"-+", "-", re.sub(r"[\s_]+", "-", s))


def _anchors(md: str) -> set[str]:
    body = FENCE.sub("", md)
    seen: dict[str, int] = {}
    out = set()
    for m in re.finditer(r"^#{1,4}\s+(.*)$", body, re.M):
        text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", m.group(1))
        text = re.sub(r"\*\*?", "", text).strip()
        base = _slugify(text)
        n = seen.get(base, 0)
        seen[base] = n + 1
        out.add(base if n == 0 else f"{base}-{n + 1}")
    return out


def test_every_nav_page_has_a_file_and_every_file_is_in_the_nav():
    listed = _nav_pages()
    files = [p.relative_to(CONTENT).with_suffix("").as_posix() for p in _pages()]
    assert len(listed) >= 40
    assert sorted(listed) == sorted(files), {"missing files": set(listed) - set(files), "unlisted": set(files) - set(listed)}


def test_every_page_starts_with_one_title():
    for p in _pages():
        text = p.read_text(encoding="utf-8")
        assert text.startswith("# "), f"{p.name} must start with a '# Title' line"
        assert len(re.findall(r"^# ", FENCE.sub("", text), re.M)) == 1, f"{p.name} has more than one '# ' title"


def test_internal_links_resolve():
    routes = set(re.findall(r'path="([^"*:]+)"', (REPO_ROOT / "frontend" / "src" / "App.tsx").read_text(encoding="utf-8")))
    anchors = {p.relative_to(CONTENT).with_suffix("").as_posix(): _anchors(p.read_text(encoding="utf-8")) for p in _pages()}
    bad = []
    for p in _pages():
        here = p.relative_to(CONTENT).with_suffix("").as_posix()
        for href in re.findall(r"\]\((/[^)\s]*|#[^)\s]*)\)", FENCE.sub("", p.read_text(encoding="utf-8"))):
            path, _, frag = href.partition("#")
            if not path:
                target = here
            elif path.startswith("/docs/"):
                target = path[len("/docs/"):].rstrip("/")
                if target not in anchors:
                    bad.append(f"{here}: {href} (no such page)")
                    continue
            elif path == "/docs":
                continue
            else:
                if path not in routes and not path.startswith("/api/"):
                    bad.append(f"{here}: {href} (no such route)")
                continue
            if frag and frag not in anchors[target]:
                bad.append(f"{here}: {href} (no heading #{frag})")
    assert not bad, "\n".join(bad)
