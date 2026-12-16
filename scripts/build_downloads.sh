#!/usr/bin/env bash
# Build the downloadable yogc packages from the vendored engine (engine/c_front) into OUT_DIR. VER is the engine release
# (the `version:` line of engine/c_front/VERSION, e.g. 1.0.0):
#   yog-VER-setup-windows-x64.exe   Windows installer (NSIS, per-user, adds yogc to PATH)
#   yog-VER-windows-x64.zip         the same files without an installer
#   yog-VER-linux-x64.tar.gz        static Linux build + install.sh
#   yog-VER-macos-arm64.tar.gz      macOS, Apple Silicon (11+), ad-hoc signed by the linker
#   yog-VER-macos-x64.tar.gz        macOS, Intel (10.15+)
#   SHA256SUMS.txt, manifest.json
# Needs: gcc, x86_64-w64-mingw32-gcc, zig (macOS cross-compiler), makensis, zip, tar, sha256sum. The Dockerfile's `dist`
# stage installs all of them (zig pinned by version and SHA-256). CI's release-smoke job runs every package on a real
# Linux, Windows, Apple Silicon and Intel Mac machine.
set -euo pipefail

OUT=${1:?usage: build_downloads.sh OUT_DIR}
ROOT=$(cd "$(dirname "$0")/.." && pwd)
C="$ROOT/engine/c_front"
PKG="$ROOT/packaging"
COMMIT=$(tr -d '\r' < "$C/VERSION" | sed -n 's/^commit:[[:space:]]*\([0-9a-f]\{7\}\).*/\1/p')
VER=$(tr -d '\r' < "$C/VERSION" | sed -n 's/^version:[[:space:]]*\([0-9][0-9.]*\).*/\1/p')
[ -n "$COMMIT" ] || { echo "no commit in $C/VERSION" >&2; exit 1; }
[ -n "$VER" ] || { echo "no version in $C/VERSION" >&2; exit 1; }
SRCS="$(tr -d '\r' < "$C/SOURCES" | tr '\n' ' ') tools/yogc.c"      # engine/c_front/SOURCES: the one list of library files
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
N="yog-$VER"
WIN="$WORK/$N-windows-x64"
LIN="$WORK/$N-linux-x64"
MACA="$WORK/$N-macos-arm64"
MACX="$WORK/$N-macos-x64"
mkdir -p "$WIN" "$LIN" "$MACA" "$MACX"

crlf() { sed 's/\r$//; s/$/\r/' "$1"; }                   # Windows text files
readme() { sed "s/@COMMIT@/$COMMIT/; s/@VERSION@/$VER/" "$PKG/common/README.txt"; }

# ---- compile; the sources are only read
# Windows: bookworm's mingw-w64 targets msvcrt, which lacks C11 timespec_get/TIME_UTC; a packaging shim supplies them.
COMPAT="$PKG/windows/compat"
( cd "$C" && x86_64-w64-mingw32-gcc -std=c11 -O2 -static -s -I src -I include -include "$COMPAT/yog_time_compat.h" \
    $SRCS "$COMPAT/yog_time_compat.c" -o "$WIN/yogc.exe" )
( cd "$C" && gcc -std=c11 -O2 -static -s -I src -I include $SRCS -o "$LIN/yogc" )
# macOS: zig cross-compiles against its bundled macOS SDK headers. Not static (macOS has no static libc) and not stripped
# afterwards (that would break the ad-hoc code signature zig's linker gives arm64 binaries, which Apple Silicon requires).
# macOS 10.15+ has timespec_get, so no shim is needed.
export ZIG_GLOBAL_CACHE_DIR="${ZIG_GLOBAL_CACHE_DIR:-$WORK/zig-cache}" ZIG_LOCAL_CACHE_DIR="${ZIG_LOCAL_CACHE_DIR:-$WORK/zig-cache}"
( cd "$C" && zig cc -target aarch64-macos.11.0 -std=c11 -O2 -I src -I include $SRCS -o "$MACA/yogc" )
( cd "$C" && zig cc -target x86_64-macos.10.15 -std=c11 -O2 -I src -I include $SRCS -o "$MACX/yogc" )

# ---- sanity: the Linux build decides the sample policy correctly; the others are executables for the right machine
"$LIN/yogc" check "$PKG/common/policy.yog" alice can_delete database_1 | grep -q '^ALLOW|' \
  || { echo "linux yogc: alice should be ALLOWED" >&2; exit 1; }
