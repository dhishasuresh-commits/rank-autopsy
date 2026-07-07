// This file runs on the SERVER (Vercel turns anything in /api into a live endpoint).
// It holds your Anthropic API key as a secret environment variable — it never reaches
// the browser, so it's safe to put this whole project on public GitHub.

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Use POST.' });
    return;
  }

  // Optional gate: if you set an ACCESS_CODE environment variable in Vercel,
  // only people who type that code into the site can run a search.
  // Leave ACCESS_CODE unset if you don't want this.
  const requiredCode = process.env.ACCESS_CODE;
  if (requiredCode) {
    const provided = req.body && req.body.accessCode;
    if (provided !== requiredCode) {
      res.status(401).json({ error: 'Missing or incorrect access code.' });
      return;
    }
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error: 'Server has no ANTHROPIC_API_KEY set. Add it under Vercel → Project → Settings → Environment Variables, then redeploy.'
    });
    return;
  }

  const body = req.body || {};
  const query = (body.query || '').trim();
  const target = (body.target || '').trim();
  const engine = (body.engine || 'not sure').trim();

  if (!query || !target) {
    res.status(400).json({ error: 'Missing query or target.' });
    return;
  }

  const prompt = `You are a GEO (generative engine optimization) analyst investigating why a specific page/brand likely got surfaced or cited for a query, possibly by an AI answer engine.
Query: "${query}"
Page/brand that got cited: "${target}"
Where it was reportedly seen: ${engine}

Use web search to investigate:
1. Search the query itself to see what content currently surfaces around this topic.
2. Search for the specific page/brand combined with the query to find where it is discussed, reviewed, or mentioned across different content formats: long-form articles/blogs, long-form YouTube video, short-form video (TikTok/Shorts/Reels), forums or communities (Reddit etc.), review/comparison sites, and press/news mentions.
3. Assess how much independent corroboration exists across these formats — this is a documented factor in whether AI systems trust and cite a source.

After you finish searching, respond with ONLY a raw JSON object as your entire final message — no markdown code fences, no preamble sentences, no commentary before or after it. Use exactly this shape:
{"summary": "<2-3 sentence theory of why this page/brand likely got surfaced, grounded in what you actually found>", "corroboration_level": "<low|medium|high>", "sources": [{"type": "<one of: long_form_article, long_form_video, short_form_video, forum_community, review_comparison, press_mention, other>", "title": "<real title from search>", "url": "<real url from search>", "note": "<one sentence on relevance, max 16 words>"}], "drivers": ["<specific likely ranking driver tied to what you found, max 20 words>"]}

Include up to 8 of the most relevant sources total across categories (fewer is fine if that's what genuinely exists — do not invent sources). Include 3-5 drivers.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5',
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }],
        tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 8 }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      const msg = (data && data.error && data.error.message) || `Anthropic API error ${response.status}`;
      res.status(502).json({ error: msg });
      return;
    }

    res.status(200).json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
