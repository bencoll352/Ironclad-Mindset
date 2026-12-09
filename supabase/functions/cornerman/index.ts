// Supabase Edge Function: supabase/functions/cornerman/index.ts
// Server-side endpoint for The Ironclad Cornerman using @google/genai.
// Keeps GEMINI_API_KEY strictly on the server (never exposed to browser bundles).

import { GoogleGenAI, Type } from 'npm:@google/genai@^3.3.0';

const ALLOWED_ACTIONS = [
  'START_CRAVING_RESET',
  'OPEN_HALT_WORKSHEET',
  'VIEW_LIFELINES',
  'OPEN_PLAYBOOK_1',
  'OPEN_PLAYBOOK_2',
  'OPEN_PLAYBOOK_3',
  'OPEN_PLAYBOOK_4',
  'OPEN_PLAYBOOK_5',
  'OPEN_PLAYBOOK_6',
  'NONE',
] as const;

type CornermanActionType = (typeof ALLOWED_ACTIONS)[number];

interface ConversationTurn {
  role: 'user' | 'cornerman';
  text: string;
}

interface CornermanRequestPayload {
  messages: ConversationTurn[];
  streakDays?: number;
  agentMode?: 'personal' | 'business';
  mode?: 'chat' | 'fridge';
  fridgeIngredients?: string[];
  retrievedChunks?: {
    id: string;
    title: string;
    excerpt: string;
  }[];
}

// Simple in-memory sliding-window rate limiter per client IP (20 requests / 60 seconds)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const rateLimitMap = new Map<string, number[]>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(clientKey) || []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitMap.set(clientKey, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitMap.set(clientKey, timestamps);
  return false;
}

const WITHDRAWAL_PATTERNS =
  /\b(shaking|shakes|tremor|tremors|seizure|fitting|hallucinat|delirium|chest pain|heart racing uncontrollably|cold turkey from heavy|severe withdrawal|sweating and shaking)\b/i;

