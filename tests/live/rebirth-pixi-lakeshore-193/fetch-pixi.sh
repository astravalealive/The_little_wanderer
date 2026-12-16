#!/usr/bin/env bash
# Optional localhost QA dependency, never fetched by the public game.
set -euo pipefail
cd "$(dirname "$0")"
edit="$(mktemp -d)"; trap 'rm -rf "$edit"' EXIT
curl -fsSL --max-time 40 'https://registry.npmjs.org/pixi.js/-/pixi.js-8.23.0.tgz' -o "$edit/pixi.tgz"
node - "$edit/pixi.tgz" <<'JS'
const fs=require('fs'),crypto=require('crypto');
const want='RkWSwo+mAR0d7MKnJ20IjKkWGPdFh1C0adBRYYLa+SGdxTfbrr6RnQyZZRwjBaG/bDAIQqgBcTBbiNsN6iKFVQ==';
if(crypto.createHash('sha512').update(fs.readFileSync(process.argv[2])).digest('base64')!==want)throw Error('PixiJS npm integrity mismatch');
JS
tar xOf "$edit/pixi.tgz" package/dist/pixi.min.js > "$edit/pixi.min.js"
echo "a2c8ff6d25df3c712e87c7e4a2ddd9e2e2387e2fba01ee9f26d935ed183c0a3b  $edit/pixi.min.js" | sha256sum -c -
mv "$edit/pixi.min.js" .
