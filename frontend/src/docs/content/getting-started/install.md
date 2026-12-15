# Install yogc

`yogc` is the YOG engine as a single program. It has no dependencies and needs no internet connection. Get it from the [Download page](/download), then follow the steps for your system.

> [!NOTE]
> The macOS builds and the version-numbered file names described below are being added to the Download page. Until then it lists the Windows and Linux builds, named without the version (for example `yog-linux-x64.tar.gz`).

All downloads are built from the same engine commit that YOG Studio runs, and each file has a SHA-256 checksum on the Download page.

## Windows

You have two choices:

- **Installer** (`yog-1.0.0-setup-windows-x64.exe`): installs `yogc` and adds it to your `PATH`.
- **Zip** (`yog-1.0.0-windows-x64.zip`): no installer. Unzip it anywhere and run `yogc.exe` from that folder.

The program is not code-signed yet, so Windows SmartScreen may say "Windows protected your PC". Choose **More info**, then **Run anyway**. On PCs where Smart App Control is switched on, Windows blocks unsigned programs completely. In that case use the Linux build under WSL, or build from source.

Open a new PowerShell window and check it works:

```powershell
yogc --version
```

## macOS

There are two builds. Pick the one for your Mac:

- **Apple Silicon** (M1, M2, M3, M4 and later): `yog-1.0.0-macos-arm64.tar.gz`
- **Intel**: `yog-1.0.0-macos-x64.tar.gz`

Not sure? Open the Apple menu and choose **About This Mac**. "Chip: Apple" means Apple Silicon.

```sh
tar -xzf yog-1.0.0-macos-arm64.tar.gz
cd yog-1.0.0-macos-arm64
./install.sh
```

`install.sh` copies `yogc` to `~/.local/bin` and tells you if that folder is not on your `PATH` yet.

The build is not notarized by Apple, so the first run may say "yogc cannot be opened because the developer cannot be verified". Remove the download quarantine flag once:

```sh
xattr -d com.apple.quarantine ~/.local/bin/yogc
```

Or open the folder in Finder, right-click `yogc`, choose **Open**, then **Open** again.

## Linux

One static build runs on any 64-bit x86 Linux, with nothing else to install:

```sh
tar -xzf yog-1.0.0-linux-x64.tar.gz
cd yog-1.0.0-linux-x64
./install.sh
```

## Check the download

Each download is listed with its SHA-256 checksum, and `SHA256SUMS.txt` holds them all. To check a file:

```sh
sha256sum yog-1.0.0-linux-x64.tar.gz        # Linux
shasum -a 256 yog-1.0.0-macos-arm64.tar.gz   # macOS
```

```powershell
Get-FileHash yog-1.0.0-windows-x64.zip -Algorithm SHA256   # Windows
```

The result must match the value on the Download page exactly.

## Check that it works

Every package has a small example policy, `policy.yog`. From the folder that holds it:

```sh
yogc --version
yogc check policy.yog alice can_delete database_1
```

The second command prints:

```text
ALLOW|allow clause at line 10 matched
```

## Build from source

You need a C11 compiler (gcc, clang or MSVC). The engine source is at [github.com/yog-AGuardrailSystem/yog_engine](https://github.com/yog-AGuardrailSystem/yog_engine). From the `yog` folder of a checkout:

```sh
cc -std=c11 -O2 -I src -I include $(cat SOURCES) tools/yogc.c -o yogc
```

`SOURCES` lists every engine file. The project also has a CMake build, described in its own README.

## Next

Write [your first policy](/docs/getting-started/quickstart).
