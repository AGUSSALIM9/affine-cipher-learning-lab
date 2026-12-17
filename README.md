# Affine Cipher Learning Lab

Aplikasi web mandiri untuk mempelajari Affine Cipher berdasarkan contoh pada dokumen PDF.

## Menjalankan aplikasi

1. Buka `index.html` langsung di browser, atau
2. Jalankan server statis sederhana dari folder aplikasi:

```powershell
python -m http.server 8000
```

Kemudian buka `http://localhost:8000`.

## Fitur

- Enkripsi dan dekripsi Affine Cipher.
- Validasi kunci A dengan `FPB(A, 26)`.
- Perhitungan langkah demi langkah untuk setiap huruf.
- Preset contoh dokumen PDF dan kunci valid.
- Penjelasan rumus, pemetaan huruf, dan analisis kesalahan dokumen.
- Menjaga spasi serta tanda baca.

## Rumus

Enkripsi:

```text
E(x) = (A × x + B) mod 26
```

Dekripsi:

```text
D(y) = A⁻¹ × (y − B) mod 26
```

Kunci A harus memenuhi `FPB(A, 26) = 1`.

## Analisis contoh PDF

Dokumen menggunakan `A=30`, `B=70`, dan plaintext `UNNES`.

- `30 mod 26 = 4`
- `70 mod 26 = 18`
- Rumus setara dengan `E(x) = (4x + 18) mod 26`
- Hasil enkripsi adalah `USSIM`

Namun `FPB(30,26)=2`, sehingga 30 tidak memiliki invers modulo 26. Karena itu kunci PDF tidak dapat digunakan untuk dekripsi Affine Cipher yang benar.

## Pengujian

```powershell
npm test
```
