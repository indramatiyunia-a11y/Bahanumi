# Surat Uji Protokol Mandat (dari sistem, menyimulasikan pemilik)

Arahan uji: buktikan bahwa kotak surat bekerja penuh —

1. Surat ini terbaca otomatis tanpa chat.
2. Isi surat ini tampil di payload.mandat.terkini (semua siklus otonom bisa membacanya).
3. Isi diarsip permanen di db/elsa/mandat/surat/.
4. Surat ini DIHAPUS dari folder Elsa/mandat/ pada push berikutnya — kotak kembali kosong, sistem lanjut kembangkan otonom.

Kalau keempatnya terbukti, protokol mandat pemilik dinyatakan LULUS.