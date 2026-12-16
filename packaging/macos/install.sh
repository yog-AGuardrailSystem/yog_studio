#!/bin/sh
# Install yogc for the current user (no sudo): copies it to ~/.local/bin and clears the download quarantine flag.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
dest="${YOG_PREFIX:-$HOME/.local}/bin"
mkdir -p "$dest"
install -m 755 "$here/yogc" "$dest/yogc"
# Browsers mark downloads as quarantined; this build is not notarized, so Gatekeeper would refuse to run it.
xattr -d com.apple.quarantine "$dest/yogc" 2>/dev/null || true
echo "yogc installed to $dest/yogc"
case ":$PATH:" in
  *":$dest:"*) ;;
  *) echo "Add it to your PATH, e.g.:  echo 'export PATH=\"$dest:\$PATH\"' >> ~/.zprofile" ;;
esac
"$dest/yogc" check "$here/policy.yog" alice can_delete database_1 || true
