yogc - the YOG policy compiler, version @VERSION@
==============================================

YOG is a small, deterministic policy language: for every action an AI agent wants to take it answers ALLOW, DENY or
REQUIRE_APPROVAL, the same way every time, with the reason. yogc is its compiler and engine (lexer, parser, semantic
analysis, clause table, VM), written in C11 by the YOG engine team.

Version: YOG @VERSION@ (language version 2), built from yog_engine commit @COMMIT@ (the same engine YOG Studio uses).
Documentation: https://yog-studio.onrender.com/docs (Install, Your first policy, Learn YOG, yogc command line).

Try it (from the folder that contains policy.yog):

    yogc validate policy.yog                                    prints ok: policy.yog
    yogc check policy.yog alice can_delete database_1          prints ALLOW|<reason>
    yogc check policy.yog bob can_delete database_1 --trace    shows how the decision was reached
    yogc explain policy.yog                                     summarises what the policy can decide

Commands:

    yogc --version
    yogc validate   POLICY                compile only and report
    yogc check      POLICY ACTOR ACTION RESOURCE [--context "fact a(b); fact c(d)"] [--trace]
    yogc check-json POLICY [REQUEST.json|-] [--trace]     one JSON request in, one JSON result out
    yogc batch      POLICY [--trace]      one request per line on stdin:  actor action resource [| context]
    yogc batch-json POLICY [--trace]      JSON Lines in, JSON Lines out
    yogc explain    POLICY [ACTOR ACTION RESOURCE] [--context "..."]
    yogc run        POLICY [--trace]      run every `query` in the file
    yogc ir         POLICY                print the compiled clause table

Exit status: 0 allowed / ok, 3 denied, 4 requires approval, 1 the policy does not compile, 2 usage, file or evaluation
error. Rules: DENY beats REQUIRE_APPROVAL beats ALLOW, and anything not allowed is denied. An error never gives ALLOW.

Note: --context facts are split at every ';' (even inside quotes). Only pass context you build yourself; for values from
users, web pages or models use check-json, whose values never pass through policy text.

These builds are not code-signed or notarized.
  Windows: SmartScreen may say "unknown publisher" (More info > Run anyway). With Smart App Control enforced Windows
           blocks unsigned programs; use the Linux build under WSL or build from source.
  macOS:   install.sh clears the quarantine flag; or run  xattr -d com.apple.quarantine yogc  once.

Build from source (from the yog/ folder of the engine repository):

    cc -std=c11 -O2 -I src -I include $(cat SOURCES) tools/yogc.c -o yogc        (SOURCES lists the engine files)

License: Apache-2.0 (see LICENSE and NOTICE). Source: https://github.com/yog-AGuardrailSystem/yog_engine
