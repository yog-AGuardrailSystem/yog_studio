/* Studio packaging shim, not part of the engine.
 *
 * The engine (engine/c_front/src/vm/engine.c) times evaluations with C11 timespec_get(..., TIME_UTC). Debian bookworm's
 * mingw-w64 cross compiler targets the old msvcrt runtime, which has neither. scripts/build_downloads.sh force-includes
 * this header (-include) in the Windows build only and links yog_time_compat.c, which provides timespec_get from the
 * Windows clock. If the toolchain already has TIME_UTC (a UCRT build) this header declares nothing.
 */
#ifndef YOG_TIME_COMPAT_H
#define YOG_TIME_COMPAT_H

#include <time.h>

#ifndef TIME_UTC
#define TIME_UTC 1
#define YOG_TIME_COMPAT_NEEDED 1
int timespec_get(struct timespec *ts, int base);
#endif

#endif
