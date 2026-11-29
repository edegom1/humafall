#!/bin/bash
# kullanım: tools/story_still.sh <hikaye-id> <t> <çıktı.png> [w h]
ID=$1; T=$2; OUT=$3; W=${4:-540}; H=${5:-960}
cd "$(dirname "$0")/.." && node tools/still.mjs "engine/render.html?story=stories/$ID/story.js&timing=output/$ID/timing.json&lip=output/$ID/lipsync.json" "$T" "$OUT" $W $H
