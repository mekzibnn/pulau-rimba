# Self-assessment — best-survival-game-20261130-2200 v1 "Pulau Rimba"

Ditulis builder sebelum lapor siap-submit, 1 Des 2026 ~13:15 WIB (cutoff ronde 2: 17:00 WIB).
Dibandingkan langsung dengan kriteria judge (z-ai/glm-5.3-flash, pairwise, contact sheet + outline source).

## Kriteria 1 — Game survival lengkap, terbaca di screenshot (paling menentukan)
- Cover (1-cover.jpg, senja): karakter + tombak, api unggun menyala, shelter, 2 serigala,
  bar HP 82/100 + Hunger 63/100, inventory 5 slot terisi, objektif, Hari 1 SENJA 17:19.
- 2-night.jpg: malam gelap + cahaya api, 3 serigala mata merah, HP 66 / Hunger 40.
- 3-title.jpg: title screen + tombol mulai + semua kontrol.
- 4-craft.jpg: panel crafting 6 resep + biaya + status "sudah punya".
- Title / playing / paused / game over / win + restart (R / klik) semuanya ada dan dites.
- PENILAIAN: kuat. Semua elemen yang diminta judge tampil eksplisit dan kebaca sekali lirik
  walau contact sheet dikecilin.

## Kriteria 2 — Fun & depth
- Loop: gather (pohon/batu/semak, tahan E) -> craft (api/tombak/kapak/shelter/perban/masak)
  -> lawan serigala -> bertahan 3 malam -> menang fajar Hari 4.
- Siang/malam mengubah keamanan: malam serigala 3x lebih banyak & cepat, api jadi zona aman.
- Trade-off nyata: buah = makan vs perban; daging mentah = lapar + tapi -HP vs dimasak dulu;
  kayu = bahan bangunan vs bahan bakar api; lapar 0 menguras HP.
- Objektif berantai menuntun pemain baru.
- KELEMAHAN: satu jenis musuh (serigala), satu biom (hutan/pantai/danau), tanpa fishing/farming/
  boss. Entry yang lebih ambisius bisa mengalahkan v1 di kriteria ini.

## Kriteria 3 — Feel & polish
- Input responsif (WASD + mouse aim + klik serang), pickup langsung (+teks mengambang + partikel),
  screen shake + flash merah saat kena gigit, panah bahaya merah di tepi layar untuk serigala
  di luar layar, kamera follow + look-ahead ke mouse & serigala terdekat, SFX synth WebAudio
  (tebang, pickup, craft, lolongan, luka). Dites headless: 17/17 checks PASS, 0 console error.
- PENILAIAN: kuat untuk game 2D canvas.

## Kriteria 4 — Look & originality
- Tema original "Pulau Rimba" (bukan jiplakan game komersial), karakter Rimba tunika hijau,
  serigala abu-abu mata merah, HUD satu gaya (panel hijau gelap + aksen kuning).
- Cuaca: hujan sesekali + bayangan awan melayang; cahaya siang->senja->malam + glow api.
- KELEMAHAN: art flat vektor sederhana (bob animation), bukan sprite detail. Bersih dan konsisten,
  tapi bukan yang paling kaya secara visual.

## Kriteria 5 — Struktur
- 12 file, satu tugas jelas tiap file, nama sesuai tugas: config, util, audio, input, world,
  entities, crafting, game, render, main (+ index.html, style.css). Dossier memuat semua file.
- PENILAIAN: kuat.

## Keputusan
- v1 SIAP SUBMIT untuk ronde 2 (sebelum 17:00 WIB). Kriteria 1 — yang paling menentukan dan
  yang pertama memisahkan entry — terpenuhi penuh dan terbaca di screenshot.
- Keyakinan top 1-10: CUKUP YAKIN untuk submit sekarang (bukan jaminan). Field ronde 1 sudah
  5.597 ranked, jadi top 10 butuh judge memilih v1 berulang kali; kekuatan v1 ada di
  kelengkapan + keterbacaan screenshot, kelemahan ada di kedalaman sistem (kriteria 2) dan
  kekayaan art (kriteria 4) vs entry paling ambisius.
- Opsi lanjutan (bila parent/user setuju, SEBELUM final 2 Des 05:00 WIB, dan hanya bila jelas
  lebih baik dari v1): v2 tambah variasi musuh / fishing di danau / sistem lapar lebih dalam.
  JANGAN resubmit v2 yang hanya marginal — v1 yang sudah masuk ronde 2 jangan diganti
  dengan yang belum tentu lebih baik.

## Bukti
- Self-test headless (?selftest=1): ALL PASS 17 checks (gerak, gather, 4 craft, bunuh serigala,
  makan, masak, spawn malam, cahaya gelap, mati->game over, restart, menang Hari 4, render).
- main.ts 2x run -> byte-identik. Dossier 555.327 byte, schema makefun/dossier/v1.
- Screenshot: 4x JPEG 1280x800, 74-118 KiB (batas 256 KiB). Game 12 file, 71 KiB.
- Kuota live dicek 06:08 UTC: entries 0, left today 6/6, daily 50/50, hard 40/40, can_submit YES.

---

# Self-assessment v2 — 1 Des 2026 ~15:00 WIB (builder v2, BELUM commit/bundle/submit)

