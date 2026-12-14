import { siap, gambarBocah, LEBAR_B, TINGGI_B } from '../character/bocah.js';

export async function mulai() {
  await siap;
  const p = document.createElement('div');
  p.style.cssText = 'position:fixed;inset:0;overflow:auto;background:#15151c;color:#eee;padding:12px;z-index:10;font:14px sans-serif';
  p.innerHTML = `
    <h3>Validasi karakter</h3>
    <img id="ref" style="width:45%">
    <p>4 pose jalan:</p><img id="hasil" style="width:100%;background:#8a8880">
    <p><input id="key" type="password" placeholder="GEMINI_API_KEY" style="width:100%"></p>
    <p><input id="model" value="gemini-3.8-flash" style="width:100%"></p>
    <button id="cek">Analisa</button> <button id="salin">Salin laporan</button>
    <pre id="lapor" style="white-space:pre-wrap"></pre>`;
  document.body.appendChild(p);
  const $ = (id) => p.querySelector('#' + id);

  const kecil = document.createElement('canvas');
  kecil.width = LEBAR_B; kecil.height = TINGGI_B;
  const strip = document.createElement('canvas');
  strip.width = LEBAR_B * 4 * 2; strip.height = TINGGI_B * 2;
  const s = strip.getContext('2d');
  s.imageSmoothingEnabled = false;
  [0, 0.25, 0.5, 0.75].forEach((fase, i) => {
    gambarBocah(kecil.getContext('2d'), fase, true);
    s.drawImage(kecil, i * LEBAR_B * 2, 0, LEBAR_B * 2, TINGGI_B * 2);
  });
  $('hasil').src = strip.toDataURL();
  $('ref').src = import.meta.env.BASE_URL + 'assets/characters/pixelart3.png';

  $('cek').onclick = async () => {
    $('lapor').textContent = 'Menganalisa...';
    try {
      await $('ref').decode();
      const c = document.createElement('canvas');
      c.width = $('ref').naturalWidth; c.height = $('ref').naturalHeight;
      c.getContext('2d').drawImage($('ref'), 0, 0);
      const gambar = (url) => ({ inline_data: { mime_type: 'image/png', data: url.split(',')[1] } });
      const perintah = 'Gambar 1 = referensi karakter. Gambar 2 = 4 pose siklus jalan hasil render. Nilai peci, kepala, wajah, baju, sarung, sandal, payung, proporsi, dan gerak kaki serta tangan. Tiap butir: status PASS/FAIL/UNVERIFIED, perbedaan, saran dalam satuan piksel pada kanvas 40x64. Jangan menebak yang tidak terlihat. Jawab JSON.';
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${$('model').value.trim()}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': $('key').value.trim() },
        body: JSON.stringify({
          contents: [{ parts: [{ text: perintah }, gambar(c.toDataURL('image/png')), gambar(strip.toDataURL())] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error?.message || r.status);
      $('lapor').textContent = d.candidates?.[0]?.content?.parts?.map((x) => x.text).join('') || 'Jawaban kosong';
    } catch (e) {
      $('lapor').textContent = 'GAGAL: ' + e.message;
    }
  };
  $('salin').onclick = () => navigator.clipboard.writeText($('lapor').textContent);
}
