import Groq from "groq-sdk";

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req) {
  try {
    const body = await req.json();
    const { imageBase64 } = body;

    if (!imageBase64) {
      return Response.json({ error: "No image provided" }, { status: 400 });
    }

    // Check image size — reject if too large
    const sizeInMB = (imageBase64.length * 0.75) / (1024 * 1024);
    if (sizeInMB > 4) {
      return Response.json({ error: "Image too large. Max 4MB." }, { status: 400 });
    }

    const response = await client.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      max_tokens: 500,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
              },
            },
            {
              type: "text",
              text: `You are a rural health assistant in India helping an ASHA worker.
Analyse this image of a patient's wound or skin condition.
Return ONLY raw JSON with no markdown, no backticks, no explanation:
{
  "condition": "one line description of what you see",
  "severity": "MILD or MODERATE or SEVERE",
  "recommendation": "what the ASHA worker should do next",
  "referral_needed": true or false
}`,
            },
          ],
        },
      ],
    });

    const text = response.choices[0].message.content;

    // Strip markdown if Groq adds backticks
    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const json = JSON.parse(cleaned);
    return Response.json(json);

  } catch (error) {
    console.error("Image analysis error:", error.message);

    // Always return JSON — never let HTML leak to frontend
    return Response.json(
      { error: error.message || "Image analysis failed" },
      { status: 500 }
    );
  }
}