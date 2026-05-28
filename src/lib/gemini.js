export async function analyzeContract({
  apiKey,
  mode,
  country,
  region,
  language,
  targetDocBase64,
  targetDocType,
  firmDocBase64,
  firmDocType,
}) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const systemInstruction = `If the uploaded document is unreadable or too blurry to analyze, return ONLY this JSON: {"error": "I'm sorry, I couldn't clearly read the document. Could you please re-upload a clearer photo so I can provide an accurate analysis?"}. Otherwise respond only in JSON with no extra text.`;

  let prompt = "";
  let contents = [];

  const mainDocPart = {
    inlineData: {
      data: targetDocBase64,
      mimeType: targetDocType === "text/plain" ? "text/plain" : (targetDocType.includes("pdf") ? "application/pdf" : targetDocType),
    }
  };

  if (mode === "A") {
    prompt = `You are a legal document analyst. Analyze the attached agreement and respond in this exact JSON format:

{
  "summary": "Plain English summary in 5-6 sentences. No legal jargon. Write as if explaining to a non-lawyer.",

  "redFlags": [
    {
      "clause": "Name of the clause",
      "issue": "Why this is risky for the user",
      "severity": "high/medium"
    }
  ],

  "negotiationPoints": [
    {
      "clause": "Name of the clause",
      "suggestion": "What the user should ask for instead"
    }
  ],

  "standardClauses": [
    {
      "clause": "Name of the clause",
      "note": "Why this is acceptable"
    }
  ],

  "jurisdictionNote": "How the laws of ${country} and ${region} specifically affect this agreement. Mention any local regulations the user should know about."
}

Focus on protecting the interests of the person signing the agreement, not the party issuing it.
Jurisdiction: ${country}, ${region}
Respond only in JSON. No extra text.`;
    contents = [
      {
        role: "user",
        parts: [{ text: prompt }, mainDocPart]
      }
    ];
  } else {
    prompt = `Please compare the attached 'Firm Standard Contract' against the 'Vendor/Third-Party Contract'. Detect deviations where the vendor's terms are less favorable than the firm's standard. Remember to output ONLY valid JSON.`;
    const firmDocPart = {
      inlineData: {
        data: firmDocBase64,
        mimeType: firmDocType === "text/plain" ? "text/plain" : (firmDocType.includes("pdf") ? "application/pdf" : firmDocType),
      }
    };
    contents = [
      {
        role: "user",
        parts: [
          { text: "Here is the Firm Standard Contract:" },
          firmDocPart,
          { text: "Here is the Vendor/Third-Party Contract:" },
          mainDocPart,
          { text: prompt }
        ]
      }
    ];
  }

  const requestBody = {
    systemInstruction: {
      parts: [{ text: systemInstruction }]
    },
    contents,
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
    }
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API Error: ${response.statusText} - ${errText}`);
  }

  const data = await response.json();
  
  if (!data.candidates || data.candidates.length === 0) {
    throw new Error("No response generated from AI.");
  }

  const aiText = data.candidates[0].content.parts[0].text;
  let parsedResult;
  try {
    parsedResult = JSON.parse(aiText);
  } catch (e) {
    throw new Error("Failed to parse AI output. AI may not have returned valid JSON.");
  }

  if (parsedResult.error) {
    throw new Error(parsedResult.error);
  }

  return parsedResult;
}