set +e; "$LIN/yogc" check "$PKG/common/policy.yog" bob can_delete database_1 >/dev/null; rc=$?; set -e
[ "$rc" = 3 ] || { echo "linux yogc: bob should be DENIED (exit 3), got $rc" >&2; exit 1; }
"$LIN/yogc" --version | grep -q "$VER" || { echo "linux yogc --version does not say $VER" >&2; exit 1; }
[ "$(head -c 2 "$WIN/yogc.exe")" = "MZ" ] || { echo "yogc.exe is not a Windows executable" >&2; exit 1; }
macho() {   # file, expected CPU type bytes: 64-bit Mach-O magic cffaedfe, then cputype (arm64 0100000c, x86_64 01000007)
  local got; got=$(od -An -tx1 -N8 "$1" | tr -d ' \n')
  [ "$got" = "cffaedfe$2" ] || { echo "$1 is not a 64-bit Mach-O for the expected CPU (header $got)" >&2; exit 1; }
}
macho "$MACA/yogc" 0c000001
macho "$MACX/yogc" 07000001

# ---- package contents
readme | crlf /dev/stdin > "$WIN/README.txt"
crlf "$C/LICENSE" > "$WIN/LICENSE.txt"
crlf "$C/NOTICE" > "$WIN/NOTICE.txt"
crlf "$PKG/common/policy.yog" > "$WIN/policy.yog"
for D in "$LIN" "$MACA" "$MACX"; do
  readme > "$D/README.txt"
  cp "$C/LICENSE" "$D/LICENSE"
  cp "$C/NOTICE" "$D/NOTICE"
  cp "$PKG/common/policy.yog" "$D/policy.yog"
  chmod 644 "$D/README.txt" "$D/LICENSE" "$D/NOTICE" "$D/policy.yog"
  chmod 755 "$D/yogc" "$D"
done
install -m 755 "$PKG/linux/install.sh" "$LIN/install.sh"
install -m 755 "$PKG/macos/install.sh" "$MACA/install.sh"
install -m 755 "$PKG/macos/install.sh" "$MACX/install.sh"
chmod 644 "$WIN"/*.txt "$WIN/policy.yog"
chmod 755 "$WIN/yogc.exe" "$WIN"

# ---- Windows installer + zip, tarballs (fixed timestamps/owners so rebuilds of the same commit match)
SETUP="$N-setup-windows-x64.exe"
makensis -V2 -DVERSION="$COMMIT" -DAPPVER="$VER" -DSRC="$WIN" -DOUTFILE="$OUT/$SETUP" "$PKG/windows/yog.nsi"
[ "$(head -c 2 "$OUT/$SETUP")" = "MZ" ] || { echo "installer is not a Windows executable" >&2; exit 1; }
find "$WORK" -path "$WORK/zig-cache" -prune -o -exec touch -h -d '2026-01-01 00:00:00' {} +
( cd "$WORK" && rm -f "$OUT/$N-windows-x64.zip" && zip -qrX "$OUT/$N-windows-x64.zip" "$N-windows-x64" )
for T in linux-x64 macos-arm64 macos-x64; do
  tar -C "$WORK" --owner=0 --group=0 --numeric-owner --sort=name -czf "$OUT/$N-$T.tar.gz" "$N-$T"
done

# ---- checksums + manifest
cd "$OUT"
FILES="$SETUP $N-windows-x64.zip $N-macos-arm64.tar.gz $N-macos-x64.tar.gz $N-linux-x64.tar.gz"
sha256sum $FILES > SHA256SUMS.txt
entry() {   # name platform kind label
  printf '    {"name": "%s", "platform": "%s", "kind": "%s", "label": "%s", "size": %s, "sha256": "%s"}' \
    "$1" "$2" "$3" "$4" "$(stat -c %s "$1")" "$(sha256sum "$1" | cut -d' ' -f1)"
}
{
  printf '{\n  "version": "%s",\n  "engine_commit": "%s",\n  "built_at": "%s",\n  "files": [\n' \
    "$VER" "$COMMIT" "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  entry "$SETUP" windows installer "Windows installer (64-bit)"; printf ',\n'
  entry "$N-windows-x64.zip" windows zip "Windows zip, no installer (64-bit)"; printf ',\n'
  entry "$N-macos-arm64.tar.gz" macos tarball "macOS, Apple Silicon (M1 and later)"; printf ',\n'
  entry "$N-macos-x64.tar.gz" macos tarball "macOS, Intel"; printf ',\n'
  entry "$N-linux-x64.tar.gz" linux tarball "Linux, static (x86-64)"; printf '\n'
  printf '  ]\n}\n'
} > manifest.json
echo "built in $OUT:"; cat SHA256SUMS.txt
