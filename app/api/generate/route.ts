import { NextRequest, NextResponse } from 'next/server';
let _clientPromise: Promise<any> | null = null;

async function getClient() {
  if (!_clientPromise) {
    _clientPromise = (async () => {
      const { default: OpenAI } = await import('openai');
      return new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: 'https://api.deepseek.com/v1' });
    })();
  }
  return _clientPromise;
}

export async function POST(req: NextRequest) {
  try {
    const { field1, field2, field3 } = await req.json();
    const client = await getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: `You are a bioethics specialist. Analyze this medical ethics case rigorously.

Scenario: {field1}
Demographics: {field2}
Ethical Conflict: {field3}

Provide: 1) Key facts and medically relevant details, 2) Identification of all stakeholders and their interests, 3) Mapping of the ethical conflict to established bioethics frameworks (autonomy, beneficence, non-maleficence, justice), 4) Analysis of relevant precedents (Tuskegee, HeLa cells, organ transplantation ethics, etc.), 5) The strongest arguments on each side, 6) Practical implications for clinical practice and policy, 7) A nuanced recommendation with stated assumptions and caveats. Be clinically informed and philosophically rigorous.` }],
    });
    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}