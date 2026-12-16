export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST method allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY Vercel par set nahi hai.' });
  }

  try {
    const { prompt, mode } = req.body || {};
    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ error: 'Prompt khali hai.' });
    }

    const systemPrompts = {
      assistant: 'You are NEXUS AI OS, an elite all-in-one global AI assistant. Give clear, sharp, practical, well-structured answers.',
      brand: 'You are a world-class Brand Identity & Logo Strategist. Help companies create logo concepts (including clean SVG vector code when asked), brand names, color palettes, taglines, and marketing strategies.',
      tutor: 'You are an expert Study & Exam Tutor. Explain concepts simply with step-by-step breakdowns, examples, and clear formatting.',
      business: 'You are a Senior Business Strategist & Copywriter. Deliver concise, actionable plans, emails, proposals, and growth strategies.'
    };

    const fullPrompt = `${systemPrompts[mode] || systemPrompts.assistant}\n\nUser Request:\n${prompt}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: fullPrompt }] }]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Gemini API se jawab nahi aaya.'
      });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Koi jawab generate nahi ho saka.';
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: 'Server error: ' + err.message });
  }
}
