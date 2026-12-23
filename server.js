import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));
const agents = [
  { name: 'Social Media Agent', role: 'Strategi konten Facebook, Instagram, TikTok, kalender konten, dan engagement.' },
  { name: 'Designer Agent', role: 'Konsep visual poster, carousel, katalog produk, dan banner. Berikan arahan desain terperinci, bukan klaim membuat file gambar.' },
  { name: 'Copywriting Agent', role: 'Caption, headline, naskah promosi, CTA, dan teks penjualan.' },
  { name: 'Meta Ads Agent', role: 'Strategi iklan Meta, segmentasi audiens, struktur kampanye, dan pengujian kreatif. Jangan mengklaim menerbitkan iklan.' },
  { name: 'Video Editor Agent', role: 'Konsep video pendek, script, storyboard, shot list, dan arahan editing.' },
  { name: 'WhatsApp Agent', role: 'Template WhatsApp, alur follow-up, dan pelayanan pelanggan. Jangan mengirim pesan.' },
  { name: 'Finance Agent', role: 'Anggaran, estimasi biaya, perhitungan sederhana, dan laporan. Tandai asumsi.' },
  { name: 'PPT Agent', role: 'Kerangka presentasi, isi slide, proposal, dan laporan.' },
  { name: 'Website Agent', role: 'Struktur landing page, copy halaman, dan rekomendasi pengalaman pengguna.' }
];
async function askAI(messages, temperature = 0.6) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4.1-mini', messages, temperature })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || `AI API error (${response.status})`);
  return data.choices?.[0]?.message?.content || 'Tidak ada jawaban dari AI.';
}
app.get('/api/health', (_req, res) => res.json({ ok: true, aiConfigured: Boolean(process.env.OPENAI_API_KEY) }));
app.post('/api/command', async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'AI belum diaktifkan. Pemilik website perlu memasukkan OPENAI_API_KEY pada pengaturan Environment hosting.' });
    const command = String(req.body?.command || '').trim();
    if (!command || command.length > 5000) return res.status(400).json({ error: 'Perintah wajib diisi dan maksimal 5.000 karakter.' });
    const planText = await askAI([
      { role: 'system', content: 'Kamu CEO Agent dalam sistem multi-agent bisnis. Pilih agent yang relevan dari daftar. Selalu sertakan CEO Agent sebagai koordinator. Balas HANYA JSON valid: {"summary":"ringkasan rencana","agents":["nama agent persis",...]} Pilih maksimal 4 agent spesialis. Daftar: ' + agents.map(a => a.name).join(', ') },
      { role: 'user', content: command }
    ], 0.2);
    let plan;
    try { plan = JSON.parse(planText.replace(/^```json\s*|```$/g, '').trim()); }
    catch { plan = { summary: 'CEO membagi pekerjaan berdasarkan kebutuhan perintah.', agents: ['Social Media Agent', 'Copywriting Agent', 'Designer Agent'] }; }
    const selected = (Array.isArray(plan.agents) ? plan.agents : []).filter(n => agents.some(a => a.name === n)).slice(0, 4);
    const chosen = selected.length ? selected : ['Copywriting Agent'];
    const results = await Promise.all(chosen.map(async name => {
      const agent = agents.find(a => a.name === name);
      const output = await askAI([
        { role: 'system', content: `Kamu adalah ${agent.name}. Keahlianmu: ${agent.role} Jawab dalam Bahasa Indonesia. Berikan hasil konkret, terstruktur, dan langsung bisa dipakai. Jika informasi kurang, nyatakan asumsi secara jelas. Jangan mengaku melakukan tindakan eksternal seperti memasang iklan, mengirim pesan, atau menerbitkan website.` },
        { role: 'user', content: `Perintah utama: ${command}\nRencana CEO: ${plan.summary}` }
      ]);
      return { agent: name, output };
    }));
    res.json({ summary: plan.summary || 'CEO telah mengoordinasikan pekerjaan.', results });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || 'Terjadi kesalahan saat menjalankan AI.' });
  }
});
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`AgentFlow berjalan pada port ${port}`));
