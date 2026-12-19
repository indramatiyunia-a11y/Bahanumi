// UJI PRADUGA-v1 — organ dibedah dengan kasus nyata sebelum dipasang ke peta.
// Kasus: EVAA dasar 11-28 → puncak 11-30 (~×10) harus TERDETEKSI, tangga
// tanpa plafon harus muncul, bedah harus mengukir luka (meleset vs hi90).
// ELSA: koin fokus — tidak ada leg ≥2x harus menghasilkan tangga kosong JUJUR.
import { getPraduga } from '../src/lib/elsa/praduga';

async function bedahSatu(simbol: string) {
  const p = await getPraduga(simbol);
  console.log(`\n===== ${p.simbol} (venue: ${p.venue}) =====`);
  console.log(`harga kini ${p.hargaKini} · ubah24j ${p.ubah24jPct}`);
  if (p.legNaik) console.log(`LEG NAIK: ${p.legNaik.dasarHari} $${p.legNaik.dasar} → ${p.legNaik.puncakHari} $${p.legNaik.puncak} ×${p.legNaik.faktor} (${p.legNaik.pctPerHari}%/hari, jalan=${p.legNaik.masihJalan}, distPuncak=${p.legNaik.distPuncakPct}%)`);
  if (p.legTurun) console.log(`LEG TURUN: ${p.legTurun.puncakHari} $${p.legTurun.puncak} → ${p.legTurun.dasarHari} $${p.legTurun.dasar} ×${p.legTurun.faktor} (jalan=${p.legTurun.masihJalan})`);
  if (!p.legNaik && !p.legTurun) console.log('tanpa leg ≥2x pada 14 hari — jujur');
  console.log(`TANGGA NAIK (${p.tanggaNaik.length}):`);
  for (const t of p.tanggaNaik) console.log(`  $${t.harga} [${t.jenis} ×${t.rasio}] +${t.jarakPct}% eta ${t.etaHari}hr (${t.etaTanggal}) peluang ${t.peluang} (${t.peluangSumber})`);
  console.log(`TANGGA TURUN (${p.tanggaTurun.length}):`);
  for (const t of p.tanggaTurun) console.log(`  $${t.harga} [${t.jenis} ×${t.rasio}] ${t.jarakPct}% eta ${t.etaHari}hr peluang ${t.peluang} (${t.peluangSumber})`);
  console.log(`KALIBRASI: nNaik=${p.kalibrasi.nLegNaik} nTurun=${p.kalibrasi.nLegTurun} baseNaik=${p.kalibrasi.baseRateNaikLanjut} baseTurun=${p.kalibrasi.baseRateTurunLanjut}`);
  console.log(`  jujur: ${p.kalibrasi.jujur}`);
  for (const r of p.kalibrasi.riwayat) console.log(`  leg ${r.arah} ${r.mulaiHari} $${r.mulaiHarga}→${r.akhirHari} $${r.akhirHarga} ×${r.faktor} = ${r.nasib} ekstensi: ${r.ekstensiTercapai.join(',') || '-'}`);
  if (p.bedah) console.log(`BEDAH: faktor ×${p.bedah.faktor} · klaim peta $${p.bedah.klaimPeta} (${p.bedah.klaimPetaSumber}) · MELESET ×${p.bedah.melesetFaktor} · bar brutal ${p.bedah.barBrutal ? `${p.bedah.barBrutal.hari} ${p.bedah.barBrutal.dariOpen}→${p.bedah.barBrutal.keClose} (${p.bedah.barBrutal.pct}%)` : '-'} · puncakLive ${p.bedah.puncakLive}`);
  console.log(`VONIS PARABOLA: ${p.vonis.kode} ${p.vonis.skor}/100 — ${p.vonis.teks.slice(0, 160)}...`);
  for (const b of p.vonis.bukti) console.log(`  ${b.b}: v=${b.v} — ${b.ket}`);
  console.log(`VONIS TEKNIS (H5): ${p.vonisTeknisKasar.kode} — ${p.vonisTeknisKasar.teks}`);
  console.log(`LUKA TERUKIR: ${p.luka.length} — ${p.luka.slice(-2).map((l) => `${l.arah} ${l.dasarHari}→${l.puncakHari} ×${l.melesetFaktor}`).join(' | ') || '-'}`);
}

await bedahSatu('EVAAUSDT');
await bedahSatu('ELSAUSDT');
console.log('\nUJI-PRADUGA SELESAI');