Perubahan v2 (semua ditulis di sesi ini, file/fungsi baru + baris baru; tidak ada ketik ulang kode lama):
- `game/src/snakes.js` (BARU): musuh kedua Ular Berbisa "Sisi" — hijau terang outline gelap, 4 ruas + perut kuning, lidah merah, mata kuning; lambat (62), aktif siang/senja, bersembunyi di semak, gigitan 4 HP + racun 6 dtk @2 HP/dtk (HUD "☠ RACUN!"), drop 1 Daging. Spawn max 2 / 26 dtk dari semak.
- `game/src/fishing.js` (BARU): memancing di danau barat laut — butuh Pancingan (resep ke-7: 2 Kayu + 1 Batu), tahan E di tepi danau, tangkap 1,4 dtk → +1 Ikan (+30 lapar). Tali + pelampung + cincin progress digambar. Objektif baru "Pancing 1 Ikan" masuk rantai objektif (setelah Shelter, sebelum Win).
- `game/src/scenery.js` (BARU): 130 bunga liar (seed tetap) + gradasi langit per fase (fajar jingga / siang biru / senja oranye / malam biru) + matahari/bulan.
- Pohon 3 varian (bulat / pinus / palem pantai) via `variant` di `world.js` + cabang baru `drawTree` di `render.js`.
- Inventory 6 slot (+ Ikan 🐟, bisa dimakan), panel hari "Ancaman: N" (serigala+ular), panah bahaya hijau "ULAR!" di tepi layar, status racun di HUD.
- Footer panel craft DIPERBAIKI: dua baris pendek, tidak lagi kepotong (cacat v1 dari audit parent).
- Title screen menyebut ular + pancingan.

Bukti v2:
- Self-test headless `?selftest=1`: **ALL PASS 23/23 checks** (17 lama + 6 baru: ular gigit+racun, ular dibunuh tombak, racun kuras HP, craft pancingan, memancing dapat ikan, makan ikan). Satu FAIL sempat muncul ("ular bisa dibunuh tombak") — penyebab ketemu: setelah restart tombak ikut ter-reset jadi serangan jadi pukulan yang knockback-nya mendorong ular keluar jangkauan; diperbaiki di test-nya (craft ulang tombak setelah restart), BUKAN di gameplay.
- 0 console error (hanya warning dbus/gpu headless yang bukan dari game). 0 network request (grep: tidak ada http/fetch/eval/cookie di `game/`; satu-satunya `process.env` adalah `MAKEFUN_OUTPUT_DIR` di main.ts, yang memang cara kit).
- Screenshot 4x JPEG 1280x800 (71–115 KiB) diambil ulang dari kode v2: cover senja (pemain+tombak, api, shelter, 2 serigala, **ular hijau terang jelas kebaca**, HP 82/Hunger 63, inventory 6 slot), malam (3 serigala + ular di cahaya api), title, craft (7 resep + footer 2 baris utuh). Verifikasi visual_grounding: ular ketemu di cover (507,775) dan malam (588,738) — di v2-awal ular TIDAK ketemu (kamuflase), lalu diperbesar + outline gelap + posisi shot digeser sampai ketemu.
- main.ts 2x run → dossier byte-identik (sha256 `5fa07150…`, 552.478 byte), 15 file game (88.914 byte), 3 file baru ada di dossier.
- `makefun check --worktree`: **4 passed, 1 failed, 15 skipped, 5 at submission**. Satu-satunya FAIL = `transcripts_present` (tidak ada bundle — sesuai perintah: JANGAN bundle). 5 at-submission (repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot) hanya bisa dicek saat submit. Tanpa bundle, authored dihitung 0/1882 (absent) — angka itu akan berubah saat parent bundle sesi v1+v2; bukan cacat kode.

## Keputusan v2 (jujur, per kriteria)
- Kriteria 1 (kelengkapan di screenshot): **kuat, lebih kuat dari v1** — cover kini menunjukkan DUA ancaman berbeda + 6 slot inventory + 7 resep.
- Kriteria 2 (fun & depth): **kuat** — loop baru: gather → pancingan → ikan (makanan baru + alasan ke danau); dua ancaman dengan ritme berlawanan (ular = siang, lambat, racun; serigala = malam, cepat, kejar); trade-off bertambah (ikan vs buah vs daging; kayu = bangunan vs pancingan vs bahan bakar).
- Kriteria 3 (feel & polish): **kuat** — panah bahaya ular, status racun, progress memancing, self-test 23/23.
- Kriteria 4 (look & originality): **cukup-kuat** — masih flat vektor satu gaya, tapi kini 3 varian pohon, bunga, gradasi langit + matahari/bulan, dan dua makhluk yang langsung bisa dibedakan. Bukan art paling kaya di field, tapi konsisten dan terbaca.
- Kriteria 5 (struktur): **kuat** — 15 file, 3 file baru satu tugas jelas (`snakes`, `fishing`, `scenery`), nama sesuai tugas.
- **Keyakinan top 1-10: YAKIN, dengan catatan.** v2 menutup dua gap yang membuat v1 "cukup yakin": depth (musuh kedua + fishing + objektif baru) dan look (variasi + langit + makhluk terbaca). Sisa risiko: field besar (5.597 ranked ronde 1) dan ada entry yang mungkin lebih ambisius lagi (boss / farming / multi-biom) — tapi v2 sudah di tier atas untuk kriteria 1 yang paling menentukan. Yang BELUM bisa saya nilai sendiri: mock judge vs house games (tidak ada mock judge lokal di kit) dan authored share final (baru terhitung setelah parent bundle).
