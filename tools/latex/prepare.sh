#!/bin/sh
# Copy BusyTeX's pipeline into DIST with two changes: --halt-on-error becomes
# optional (self.__exHalt), and a PDF is returned even after errors when not halting.
set -e
SRC=$1; DIST=$2
mkdir -p "$DIST/busytex"
cp "$SRC/busytex.js" "$DIST/busytex/"
sed -e "s/'--halt-on-error', /...(self.__exHalt === false ? [] : ['--halt-on-error']), /g" \
    -e "s/const pdf = exit_code == 0 ? /const pdf = (exit_code == 0 || self.__exHalt === false) ? /" \
    "$SRC/busytex_pipeline.js" > "$DIST/busytex/busytex_pipeline.js"
grep -c "__exHalt" "$DIST/busytex/busytex_pipeline.js"