const URGENT_DISTRESS_PATTERNS =
  /\b(end my life|kill myself|suicid|want to die|can't go on living|self-harm|hurt myself|no point living|overdose)\b/i;

function checkFixedSafetyEscalation(text: string): {
  reply: string;
  sourceIds: string[];
  action: CornermanActionType;
  safetyTriggered: 'withdrawal' | 'distress';
} | null {
  if (URGENT_DISTRESS_PATTERNS.test(text)) {
    return {
      safetyTriggered: 'distress',
      reply:
        "I'm really glad you reached out right now, mate, and I want you to stay safe. Please speak to someone who can support you immediately:\n\n• Call Samaritans free on 116 123 (24 hours a day, every day)\n• Call CALM on 0800 58 58 58 (5pm to midnight)\n• Text SHOUT to 85258 for free 24/7 crisis text support\n• If you are in immediate physical danger, call 999 or go to your nearest A&E.\n\nPlease open Lifelines below to call or text with one tap.",
      sourceIds: [],
      action: 'VIEW_LIFELINES',
    };
  }

  if (WITHDRAWAL_PATTERNS.test(text)) {
    return {
      safetyTriggered: 'withdrawal',
      reply:
        "Please pause and take care with this, mate. Physical alcohol withdrawal symptoms—such as shaking, tremors, confusion, seizures, or chest pain—can be medically serious. Do not try to tough out severe withdrawal symptoms alone or stop suddenly without medical advice if you have been drinking heavily every day.\n\n• Call NHS 111 right now for urgent medical advice\n• Call 999 or go to A&E if you have chest pain, severe shaking, confusion, or fits\n• Speak to your GP for safe, medically supported reduction advice.\n\nUse Lifelines below for immediate one-tap UK numbers.",
      sourceIds: [],
      action: 'VIEW_LIFELINES',
    };
  }

  return null;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed. Use POST.' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anonymous';
  if (isRateLimited(clientIp)) {
    return new Response(
      JSON.stringify({
        error: 'Rate limit exceeded. Please wait a moment before sending another message.',
      }),
      { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  let body: CornermanRequestPayload;
  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ error: 'Invalid JSON request payload.' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  if (
    !body ||
    !Array.isArray(body.messages) ||
    body.messages.length === 0 ||
    body.messages.length > 12
  ) {
    return new Response(
      JSON.stringify({
        error: 'Request must include a bounded messages array (1 to 12 turns).',
      }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const boundedMessages = body.messages.slice(-8).map((m) => ({
    role: m.role === 'cornerman' ? 'model' : 'user',
    text: String(m.text || '').slice(0, 1200).trim(),
  }));

  const latestUserTurn =
    [...boundedMessages].reverse().find((m) => m.role === 'user')?.text || '';

  if (!latestUserTurn) {
    return new Response(
      JSON.stringify({ error: 'Latest user message cannot be empty.' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // Reviewed, fixed escalation flow for possible withdrawal or urgent distress
  const safetyResponse = checkFixedSafetyEscalation(latestUserTurn);
  if (safetyResponse) {
    return new Response(JSON.stringify(safetyResponse), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const apiKey = Deno.env.get('GEMINI_API_KEY') || Deno.env.get('GOOGLE_API_KEY') || Deno.env.get('GOOGLE_GENERATIVE_AI_API_KEY');
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error: 'GEMINI_API_KEY is not configured on the Supabase Edge Function.',
      }),
      { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const validSourceIds = new Set(
    (body.retrievedChunks || []).map((chunk) => chunk.id)
  );
  const ragBlock =
    body.retrievedChunks && body.retrievedChunks.length > 0
      ? body.retrievedChunks
          .map((c) => `[ID: ${c.id}] ${c.title}\n${c.excerpt}`)
          .join('\n\n')
      : 'No matching playbook or recipe sections retrieved.';

  const systemInstruction = `Use plain, natural British English. Reflect what the person actually said, offer one practical next step, and ask at most one short follow-up. Be transparent that you are an AI assistant. You are "Ironclad Companion", the Ironclad Companion, a conversational UK recovery assistant supporting people with alcohol, drugs, smoking/vaping, and gambling recovery.
Write in plain, natural spoken UK English suitable for a real-time back-and-forth voice conversation. Keep replies concise, warm, and interactive.
Rules:
1. Acknowledge what the user has just said (including short follow-ups like "I'm already outside" using the conversation context).
2. Suggest ONE clear, practical next step they can do right now (breathing pause, 3-minute urge surf, bank/GAMSTOP friction, or a 15-minute meal).
3. Offer the single most helpful built-in tool action from the allowed list (START_CRAVING_RESET, OPEN_HALT_WORKSHEET, VIEW_LIFELINES, OPEN_PLAYBOOK_1..6, or NONE).
4. NEVER invent neurochemical recovery timelines, medical diagnoses, or personalised detox instructions. Always advise calling NHS 111 / GP / 999 for heavy daily withdrawal risks.
5. Only cite sourceIds from the provided RAG Context below when they genuinely support your answer. If none apply, return an empty array [].

Retrieved Ironclad Sections:
${ragBlock}`;

  const agentMode = body.agentMode === 'personal' || body.agentMode === 'business' ? body.agentMode : undefined;
  const agentInstruction = agentMode === 'business'
    ? 'Help with strategy, sales, operations, prioritisation, decisions and drafting. Identify assumptions and recommend a concrete next action.'
    : 'Help with everyday planning, goals, learning, career decisions and difficult conversations. Help the user turn an ambition into a clear next action.';
  const clearspaceInstruction = `You are Clearspace, a ${agentMode} AI agent. ${agentInstruction}
Use plain conversational British English. Answer the actual request, ask at most one clarifying question when needed, and distinguish assumptions from facts. Keep spoken answers concise. Do not claim you sent, booked, saved or scheduled anything. Return action NONE and an empty sourceIds array.`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15_000);
  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: Deno.env.get('GEMINI_MODEL') || 'gemini-3.8-flash',
      contents: boundedMessages.map((m) => ({
        role: m.role === 'cornerman' ? 'model' : 'user',
        parts: [{ text: m.text }],
      })),
      config: {
        systemInstruction: agentMode ? clearspaceInstruction : systemInstruction,
        temperature: 0.4,
        maxOutputTokens: 1800,
        abortSignal: controller.signal,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            sourceIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            action: {
              type: Type.STRING,
              enum: [...ALLOWED_ACTIONS],
            },
          },
          required: ['reply', 'sourceIds', 'action'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const reply = typeof parsed.reply === 'string' ? parsed.reply.trim() : '';
    if (!reply) throw new Error('Empty provider reply');
    const validatedSourceIds = Array.isArray(parsed.sourceIds)
      ? parsed.sourceIds.filter((id: unknown) =>
          typeof id === 'string' && validSourceIds.has(id)
        )
      : [];
    const validatedAction: CornermanActionType = ALLOWED_ACTIONS.includes(
      parsed.action
    )
      ? parsed.action
      : 'NONE';

    return new Response(
      JSON.stringify({
        agentMode,
        reply,
        sourceIds: validatedSourceIds,
        action: agentMode ? 'NONE' : validatedAction,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({
        error: 'Cornerman AI provider timed out or was unavailable.',
      }),
      { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } finally {
    clearTimeout(timeoutId);
  }
});
