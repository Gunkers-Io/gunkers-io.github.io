#!/bin/sh
# src/ -> js/. Needs: npm i three esbuild
cd "$(dirname "$0")/.." && rm -rf js && node_modules/.bin/esbuild src/shell.js --bundle --splitting --format=esm --minify --outdir=js --entry-names=main --chunk-names='[name]-[hash]'
