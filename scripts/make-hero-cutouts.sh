#!/usr/bin/env bash
# Rebuilds public/hero/*.webp from free Unsplash photos (Unsplash License).
# Sources: twRdPibWIlQ (attar), SB5YUTJYbRM (umbrellas), 6fxIrkjKJFg (box fans).
set -euo pipefail
TMP=$(mktemp -d)
for id in twRdPibWIlQ SB5YUTJYbRM 6fxIrkjKJFg; do
  curl -sL -o "$TMP/$id.jpg" "https://unsplash.com/photos/$id/download?w=3000"
done
node scripts/cutout.mjs "$TMP/twRdPibWIlQ.jpg" "$TMP/attar.png" --crop 1040,740,950,2290 --t 26 --soft 16 --median 3 --width 500
node scripts/cutout.mjs "$TMP/SB5YUTJYbRM.jpg" "$TMP/umbrella-blue.png" --crop 2170,430,440,440 --t 40 --soft 20 --median 5 --width 900
node scripts/cutout.mjs "$TMP/SB5YUTJYbRM.jpg" "$TMP/umbrella-red.png" --crop 1060,400,450,450 --t 40 --soft 20 --median 5 --width 900
node scripts/cutout.mjs "$TMP/6fxIrkjKJFg.jpg" "$TMP/fan-mint.png" --crop 1594,702,388,385 --t -999 --soft 1 --roundrect 0.25 --width 700
node scripts/cutout.mjs "$TMP/6fxIrkjKJFg.jpg" "$TMP/fan-orange.png" --crop 1056,698,388,389 --t -999 --soft 1 --roundrect 0.25 --width 700
mkdir -p public/hero
for f in attar umbrella-blue umbrella-red fan-mint fan-orange; do
  node -e "require('sharp')('$TMP/$f.png').resize({width:700,withoutEnlargement:true}).webp({quality:88,alphaQuality:95}).toFile('public/hero/$f.webp')"
done
