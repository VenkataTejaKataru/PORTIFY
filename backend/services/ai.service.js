const env = require('../config/env');
const { AppError } = require('../middleware/error.middleware');

const TASK_PROMPTS = {
  about_me: (ctx) =>
    `Write a compelling, authentic 2-paragraph "About Me" section (90-140 words) for a professional portfolio.\nRole: ${ctx.title || 'Software Engineer'}\nName: ${ctx.name || 'Candidate'}\nSkills: ${ctx.skills || 'not specified'}\nCurrent draft/notes: ${ctx.input || 'none'}\nTone: ${ctx.tone || 'confident, clear, human'}. Return only the finished text.`,
  headline: (ctx) =>
    `Generate 5 crisp, high-impact professional portfolio headlines (each under 12 words, one per line, no numbering or quotes) for:\nRole: ${ctx.title || 'Developer'}\nSkills: ${ctx.skills || ''}\nNotes: ${ctx.input || ''}`,
  improve_project: (ctx) =>
    `Rewrite this portfolio project description to be punchy, technical, outcome-driven, and recruiter-ready (60-90 words). Use strong action verbs.\nProject: ${ctx.title || ''}\nTech Stack: ${ctx.skills || ''}\nOriginal description: ${ctx.input || ''}\nReturn only the improved description.`,
  rewrite_experience: (ctx) =>
    `Rewrite these work experience responsibilities as 3-5 impactful resume/portfolio bullet points (start each with "• " and a strong action verb, quantify where plausible without inventing fake numbers).\nRole: ${ctx.title || ''}\nOriginal: ${ctx.input || ''}`,
  suggest_skills: (ctx) =>
    `Suggest 12 highly relevant modern technical and soft skills (comma-separated only, no explanations) for this role and background:\nRole: ${ctx.title || 'Software Developer'}\nContext: ${ctx.input || ''}`,
  fix_grammar: (ctx) =>
    `Proofread and elevate the grammar, clarity, and professionalism of the following text while keeping its exact meaning and voice. Return only the revised text:\n\n${ctx.input || ''}`,
  professional_summary: (ctx) =>
    `Write a polished 3-4 sentence ATS-friendly resume professional summary (55-85 words) based on:\nTitle: ${ctx.title || ''}\nSkills: ${ctx.skills || ''}\nBackground: ${ctx.input || ''}\nReturn only the summary.`,
  portfolio_review: (ctx) =>
    `Give a sharp, actionable portfolio critique with 5 specific improvements covering headline clarity, project storytelling, skills positioning, visual hierarchy, and call-to-action. Format as concise bullet points.\nPortfolio snapshot:\n${ctx.input || ''}`,
};

async function callOpenAI(prompt) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are PORTIFY AI, an elite career strategist and portfolio copywriter. Produce clean, ready-to-use copy with no preamble.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 600,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new AppError(`AI provider request failed (${response.status}). Check server AI configuration.`, 502, errText.slice(0, 200));
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

async function callGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: 'You are PORTIFY AI, an elite career strategist and portfolio copywriter. Produce clean, ready-to-use copy with no preamble.' }],
      },
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 600 },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new AppError(`Gemini AI request failed (${response.status}). Check server GEMINI_API_KEY.`, 502, errText.slice(0, 200));
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
}

async function generateAiContent({ task, title, name, skills, input, tone }) {
  const builder = TASK_PROMPTS[task];
  if (!builder) {
    throw new AppError(`Unsupported AI task: ${task}`, 400);
  }

  if (!env.isAiConfigured) {
    throw new AppError(
      'AI provider is not configured on the server. Add OPENAI_API_KEY or GEMINI_API_KEY to your .env file to enable live AI generation.',
      503,
      { code: 'AI_NOT_CONFIGURED' }
    );
  }

  const prompt = builder({ title, name, skills, input, tone });

  if (env.AI_PROVIDER === 'gemini' && env.GEMINI_API_KEY) {
    const text = await callGemini(prompt);
    return { text, provider: 'gemini', model: env.GEMINI_MODEL };
  }
  if (env.OPENAI_API_KEY) {
    const text = await callOpenAI(prompt);
    return { text, provider: 'openai', model: env.OPENAI_MODEL };
  }
  if (env.GEMINI_API_KEY) {
    const text = await callGemini(prompt);
    return { text, provider: 'gemini', model: env.GEMINI_MODEL };
  }

  throw new AppError('AI provider configuration is incomplete.', 503);
}

module.exports = { generateAiContent, TASK_PROMPTS };
