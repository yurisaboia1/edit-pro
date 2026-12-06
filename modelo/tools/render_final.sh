#!/usr/bin/env bash
# Render final dos dois formatos (Reels e Anúncio), cada um em versão alta e _celular, já acelerados 1,2x.
# uso: bash tools/render_final.sh            (na pasta do projeto)
set -e
HF="node C:/Users/Yuri Saboia/.claude/skills/hyperframes/scripts/plugin-cli.mjs"
VEL=1.2
for F in reels anuncio; do
  NOME=VST_$(echo $F | tr a-z A-Z)
  node tools/build.mjs $F
  node tools/mix.mjs
  cp assets/audio.wav out/audio_$F.wav
  node "C:/Users/Yuri Saboia/.claude/skills/hyperframes/scripts/plugin-cli.mjs" render -o renders/${NOME}_1x.mp4
  ffmpeg -v error -y -i renders/${NOME}_1x.mp4 -i out/audio_$F.wav -filter_complex "[0:v]setpts=PTS/$VEL[v];[1:a]atempo=$VEL[a]" -map "[v]" -map "[a]" \
    -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart renders/${NOME}.mp4
  ffmpeg -v error -y -i renders/${NOME}.mp4 -c:v libx264 -crf 25 -preset medium -maxrate 8M -bufsize 16M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart renders/${NOME}_celular.mp4
  echo "$NOME $(ffprobe -v error -show_entries format=duration -of csv=p=0 renders/${NOME}.mp4)s $(ffmpeg -hide_banner -i renders/${NOME}.mp4 -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | tr -s ' ')"
done
ls -la renders/VST_REELS*.mp4 renders/VST_ANUNCIO*.mp4
