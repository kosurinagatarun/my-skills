# Sound

## Music
Upbeat, clean, tech-pop or light electronic, 105–120 BPM, a lift at the reveal and a resolved ending. Cut and change layouts on the beat. The starter reuses the calm reel-1 bed (`assets/audio/src/music.mp3`) as a stand-in: **generate a proper track for real reels** (Higgsfield `elevenlabs_music_v2_5`, about 3–5 credits; ask for the exact length, BPM and "no vocals").

## Voice
Higgsfield `text2speech_v2`, ElevenLabs voice "Helena", about 0.15 credits a line. Write "Vi" as "Vee" in the script. Calm, warm, short sentences; the words on screen carry the same meaning at the same moment. The film must also make sense muted. No paid ElevenLabs account for now (owner's decision, 2026-12-10).

Time the picture to the voice: make the lines first, find where each phrase starts, then set scene times.

## Effects
One per visible action, quiet under the voice. `cues.json` takes `tap`, `whoosh` (files) and `tick`, `pop`, `chime`, `typing` (synthesised by `make_audio.py`). More from Epidemic Sound through Higgsfield (`search_sound_effects`, no credits).

## Mix
Voice 1.0, music 0.2 under it, effects 0.7. `render.sh` normalises to about -14 LUFS.
