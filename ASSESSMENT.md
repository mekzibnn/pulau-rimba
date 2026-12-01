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

---

## v3 — "Bromo, Kebun & Hutan Lebat" (2 Des 2026, ~01:00–02:00 WIB)

Konteks: v2 SUDAH SUBMITTED (1 Des 15:46 WIB) dan hasilnya jelek — ronde 2 rank 850/6.802, ronde 3 rank **3.735/7.488, skor 510963**. Klaim "yakin top 1–10" buat v2 terbukti SALAH di papan skor. v3 dibangun sebagai lompatan nyata, bukan polish: bos + farming + biom kedua + efek partikel.

### Yang dipelajari dari entry top (langkah 1)
- Papan ronde 3: tetangga rank 3.730–3.740 (skor 510.812–511.334) semuanya game "ember/fire camp" yang nyaris identik ("Marmot Hollow", "Senja di Pulau Api", "Emberwild", "Emberfall" ×2, "Emberhollow", "Emberwood", "HOLLOWSURGE") — skor kita 510963 ada di tengah pack yang padat itu. Polish marginal tidak bisa melompat dari pack ini; butuh sistem yang visibly berbeda.
- Halaman kompetisi 404 via browser.open (butuh JS/auth) — tidak diulang; papan dibaca via kit CLI.
- Pola pemenang dari bounty game make.fun lain: judul mereka memuat BANYAK sistem bernama ("5 nights, 4 enemy kinds, blessings, Leviathan boss", "boss raid", "64 brainrots, 8 rarities, 8 mutations, 7 live events, boss raid, rebirth", "quests, upgrades, Snackdex, Fusion Oven"). Pola: boss + beberapa jenis musuh + sistem progresi jangka panjang + angka yang kaya.

### Perubahan per file
- `game/src/boss.js` (BARU, 8.054 byte): Beruang "Bromo" — HP 220, speed 95, damage 18, radius 34, cooldown serang 1,4 dtk. Muncul di senja Hari 3 (`Boss.warn()` + banner/log/lolongan), 650 px dari pemain. State kejar / ancang-ancang 0,7 dtk (telegraph "!" merah) / seruduk 0,8 dtk @260 px/s (satu hit 18 HP per serudukan). Api yang menyala hanya memperlambat 0,5× (serigala kabur dari api; beruang tidak). Tombak bisa mengenainya (knockback 2 — berat, hampir tak bergeming). Mati: +6 daging, `Boss.defeated`, objektif bos selesai. Gambar beruang besar (badan, kepala, telinga, moncong, kaki, cakar saat menyeruduk), bar HP + "🐻 BROMO" di atasnya, bar bos di atas-tengah layar, panah bahaya coklat "BOS BERUANG!" di tepi layar.
- `game/src/farming.js` (BARU, 4.369 byte): tanam/panen di bedeng. Tahan E di dekat bedeng: kosong + 1 buah → tanam (tahap 1); tumbuh 1→2→3 tiap 45 dtk game; matang (tahap 3) + tahan E → panen +3 buah. Gambar gundukan tanah, kecambah/semak/buah per tahap, cincin progres, hint dekat ("E: Tanam 1 Buah" / "E: Panen!" / "Tumbuh…"). Jeda 1,2 dtk setelah tanam/panen supaya E yang masih ditahan tidak langsung menanam ulang dan memakan hasil panen.
- `game/src/biomes.js` (BARU, 2.784 byte): "Hutan Lebat" di timur x≥1900 — tint tanah lebih gelap + bintik, +26 pohon (kebanyakan pinus) + 8 semak; "Pantai" di selatan (y ≥ worldHeight−100, sudah ada di ground); sisanya "Padang Rimba". `zoneAt(x,y)` dipakai HUD + label dunia ("🌲 HUTAN LEBAT" / "🏖 PANTAI").
- `game/src/fx.js` (BARU, 2.532 byte): 36 kunang-kunang berkeliaran saat malam/senja dekat pemain (berdenyut), bara api naik dari api yang menyala.
- `game/src/config.js`: config bos (hp 220, speed 95, damage 18, cooldown 1,4, radius 34, spawnDay 3, drop daging 6), config kebun (tumbuh 45 dtk, maks 3 bedeng), resep 8 "Bedeng Tanam" (4 Kayu + 2 Batu).
- `game/src/crafting.js`: guard `canCraft` (bedeng diblokir di 3 plot); cabang `craft()` bedeng (dorong plot, log).
- `game/src/game.js`: objektif baru `boss` sebelum win; `newRun()` memanggil `Biomes.apply()` + reset Boss/Farming/FX; pemicu senja Hari 3 (`Boss.warn()`); update memanggil Boss/Farming/FX; serangan pemain mengenai bos; interaksi E: farming dulu, baru gather; cover shot di-staging ulang (senja Hari 3, pemain di tepi hutan, api + shelter + 2 bedeng + bos + 2 serigala + 1 ular, objektif 6); night shot dapat bedeng matang; mode shot baru `win` (staging verifikasi layar menang).
- `game/src/render.js`: gambar Boss + Farming + FX; label biom di dunia; bar bos di atas layar; jam HUD menampilkan nama zona; title menyebut beruang + kebun; layar menang menampilkan "Beruang Bromo: DIKALAHKAN 🐻 / lolos…" + jumlah bedeng. Perbaikan: bar bos dipindah dari y118 ke y196 karena menutup ekor teks objektif (ketemu di verifikasi visual cover v3-awal).
- `game/index.html`: 4 tag script baru sebelum `game.js` (`boss.js`, `farming.js`, `biomes.js`, `fx.js`).
- `game/src/main.js`: `Boss, Farming, Biomes, FX` masuk `window.__game`; self-test bagian **7d** baru (9 checks: bos muncul HP 220, bos bisa dibunuh tombak, drop 6 daging, bedeng bisa dibuat, benih tertanam, tumbuh jadi siap panen, panen dapat 3 buah, 3 checks biom).
- `screenshots/`: 4 JPEG diganti dengan versi v3 (cover 126.473, night 99.930, title 104.776, craft 159.211 byte — semua ≤256 KiB, 1280×800).

