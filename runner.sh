#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="${HOME}/04jadikancerita-ujicoba"
SRC_SPRITE="/storage/emulated/0/Download/pixelart3.png"
OLD_ASSET="public/assets/references/ujicoba/3.jpg"
NEW_ASSET="public/assets/characters/pixelart3.png"
DO_PUSH="${DO_PUSH:-0}"
LOG_FILE="runner-pixelart3.log"

cd "${REPO_DIR}"
: > "${LOG_FILE}"
exec > >(tee -a "${LOG_FILE}") 2>&1

CREATED_FILES=()
MOVED_FROM_OLD=0
COMMITTED=0

rollback() {
  local exit_code=$?
  set +e
  echo "[ROLLBACK] Terjadi kegagalan (exit=${exit_code}). Mengembalikan kondisi repository..."
  if [ "${COMMITTED}" -eq 1 ]; then
    git reset --hard HEAD~1 >/dev/null 2>&1 || true
  fi
  git checkout -- . >/dev/null 2>&1 || true
  if [ "${MOVED_FROM_OLD}" -eq 1 ] && [ ! -f "${OLD_ASSET}" ] && [ -f "${NEW_ASSET}" ]; then
    mkdir -p "$(dirname "${OLD_ASSET}")"
    cp -f "${NEW_ASSET}" "${OLD_ASSET}" >/dev/null 2>&1 || true
  fi
  for f in "${CREATED_FILES[@]}"; do
    [ -n "${f}" ] && rm -f "${f}" >/dev/null 2>&1 || true
  done
  echo "[ROLLBACK] Selesai. Cek 'git status -s' untuk memastikan keadaan bersih."
  exit "${exit_code}"
}

trap rollback ERR

echo "=== TAHAP 1: PREFLIGHT & AUDIT AWAL ==="
[ -d .git ] || { echo "Bukan repository git"; exit 1; }
CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
[ "${CURRENT_BRANCH}" = "main" ] || { echo "Branch saat ini '${CURRENT_BRANCH}', harus 'main'"; exit 1; }
[ -f "${SRC_SPRITE}" ] || { echo "File sumber tidak ditemukan: ${SRC_SPRITE}"; exit 1; }
[ -s "${SRC_SPRITE}" ] || { echo "File sumber kosong: ${SRC_SPRITE}"; exit 1; }
[ -f "${OLD_ASSET}" ] || { echo "Aset lama tidak ditemukan: ${OLD_ASSET}"; exit 1; }
[ -f "src/character/bocah.js" ] || { echo "src/character/bocah.js tidak ditemukan"; exit 1; }
[ -f "src/validation/aiKarakter.js" ] || { echo "src/validation/aiKarakter.js tidak ditemukan"; exit 1; }
[ -f "package.json" ] || { echo "package.json tidak ditemukan"; exit 1; }

ls -lh "${SRC_SPRITE}" "${OLD_ASSET}"
echo "--- Referensi 3.jpg sebelum perubahan ---"
grep -rn "3\.jpg" src public index.html package.json || true

echo "=== TAHAP 2: GANTI ASET KARAKTER ==="
mkdir -p "$(dirname "${NEW_ASSET}")"
if [ ! -f "${NEW_ASSET}" ]; then
  CREATED_FILES+=("${NEW_ASSET}")
fi
cp -f "${SRC_SPRITE}" "${NEW_ASSET}"
[ -s "${NEW_ASSET}" ] || { echo "Gagal menyalin ${NEW_ASSET}"; exit 1; }
cmp -s "${SRC_SPRITE}" "${NEW_ASSET}" || { echo "Verifikasi isi ${NEW_ASSET} gagal"; exit 1; }

rm -f "${OLD_ASSET}"
MOVED_FROM_OLD=1
[ ! -e "${OLD_ASSET}" ] || { echo "Gagal menghapus ${OLD_ASSET}"; exit 1; }

echo "=== TAHAP 3: PERBARUI REFERENSI & src/character/bocah.js ==="
node - << 'NODE'
const fs = require('fs');

function replaceAssetRef(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const next = content.replace(/assets\/references\/ujicoba\/3\.jpg/g, 'assets/characters/pixelart3.png');
  if (next === content) {
    throw new Error(`Target referensi 'assets/references/ujicoba/3.jpg' tidak ditemukan di ${filePath}`);
  }
  fs.writeFileSync(filePath, next, 'utf8');
}

replaceAssetRef('src/validation/aiKarakter.js');

