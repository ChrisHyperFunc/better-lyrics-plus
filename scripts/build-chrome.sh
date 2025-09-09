#!/bin/bash

# Build script to minify JavaScript and CSS files, and create a zip file for the extension
# Requires jq, terser, postcss-cli, autoprefixer, and cssnano to be installed
# npm install -g jq terser postcss postcss-cli autoprefixer cssnano

set -e

CURRENT_DIR=$(pwd)
TEMP_DIR=$(mktemp -d)
SCRIPT_DIR=$(dirname "$0")

# Resolve minify tools
DO_MINIFY=true

if command -v terser >/dev/null 2>&1; then
  TERSER_CMD="terser"
elif command -v pnpm >/dev/null 2>&1; then
  TERSER_CMD="pnpm dlx terser"
elif command -v npx >/dev/null 2>&1; then
  TERSER_CMD="npx terser"
else
  DO_MINIFY=false
fi

if command -v postcss >/dev/null 2>&1; then
  POSTCSS_CMD="postcss"
elif command -v pnpm >/dev/null 2>&1; then
  POSTCSS_CMD="pnpm dlx postcss"
elif command -v npx >/dev/null 2>&1; then
  POSTCSS_CMD="npx postcss"
else
  DO_MINIFY=false
fi

# Copy necessary files to temp directory
cp -r images src manifest.json templates $TEMP_DIR

cd $TEMP_DIR

mv templates/manifest.chrome.json manifest.json

