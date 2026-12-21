import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HTML = path.join(ROOT, 'public', 'prototype_v2.1.html');
const AUDIO = path.join(ROOT, 'public', 'assets', 'audio', 'prototype_v2.1-vo.wav');
const OUT_DIR = path.join(ROOT, 'dist-render');
const VIDEO = path.join(OUT_DIR, 'prototype_v2.1.mp4');
const POSTER = path.join(OUT_DIR, 'poster.png');
const REPORT = path.join(OUT_DIR, 'render-report.json');
const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

function requireFile(file, label) {
  try {
    execFileSync('test', ['-f', file]);
  } catch {
    throw new Error(`${label} tidak ditemukan: ${file}`);
  }
}

function probe(file) {
  const raw = execFileSync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration,size:stream=codec_type,width,height,sample_rate,channels',
    '-of', 'json',
    file,
  ], { encoding: 'utf8' });
  return JSON.parse(raw);
}

async function writeFrame(stream, buffer) {
  if (!stream.write(buffer)) {
    await once(stream, 'drain');
  }
}

async function main() {
  requireFile(HTML, 'HTML prototipe');
  requireFile(AUDIO, 'Audio VO');
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.rm(VIDEO, { force: true });
  await fs.rm(POSTER, { force: true });

  const audioProbe = probe(AUDIO);
  const audioDuration = Number(audioProbe.format?.duration);
  if (!Number.isFinite(audioDuration) || audioDuration <= 0) {
    throw new Error('Durasi VO tidak dapat dibaca oleh ffprobe.');
  }
  const totalFrames = Math.floor(audioDuration * FPS + 1e-6);
  if (totalFrames < 1) throw new Error('Jumlah frame render tidak valid.');

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  let ffmpeg;
  let stderr = '';
  try {
    const context = await browser.newContext({
      viewport: { width: 540, height: 960 },
      deviceScaleFactor: 2,
      colorScheme: 'light',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(pathToFileURL(HTML).href, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.__t && window.__t.render));

    const meta = await page.evaluate(() => ({
      panels: window.__t.panels,
      referenceDuration: window.__t.referenceDuration,
      canvas: window.__t.canvas,
      finalPanelEnd: window.__t.T.at(-1).e,
    }));
    if (meta.panels !== 24) throw new Error(`Jumlah panel harus 24, ditemukan ${meta.panels}.`);
    if (meta.canvas?.width !== 540 || meta.canvas?.height !== 960) {
      throw new Error('Ukuran canvas sumber bukan 540x960.');
    }
    if (Math.abs(meta.referenceDuration / 1000 - audioDuration) > 0.25) {
      throw new Error(`Durasi VO (${audioDuration.toFixed(3)}s) berbeda dari referensi timeline HTML (${(meta.referenceDuration / 1000).toFixed(3)}s).`);
    }

    await page.evaluate(() => {
      document.documentElement.style.cssText = 'margin:0;padding:0;width:540px;height:960px;overflow:hidden;background:#fff';
      document.body.style.cssText = 'margin:0;padding:0;width:540px;height:960px;overflow:hidden;display:block;background:#fff';
      document.querySelectorAll('.r').forEach(element => { element.style.display = 'none'; });
      const canvas = document.getElementById('c');
      canvas.style.cssText = 'display:block;width:540px;height:960px;margin:0;padding:0;border:0;border-radius:0;box-shadow:none';
      window.scrollTo(0, 0);
    });

    ffmpeg = spawn('ffmpeg', [
      '-y',
      '-f', 'image2pipe', '-vcodec', 'png', '-framerate', String(FPS), '-i', 'pipe:0',
      '-i', AUDIO,
      '-map', '0:v:0', '-map', '1:a:0',
      '-t', audioDuration.toFixed(3),
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19',
      '-pix_fmt', 'yuv420p', '-r', String(FPS),
      '-c:a', 'aac', '-b:a', '192k',
      '-movflags', '+faststart',
      VIDEO,
    ], { stdio: ['pipe', 'ignore', 'pipe'] });
    ffmpeg.stderr.on('data', chunk => {
      stderr = (stderr + chunk.toString()).slice(-12000);
    });
    const ffmpegClosed = once(ffmpeg, 'close');

    let posterWritten = false;
    const posterFrame = Math.min(totalFrames - 1, Math.round(18 * FPS));
    for (let frame = 0; frame < totalFrames; frame++) {
      const timeMs = frame * 1000 / FPS;
      await page.evaluate(ms => window.__t.render(ms), timeMs);
      const png = await page.locator('#c').screenshot({ type: 'png', scale: 'device', animations: 'disabled' });
      const width = png.readUInt32BE(16);
      const height = png.readUInt32BE(20);
      if (width !== WIDTH || height !== HEIGHT) {
        throw new Error(`Ukuran frame salah: ${width}x${height}, harus ${WIDTH}x${HEIGHT}.`);
      }
      if (frame === posterFrame) {
        await fs.writeFile(POSTER, png);
        posterWritten = true;
      }
      await writeFrame(ffmpeg.stdin, png);
      if (frame === 0 || (frame + 1) % 150 === 0 || frame + 1 === totalFrames) {
        process.stdout.write(`Render ${frame + 1}/${totalFrames} frame (${((frame + 1) / totalFrames * 100).toFixed(1)}%)\n`);
      }
      if (pageErrors.length) {
        throw new Error(`JavaScript runtime error: ${pageErrors.join(' | ')}`);
      }
    }
    ffmpeg.stdin.end();
    const [exitCode, signal] = await ffmpegClosed;
    if (exitCode !== 0) {
      throw new Error(`FFmpeg keluar dengan kode ${exitCode ?? signal}.\n${stderr}`);
    }
    if (!posterWritten) throw new Error('Poster render tidak terbentuk.');

    const videoProbe = probe(VIDEO);
    const videoStream = videoProbe.streams?.find(stream => stream.codec_type === 'video');
    const audioStream = videoProbe.streams?.find(stream => stream.codec_type === 'audio');
    const videoDuration = Number(videoProbe.format?.duration);
    if (!videoStream || videoStream.width !== WIDTH || videoStream.height !== HEIGHT) {
      throw new Error('Validasi resolusi MP4 gagal.');
    }
    if (!audioStream) throw new Error('Audio tidak ditemukan di dalam MP4.');
    if (Math.abs(videoDuration - audioDuration) > 0.20) {
      throw new Error(`Durasi MP4 ${videoDuration.toFixed(3)}s tidak sinkron dengan VO ${audioDuration.toFixed(3)}s.`);
    }

    const report = {
      status: 'PASS',
      source: 'public/prototype_v2.1.html',
      audio: 'public/assets/audio/prototype_v2.1-vo.wav',
      panels: meta.panels,
      timelineEndMs: meta.finalPanelEnd,
      fps: FPS,
      width: WIDTH,
      height: HEIGHT,
      frameCount: totalFrames,
      audioDurationSeconds: Number(audioDuration.toFixed(3)),
      videoDurationSeconds: Number(videoDuration.toFixed(3)),
      audioIncluded: true,
      poster: 'poster.png',
      video: 'prototype_v2.1.mp4',
    };
    await fs.writeFile(REPORT, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    console.log(`PASS: ${VIDEO}`);
    console.log(`PASS: ${WIDTH}x${HEIGHT} · ${FPS} fps · ${videoDuration.toFixed(2)}s · 24 panel · audio terpasang`);
  } finally {
    if (ffmpeg && ffmpeg.exitCode === null) {
      ffmpeg.stdin?.destroy();
      ffmpeg.kill('SIGTERM');
    }
    await browser.close();
  }
}

main().catch(error => {
  console.error(`GAGAL: ${error.stack || error.message}`);
  process.exitCode = 1;
});
