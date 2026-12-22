#!/bin/sh
# Rebuild the minified home film assets. esbuild is not a dependency of this
# repo; set ESBUILD if it is not on your PATH.
set -e
ESBUILD=${ESBUILD:-esbuild}
"$ESBUILD" assets/home.css --minify --outfile=assets/home.min.css
"$ESBUILD" assets/home.js --bundle --minify --format=esm --outfile=assets/home.min.js