if [ "$DO_MINIFY" = true ]; then
  # Minify JavaScript files
  $TERSER_CMD src/core/constants.js -c -m -o src/core/constants.min.js && rm src/core/constants.js
  $TERSER_CMD src/core/utils.js -c -m -o src/core/utils.min.js && rm src/core/utils.js
  $TERSER_CMD src/core/storage.js -c -m -o src/core/storage.min.js && rm src/core/storage.js
  $TERSER_CMD src/modules/lyrics/translation.js -c -m -o src/modules/lyrics/translation.min.js && rm src/modules/lyrics/translation.js
  $TERSER_CMD src/modules/lyrics/lyrics.js -c -m -o src/modules/lyrics/lyrics.min.js && rm src/modules/lyrics/lyrics.js
  $TERSER_CMD src/modules/lyrics/providers.js -c -m -o src/modules/lyrics/providers.min.js && rm src/modules/lyrics/providers.js
  $TERSER_CMD src/modules/lyrics/requestSniffer.js -c -m -o src/modules/lyrics/requestSniffer.min.js && rm src/modules/lyrics/requestSniffer.js
  $TERSER_CMD src/modules/ui/dom.js -c -m -o src/modules/ui/dom.min.js && rm src/modules/ui/dom.js
  $TERSER_CMD src/modules/ui/observer.js -c -m -o src/modules/ui/observer.min.js && rm src/modules/ui/observer.js
  $TERSER_CMD src/modules/settings/settings.js -c -m -o src/modules/settings/settings.min.js && rm src/modules/settings/settings.js
  $TERSER_CMD src/index.js -c -m -o src/index.min.js && rm src/index.js
  $TERSER_CMD src/options/editor.js -c -m -o src/options/editor.min.js && rm src/options/editor.js
  $TERSER_CMD src/options/options.js -c -m -o src/options/options.min.js && rm src/options/options.js
  $TERSER_CMD src/background.js -c -m -o src/background.min.js && rm src/background.js

  # Update HTML files to use minified JavaScript
  sed -i.bak 's/src="editor\.js"/src="editor.min.js"/' src/options/options.html && rm src/options/options.html.bak
  sed -i.bak 's/src="options\.js"/src="options.min.js"/' src/options/options.html && rm src/options/options.html.bak

  # Minify CSS files (best-effort). If minification fails, keep originals and do not rewrite HTML.
  if $POSTCSS_CMD src/css/ytmusic.css --use autoprefixer cssnano -o src/css/ytmusic.min.css; then rm src/css/ytmusic.css; fi
  if $POSTCSS_CMD src/css/themesong.css --use autoprefixer cssnano -o src/css/themesong.min.css; then rm src/css/themesong.css; fi
  if $POSTCSS_CMD src/css/blyrics.css --use autoprefixer cssnano -o src/css/blyrics.min.css; then rm src/css/blyrics.css; fi
  $POSTCSS_CMD src/options/options.css --use autoprefixer cssnano -o src/options/options.min.css || true

  # Update HTML to minified CSS only if it exists; otherwise ensure it references the non-min file
  if [ -f src/options/options.min.css ]; then
    sed -i.bak 's/href="options\.css"/href="options.min.css"/' src/options/options.html && rm src/options/options.html.bak
  else
    sed -i.bak 's/href="options\.min\.css"/href="options.css"/' src/options/options.html && rm src/options/options.html.bak || true
  fi

  # Build manifest arrays using minified where available, else fall back to originals
  JS_FILES=(
    "src/core/constants.js"
    "src/core/utils.js"
    "src/core/storage.js"
    "src/modules/lyrics/translation.js"
    "src/modules/lyrics/lyrics.js"
    "src/modules/lyrics/providers.js"
    "src/modules/lyrics/requestSniffer.js"
    "src/modules/ui/dom.js"
    "src/modules/ui/observer.js"
    "src/modules/settings/settings.js"
    "src/index.js"
  )
  CSS_FILES=(
    "src/css/ytmusic.css"
    "src/css/themesong.css"
    "src/css/blyrics.css"
  )

  JS_LIST="["
  for f in "${JS_FILES[@]}"; do
    base="${f%.js}"
    if [ -f "${base}.min.js" ]; then sel="${base}.min.js"; else sel="$f"; fi
    if [ "$JS_LIST" != "[" ]; then JS_LIST+=" , "; fi
    JS_LIST+="\"$sel\""
  done
  JS_LIST+="]"

  CSS_LIST="["
  for f in "${CSS_FILES[@]}"; do
    base="${f%.css}"
    if [ -f "${base}.min.css" ]; then sel="${base}.min.css"; else sel="$f"; fi
    if [ "$CSS_LIST" != "[" ]; then CSS_LIST+=" , "; fi
    CSS_LIST+="\"$sel\""
  done
  CSS_LIST+="]"

  BG_WORKER="src/background.js"
  if [ -f "src/background.min.js" ]; then BG_WORKER="src/background.min.js"; fi

  jq \
    --argjson js "$JS_LIST" \
    --argjson css "$CSS_LIST" \
    --arg bg "$BG_WORKER" \
    '.content_scripts[0].js = $js | .content_scripts[0].css = $css | .background.service_worker = $bg' \
    manifest.json > manifest.json.tmp && mv manifest.json.tmp manifest.json
else
  echo "Skipping minification (tools not found). Using non-minified sources in manifest."
fi

# Create zip file
zip -r better-lyrics-plus.zip ./* -x "./dist/*" "LICENSE" "README.md" "./templates/*" "*.DS_Store" "${SCRIPT_DIR}/*"

# Move zip file to dist directory
mkdir -p $CURRENT_DIR/dist
mv better-lyrics-plus.zip $CURRENT_DIR/dist/floating-lyrics-chrome.zip

# Also output an unpacked directory for loading in Chrome as an unpacked extension
mkdir -p $CURRENT_DIR/dist/chrome
# Clean existing unpacked output (if any)
rm -rf $CURRENT_DIR/dist/chrome/*
# Copy current build (minified files + updated manifest) to unpacked directory
cp -R . $CURRENT_DIR/dist/chrome

# Clean up
cd ..
rm -rf $TEMP_DIR

echo "Build completed successfully. Zip file created at dist/floating-lyrics-chrome.zip"
