#!/usr/bin/env node
// Génère les audios de prononciation précâblés (mp3) pour tous les textes parlés de l'appli.
// Les fichiers sont nommés par un hash FNV-1a 32 bits du texte parlé (même fonction que speech.js).
// Usage : node scripts/generate-audio.mjs [--force] [--accent en-GB|en-US] [--dry]
// Prérequis : edge-tts (pip install edge-tts) dans le PATH, ou variable EDGE_TTS.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VOICES = { 'en-GB': 'en-GB-SoniaNeural', 'en-US': 'en-US-GuyNeural' };
const EDGE = process.env.EDGE_TTS || 'edge-tts';
const CONCURRENCY = 4;

const args = new Set(process.argv.slice(2));
const force = args.has('--force');
const dry = args.has('--dry');
const accents = [...args].filter(a => VOICES[a]).length ? [...args].filter(a => VOICES[a]) : Object.keys(VOICES);

function withoutParens(text) { return text.replace(/\s*\([^)]*\)/g, '').trim(); }
function toSpeechText(en) { return withoutParens(en).split(' / ').map(s => s.trim()).join('. '); }
// FNV-1a 32 bits sur les octets UTF-8 (doit rester identique à audioKey() dans public/js/speech.js)
function audioKey(text) {
  let h = 0x811c9dc5;
  for (const b of Buffer.from(text, 'utf8')) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

function loadTexts() {
  const code = fs.readFileSync(path.join(ROOT, 'public/js/data.js'), 'utf8');
  const sandbox = {};
  vm.runInNewContext(code + '\n;__out = { DATA, PHRASES };', sandbox);
  const raw = new Set(['Starboard tack']);
  for (const d of sandbox.__out.DATA || []) {
    raw.add(d.en);
    for (const c of d.confusers || []) raw.add(c);
  }
  for (const p of sandbox.__out.PHRASES || []) raw.add(p.en);
  const byKey = new Map();
  for (const r of raw) {
    if (typeof r !== 'string' || !r.trim()) continue;
    const spoken = toSpeechText(r);
    const key = audioKey(spoken);
    const prev = byKey.get(key);
    if (prev && prev !== spoken) throw new Error(`collision de hash ${key}: "${prev}" vs "${spoken}"`);
    byKey.set(key, spoken);
  }
  return byKey;
}

function tts(text, outFile) {
  return new Promise((resolve, reject) => {
    const p = spawn(EDGE, ['--voice', currentVoice, '--text', text, '--write-media', outFile], { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', d => { err += d; });
    p.on('close', c => c === 0 ? resolve() : reject(new Error(err.trim().slice(0, 200) || `exit ${c}`)));
  });
}

let currentVoice = '';

async function withRetry(text, outFile) {
  for (let i = 0; i < 4; i++) {
    try {
      await tts(text, outFile);
      if (fs.statSync(outFile).size > 500) return;
      throw new Error('fichier vide');
    } catch (e) {
      if (i === 3) throw e;
      await new Promise(r => setTimeout(r, 1500 * (i + 1)));
    }
  }
}

async function runPool(items, worker) {
  let next = 0, done = 0, failures = [];
  async function lane() {
    while (next < items.length) {
      const item = items[next++];
      try { await worker(item); } catch (e) { failures.push({ item, error: e.message }); }
      done++;
      if (done % 50 === 0) console.log(`  ${done}/${items.length}`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, lane));
  return failures;
}

const texts = loadTexts();
console.log(`${texts.size} textes parlés uniques`);
console.log('exemple:', audioKey(toSpeechText('Bow')), JSON.stringify(toSpeechText('Bow')));
if (dry) process.exit(0);

for (const accent of accents) {
  currentVoice = VOICES[accent];
  const dir = path.join(ROOT, 'public/audio', accent);
  fs.mkdirSync(dir, { recursive: true });
  const jobs = [];
  for (const [key, spoken] of texts) {
    const file = path.join(dir, `${key}.mp3`);
    if (!force && fs.existsSync(file) && fs.statSync(file).size > 500) continue;
    jobs.push({ key, spoken, file });
  }
  console.log(`${accent} (${currentVoice}) : ${jobs.length} fichiers à générer sur ${texts.size}`);
  const failures = await runPool(jobs, ({ spoken, file }) => withRetry(spoken, file));
  console.log(`${accent} : ${jobs.length - failures.length} ok, ${failures.length} échecs`);
  for (const f of failures.slice(0, 10)) console.log('  ÉCHEC', f.item.key, JSON.stringify(f.item.spoken), f.error);
  if (failures.length) process.exitCode = 1;
}
