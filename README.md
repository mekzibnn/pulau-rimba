# 🌴 Pulau Rimba — Survival

[![Make.fun competition](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/c/best-survival-game-20261130-2200)
[![Rank](https://make.fun/badge/best-survival-game-20261130-2200/mekzibnn/best-survival-game-20261130-2200-v1/rank.svg)](https://make.fun/c/best-survival-game-20261130-2200)
[![Reward](https://make.fun/badge/best-survival-game-20261130-2200/mekzibnn/best-survival-game-20261130-2200-v1/reward.svg)](https://make.fun/c/best-survival-game-20261130-2200)

Game survival 2D original: terdampar di Pulau Rimba, kumpulkan kayu, batu, dan buah di siang hari, nyalakan api unggun, buat tombak dan shelter, lalu bertahan dari serigala di malam hari. Bertahan 3 malam sampai fajar Hari 4 untuk menang.

## Cara main

- **WASD / Panah** — bergerak (kamera mengikuti + mengintip ke arah bahaya)
- **Mouse + Klik** — arah hadap & menyerang (tombak lebih jauh & kuat)
- **Tahan E** — mengumpulkan kayu / batu / buah dari pohon, batu, dan semak
- **C** — crafting: Api Unggun, Tombak, Kapak, Shelter, Perban, Masak Daging
- **1 / 2 / 3** — makan buah / daging panggang / daging mentah (mentah melukai!)
- **F** — isi bahan bakar api unggun (3 Kayu) · **P** — jeda · **M** — suara

## Sistem

- **Siang–malam**: matahari terbit–tenggelam, malam gelap + serigala berkeliaran. Api unggun jadi zona aman (serigala takut cahaya).
- **Health + Hunger**: lapar menguras HP; makan buah/daging, berlindung di shelter, atau hangatkan diri di api.
- **Crafting**: gather → craft → lawan bahaya. Buah bisa dimakan atau dijadikan perban; daging mentah bisa dimasak di api.
- **Cuaca**: hujan sesekali (api lebih cepat padam) + bayangan awan melayang.
- **Menang/kalah**: fajar Hari 4 = menang; HP 0 = game over + restart.

## Jalankan lokal

```sh
node serve.ts   # http://localhost:8080
```

Game statis murni (HTML + CSS + vanilla JS canvas, suara WebAudio synth) — tanpa network, tanpa build step.