const bocahCode = `import * as THREE from 'three';

export const LEBAR_B = 224;
export const TINGGI_B = 368;
let potongan = null;

function isBackgroundCandidate(r, g, b, a, bgR, bgG, bgB) {
  if (a === 0) return true;
  const distBg = Math.max(Math.abs(r - bgR), Math.abs(g - bgG), Math.abs(b - bgB));
  const isNearWhite = Math.min(r, g, b) >= 251;
  return distBg <= 16 || isNearWhite;
}

export const siap = (async () => {
  const img = new Image();
  img.src = import.meta.env.BASE_URL + 'assets/characters/pixelart3.png';
  await img.decode();
  const w = img.width, h = img.height;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h);
  const a = d.data;

  // Deteksi warna latar dari piksel sudut agar latar abu-abu/putih tepi terhapus tanpa memakan isi karakter
  const corners = [
    0,
    (w - 1) * 4,
    ((h - 1) * w) * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ];
  let sumR = 0, sumG = 0, sumB = 0, count = 0;
  for (const idx of corners) {
    if (a[idx + 3] > 0) {
      sumR += a[idx];
      sumG += a[idx + 1];
      sumB += a[idx + 2];
      count++;
    }
  }
  const bgR = count ? Math.round(sumR / count) : 128;
  const bgG = count ? Math.round(sumG / count) : 128;
  const bgB = count ? Math.round(sumB / count) : 128;

  const visited = new Uint8Array(w * h);
  const antre = [];
  const pushIfBg = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const pos = y * w + x;
    if (visited[pos]) return;
    const p = pos * 4;
    if (isBackgroundCandidate(a[p], a[p + 1], a[p + 2], a[p + 3], bgR, bgG, bgB)) {
      visited[pos] = 1;
      a[p + 3] = 0;
      antre.push(x, y);
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  while (antre.length) {
    const y = antre.pop();
    const x = antre.pop();
    pushIfBg(x + 1, y);
    pushIfBg(x - 1, y);
    pushIfBg(x, y + 1);
    pushIfBg(x, y - 1);
  }

  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!a[(y * w + x) * 4 + 3]) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }

  if (x1 < x0 || y1 < y0) {
    x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1;
  }

  g.putImageData(d, 0, 0);
  potongan = { c, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
})();

export function gambarBocah(g, fase = 0, gerak = false) {
  g.clearRect(0, 0, LEBAR_B, TINGGI_B);
  if (!potongan) return;
  const p = potongan;
  const s = Math.min((LEBAR_B - 16) / p.w, (TINGGI_B - 12) / p.h);
  const ayun = gerak ? Math.sin(fase * Math.PI * 2) : 0;
  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(LEBAR_B / 2, TINGGI_B - 2 - Math.abs(ayun) * 6);
  g.rotate(ayun * 0.035);
  g.drawImage(p.c, p.x, p.y, p.w, p.h, -p.w * s / 2, -p.h * s, p.w * s, p.h * s);
  g.restore();
}

export function pasangKarakter(scene, camera, renderer) {
  const c = document.createElement('canvas');
  c.width = LEBAR_B; c.height = TINGGI_B;
  const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c);
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  const L = LEBAR_B / 4, T = TINGGI_B / 4;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(L / 480, T / 480),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide })
  );
  const taruh = (x, kaki) => m.position.set((x - 135) / 480, (240 - kaki) / 480 + T / 960, 5);
  taruh(160, 420);
  scene.add(m);
  siap.then(() => { gambarBocah(g); t.needsUpdate = true; renderer.render(scene, camera); });

  function jalan() {
    const KIRI = 120, KANAN = 225, CEPAT = 18, SIKLUS = 0.9;
    renderer.setAnimationLoop((ms) => {
      const d = ms / 1000, panjang = KANAN - KIRI;
      const p = (d * CEPAT) % (panjang * 2);
      const maju = p < panjang;
      gambarBocah(g, (d / SIKLUS) % 1, true);
      t.needsUpdate = true;
      taruh(maju ? KIRI + p : KANAN - (p - panjang), 420);
      m.scale.x = maju ? 1 : -1;
      renderer.render(scene, camera);
    });
  }

  return { jalan };
}
`;

fs.writeFileSync('src/character/bocah.js', bocahCode, 'utf8');
NODE

echo "=== TAHAP 4: CEK REFERENSI TERSISA & SINTAKS ==="
if grep -rn "3\.jpg" src public index.html package.json; then
  echo "Masih ada referensi 3.jpg yang tersisa!"
  exit 1
fi

for js_file in $(find src -name '*.js' | sort); do
  node --check "${js_file}"
done

echo "=== TAHAP 5: BUILD PROYEK ==="
npm run build

echo "=== TAHAP 6: COMMIT & PUSH (JIKA DO_PUSH=1) ==="
git add -A
git commit -m "feat(character): ganti aset 3.jpg dengan pixelart3.png"
COMMITTED=1

if [ "${DO_PUSH}" = "1" ]; then
  git push origin main
  echo "Berhasil push ke origin/main. Periksa hasil visual di GitHub Pages."
else
  echo "Build & commit lokal sukses (DO_PUSH=${DO_PUSH}). Jalankan 'DO_PUSH=1 ./runner.sh' setelah dicek jika ingin push ke origin/main."
fi
