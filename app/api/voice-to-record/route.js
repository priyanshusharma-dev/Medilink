import Groq from "groq-sdk";

const client = new Groq({ 
  apiKey: process.env.GROQ_API_KEY 
});

export async function POST(req) {
  try {
    const { transcript } = await req.json();

    const response = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 1000,
      messages: [
        {
          role: "system",
          content: `You are a rural health assistant in India.
Extract patient info from health worker speech.
Return ONLY this JSON, nothing else, no explanation:
{
  "name": "string or Unknown",
  "age": 0,
  "symptoms": ["symptom1", "symptom2"],
  "duration": "string",
  "language": "Hindi or English",
  "triage": "LOW or MEDIUM or HIGH",
  "referral": false,
  "summary": "one line in English"
}`
        },
        { 
          role: "user", 
          content: transcript 
        }
      ],
    });

    // const text = response.choices[0].message.content;
    // const json = JSON.parse(text);
    // return Response.json(json);
    const text = response.choices[0].message.content;
    const clean = text.replace(/```json|```/g, "").trim(); // add this
    const json = JSON.parse(clean); // parse clean version
    return Response.json(json);

  } catch (error) {
    console.error("Error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}