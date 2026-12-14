export function mulai({ scene, camera, renderer }) {
  const p = document.createElement('div');
  p.style.cssText = 'position:fixed;inset:0;overflow:auto;background:#15151c;color:#eee;padding:12px;z-index:10;font:14px sans-serif';
  p.innerHTML = `
    <h3>Analisa &amp; validasi AI Vision</h3>
    <div style="display:flex;gap:6px"><img id="ref" style="width:50%"><img id="hasil" style="width:50%"></div>
    <p><input id="key" type="password" placeholder="GEMINI_API_KEY" style="width:100%"></p>
    <p><input id="model" value="gemini-3.8-flash" style="width:100%"></p>
    <button id="cek">Analisa</button> <button id="salin">Salin laporan</button>
    <pre id="lapor" style="white-space:pre-wrap"></pre>`;
  document.body.appendChild(p);
  const $ = (id) => p.querySelector('#' + id);

  renderer.render(scene, camera);
  const render = renderer.domElement.toDataURL('image/png');
  $('hasil').src = render;
  $('ref').src = import.meta.env.BASE_URL + 'assets/references/ujicoba/2.jpg';

  $('cek').onclick = async () => {
    $('lapor').textContent = 'Menganalisa...';
    try {
      await $('ref').decode();
      const c = document.createElement('canvas');
      c.width = $('ref').naturalWidth;
      c.height = $('ref').naturalHeight;
      c.getContext('2d').drawImage($('ref'), 0, 0);
      const gambar = (url) => ({ inline_data: { mime_type: 'image/png', data: url.split(',')[1] } });
      const perintah = 'Gambar 1 = referensi, gambar 2 = render. Nilai HANYA minimarket dan jalan. Periksa apakah garis potong memangkas objek atau membawa sisa langit. Untuk keduanya beri: nama, status PASS/FAIL/UNVERIFIED, selisih posisi, ukuran, bentuk, warna dalam persen lebar/tinggi gambar, dan saran perbaikan. Jangan menebak bagian yang tertutup. Jangan PASS jika hanya mirip blok warna. Jawab JSON.';
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${$('model').value.trim()}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': $('key').value.trim() },
        body: JSON.stringify({
          contents: [{ parts: [{ text: perintah }, gambar(c.toDataURL('image/png')), gambar(render)] }],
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
