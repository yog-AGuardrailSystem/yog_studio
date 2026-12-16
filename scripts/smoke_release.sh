#!/usr/bin/env bash
# Run the downloaded yogc package for THIS machine and check it really works. CI's release-smoke job calls this on Linux,
# Windows (Git Bash), macOS Apple Silicon and macOS Intel, with DIR = the folder of files the Docker image built.
#   scripts/smoke_release.sh DIR
# Checks: --version, validate, ALLOW/DENY/REQUIRE_APPROVAL exit codes 0/3/4, a compile error exits 1, check-json, obligations.
set -euo pipefail
DIR=$(cd "${1:?usage: smoke_release.sh DIR}" && pwd)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
fail() { echo "FAIL: $*" >&2; exit 1; }

case "$(uname -s)" in
  Linux*)  pkg=$(ls "$DIR"/yog-*-linux-x64.tar.gz) ;;
  Darwin*) case "$(uname -m)" in arm64) pkg=$(ls "$DIR"/yog-*-macos-arm64.tar.gz) ;; *) pkg=$(ls "$DIR"/yog-*-macos-x64.tar.gz) ;; esac ;;
  MINGW*|MSYS*|CYGWIN*) pkg=$(ls "$DIR"/yog-*-windows-x64.zip) ;;
  *) fail "unknown OS $(uname -s)" ;;
esac
echo "package: $(basename "$pkg")"
VER=$(basename "$pkg" | sed 's/^yog-\([0-9.]*\)-.*/\1/')
if [[ "$pkg" == *.zip ]]; then
  if command -v unzip >/dev/null; then (cd "$WORK" && unzip -q "$pkg")
  else powershell.exe -NoProfile -Command "Expand-Archive -LiteralPath '$(cygpath -w "$pkg")' -DestinationPath '$(cygpath -w "$WORK")'"; fi
else
  tar -xzf "$pkg" -C "$WORK"
fi
base=$(basename "$pkg"); base=${base%.tar.gz}; base=${base%.zip}
BIN="$WORK/$base/yogc"; [ -f "$BIN.exe" ] && BIN="$BIN.exe"
[ -f "$BIN" ] || fail "no yogc in the package"
for f in README.txt policy.yog; do [ -f "$WORK/$base/$f" ] || fail "package has no $f"; done
ls "$WORK/$base" | grep -q '^LICENSE' || fail "package has no LICENSE"
ls "$WORK/$base" | grep -q '^NOTICE' || fail "package has no NOTICE"

if [ "$(uname -s)" = Darwin ]; then
  file "$BIN"
  if [ "$(uname -m)" = arm64 ]; then codesign -v "$BIN" || fail "arm64 binary is not validly signed (Apple Silicon refuses it)"; fi
fi

# expect EXIT CMD...: run and compare the exit code
expect() { local want=$1; shift; set +e; "$@" > "$WORK/out.txt" 2>&1; local rc=$?; set -e
  [ "$rc" = "$want" ] || { cat "$WORK/out.txt"; fail "$* exited $rc, expected $want"; }; }

"$BIN" --version | tee "$WORK/v.txt"
grep -q "$VER" "$WORK/v.txt" || fail "--version does not say $VER"

P="$WORK/$base/policy.yog"
expect 0 "$BIN" validate "$P"
expect 0 "$BIN" check "$P" alice can_delete database_1
grep -q '^ALLOW|' "$WORK/out.txt" || fail "alice should be ALLOWED"
expect 3 "$BIN" check "$P" bob can_delete database_1

cat > "$WORK/v2.yog" <<'YOG'
version 2
input arg(text, any)

allow run_tool(Agent, shell):
    arg("command", C)
    starts_with(C, "ls ")
    obligation audit("shell", C)

require_approval run_tool(Agent, shell):
    arg("command", C)
    contains(C, "rm ")

deny run_tool(Agent, shell):
    arg("command", C)
    contains(C, "rm -rf /")
YOG
expect 0 "$BIN" validate "$WORK/v2.yog"
req() { printf '{"actor":"agent","action":"run_tool","resource":"shell","args":{"command":"%s"}}' "$1" > "$WORK/req.json"; }
req "ls -la";       expect 0 "$BIN" check-json "$WORK/v2.yog" "$WORK/req.json"
grep -q '"decision":"ALLOW"' "$WORK/out.txt" || fail "check-json should say ALLOW"
grep -q '"name":"audit"' "$WORK/out.txt" || fail "the audit obligation is missing"
req "rm notes.txt"; expect 4 "$BIN" check-json "$WORK/v2.yog" "$WORK/req.json"
req "rm -rf /";     expect 3 "$BIN" check-json "$WORK/v2.yog" "$WORK/req.json"

printf 'fact role(Alice, admin)\n' > "$WORK/bad.yog"
expect 1 "$BIN" validate "$WORK/bad.yog"

echo "OK: $(basename "$pkg") works on $(uname -s) $(uname -m)"
