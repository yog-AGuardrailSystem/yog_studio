/* Studio packaging shim, not part of the engine: C11 timespec_get for the msvcrt mingw-w64 build (see yog_time_compat.h). */
#include "yog_time_compat.h"

#ifdef YOG_TIME_COMPAT_NEEDED
#include <windows.h>

int timespec_get(struct timespec *ts, int base)
{
    FILETIME ft;
    ULARGE_INTEGER t;
    if (ts == NULL || base != TIME_UTC) return 0;
    GetSystemTimeAsFileTime(&ft);                       /* 100 ns ticks since 1601-01-01 UTC */
    t.LowPart = ft.dwLowDateTime;
    t.HighPart = ft.dwHighDateTime;
    t.QuadPart -= 116444736000000000ULL;                /* -> since 1970-01-01 */
    ts->tv_sec = (time_t)(t.QuadPart / 10000000ULL);
    ts->tv_nsec = (long)(t.QuadPart % 10000000ULL) * 100;
    return base;
}
#endif
