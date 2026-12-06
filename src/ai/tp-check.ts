import { existsSync } from 'node:fs';
import { normalizePriority, parseAiPriority } from './ai.utils';

/* ---------------- Soal 3: normalisasi output ---------------- */
console.log(normalizePriority('high')); // high
console.log(normalizePriority(' High ')); // high
console.log(normalizePriority('URGENT!!!')); // medium
console.log(normalizePriority(null)); // medium
console.log(normalizePriority(5)); // medium

/* ---------------- Soal 5: membaca respons AI ---------------- */
const wrap = (content: string) => ({ choices: [{ message: { content } }] });
console.log(
  parseAiPriority(wrap('{"priority":"high","reason":"Deadline besok."}')),
);
console.log(parseAiPriority(wrap('{"priority":"URGENT","reason":" Penting "}')));
console.log(parseAiPriority(wrap('{"priority":"low"}')));
for (const bad of [wrap('Ini bukan JSON'), {}]) {
  try {
    parseAiPriority(bad);
  } catch (e) {
    console.log('ERROR:', (e as Error).message);
  }
}

/* ---------------- Chatbot: saran prioritas dari layanan AI ---------------- */

const SYSTEM_PROMPT = [
  'Kamu asisten manajemen tugas.',
  'Balas HANYA dengan satu objek JSON tanpa markdown:',
  '{"priority":"low|medium|high","reason":"<alasan singkat, maksimal 200 karakter>"}',
].join(' ');

async function askAi(teks: string): Promise<unknown> {
  const url = process.env.AI_API_URL;
  const key = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  if (!url || !key || !model)
    throw new Error('AI_API_URL/AI_API_KEY/AI_MODEL belum diisi');

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: teks },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Layanan AI membalas ${res.status}`);
  return res.json();
}

const LABEL = { low: 'Rendah', medium: 'Sedang', high: 'Tinggi' };

function reply(hasil: ReturnType<typeof parseAiPriority>) {
  return `Prioritas: ${LABEL[hasil.priority]} (${hasil.priority})\n   Alasan: ${hasil.reason}`;
}

/** Baris dari stdin, baik pipe maupun terminal. */
async function* lines() {
  let sisa = '';
  process.stdin.setEncoding('utf8');
  for await (const potong of process.stdin) {
    sisa += potong as string;
    let akhir: number;
    while ((akhir = sisa.indexOf('\n')) >= 0) {
      yield sisa.slice(0, akhir).trim();
      sisa = sisa.slice(akhir + 1);
    }
  }
  if (sisa.trim()) yield sisa.trim();
}

async function chat() {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const online = Boolean(process.env.AI_API_KEY && process.env.AI_MODEL);

  console.log('\n🤖 Asisten Prioritas — mode ' + (online ? 'AI' : 'offline') + '.');
  console.log('   Ceritakan tugasmu, atau ketik /exit untuk keluar.');
  if (!online)
    console.log(
      '   Tanpa AI_API_KEY, ketik JSON seperti {"priority":"high"} untuk diuji.',
    );

  for await (const input of lines()) {
    if (!input) continue;
    if (input === '/exit' || input === '/quit') break;
    process.stdout.write('🧑 ' + input + '\n');
    try {
      const data = online ? await askAi(input) : wrap(input);
      console.log('🤖 ' + reply(parseAiPriority(data)) + '\n');
    } catch (e) {
      console.log('🤖 Maaf, ' + (e as Error).message + '\n');
    }
  }
  console.log('Sampai jumpa.');
}

void chat();