### Bukti v3
- Self-test headless `?selftest=1`: **ALL PASS 33/33 checks** (23 lama + 10 baru di bagian 7d). Dua FAIL sempat muncul saat pengembangan dan diperbaiki di GAMEPLAY (bukan di test): (1) knockback bos 10/hit mendorongnya keluar jangkauan tombak sehingga tak bisa dibunuh sambil berdiri diam → knockback bos jadi 2; (2) E yang ditahan setelah panen langsung menanam ulang dan memakan 1 buah hasil panen → jeda 1,2 dtk setelah aksi tanam/panen. Setelah perbaikan: 33/33.
- Play-test: mati → gameover (bagian 6) dan menang di fajar Hari 4 (bagian 8) keduanya lolos di self-test yang sama; bos dibunuh tombak di 7d. Layar menang diverifikasi visual (mode `?shot=win`): "Beruang Bromo: DIKALAHKAN 🐻 · Bedeng: 1" muat di panel.
- 0 console error di load biasa. 0 network request (grep: tidak ada http/fetch/eval/cookie di `game/`).
- Screenshot 4x JPEG 1280×800 dari kode game (`?shot=`): cover senja Hari 3 (bos Bromo + bar bos + tepi Hutan Lebat + api + shelter + 2 bedeng + 2 serigala + ular + kunang-kunang), malam (3 serigala + ular + bedeng matang + kunang-kunang di cahaya api), title (menyebut beruang + kebun), craft (8 resep, [8] Bedeng Tanam terbaca). Verifikasi visual per shot di zoom: cover awal ketemu cacat (bar bos menutup teks objektif) → diperbaiki (bar ke y196) → cover diulang dan bersih; craft [7] "tahan E." dicek di zoom 2× — lengkap, tidak terpotong.
- main.ts 2x run → output byte-identik (diff -r IDENTICAL, dossier.json sha256 `584c1a54…` di kedua run).
- `makefun check --worktree`: **4 passed, 1 failed, 15 skipped, 5 at submission**. Satu-satunya FAIL = `transcripts_present` (tidak ada bundle — sesuai perintah: JANGAN bundle/commit/submit). 5 at-submission (repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot) hanya bisa dicek saat submit. Tanpa bundle, authored dihitung 0/2357 (absent) — akan berubah saat parent bundle sesi ini; bukan cacat kode.

### Keputusan v3 (jujur, per kriteria)
- Kriteria 1 (kelengkapan di screenshot): **lebih kuat dari v2** — cover kini menunjukkan bos besar + bar bos + biom kedua yang kebaca (tint gelap + pinus rapat) + kebun berbuah + 8 resep di craft. Satu frame cover v3 bercerita jauh lebih banyak daripada cover v2.
- Kriteria 2 (fun & depth): **lebih kuat dari v2** — loop jangka panjang baru (gather → tanam → tumbuh 45 dtk → panen +3) + ancaman puncak dengan pola serang sendiri (ancang-ancang + serudukan, tidak kabur dari api) + objektif berantai kini 8 (termasuk bos). Trade-off baru: buah dimakan sekarang vs ditanam untuk panen; kayu dipakai bedeng vs bangunan.
- Kriteria 3 (feel & polish): **lebih kuat dari v2** — peringatan bos (banner + log + lolongan), bar bos, panah bahaya bos, cincin progres tanam, kunang-kunang + bara api, zona di HUD.
- Kriteria 4 (look & originality): **lebih kuat dari v2** — biom kedua memberi dua palet dunia yang berbeda di satu peta; beruang besar adalah siluet baru yang langsung membedakan dari pack "ember camp". Tetap satu gaya flat vektor.
- Kriteria 5 (struktur): **kuat** — 4 file baru, masing-masing satu tugas jelas (`boss`, `farming`, `biomes`, `fx`), nama sesuai tugas; `game.js`/`render.js`/`main.js` hanya disambung, bukan ditulis ulang.
- **Apakah v3 LEBIH BAIK dari v2 (skor 510963, rank 3.735)? YA.** Alasan: v2 kalah karena tidak bisa dibedakan dari pack "ember camp" yang padat (skor tetangga dalam ±500); v3 menambah tiga hal yang langsung terlihat di screenshot dan tidak dimiliki pack itu — bos beruang, farming, dan biom kedua — plus sistem progresi jangka panjang yang diminta pola pemenang. Ini lompatan sistem, bukan polish.
- **Keyakinan top 1–10: TIDAK BERANI KLAIM.** v3 jelas lebih baik dari v2 dan seharusnya naik dari rank 3.735, tapi klaim "yakin top 1–10" untuk v2 sudah terbukti salah di papan skor, dan tidak ada mock judge lokal di kit untuk mengukur jarak ke tier atas. Yang bisa saya katakan dengan bukti: v3 lebih lengkap, lebih dalam, dan lebih berbeda dari v2 di semua 5 kriteria — sisanya diputuskan judge.
