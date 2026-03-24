/**
 * Utility for calling the Gemini 1.5 Pro Vision API locally.
 * Takes a Base64 image and returns structured violation data.
 */

export async function analyzeTrafficViolations(base64Image, apiKey) {
  if (!apiKey) {
    throw new Error('Gemini API Key is missing. Please configure it in City Settings.');
  }

  // Strip the data:image/jpeg;base64, prefix
  const base64Data = base64Image.split(',')[1];
  const mimeType = base64Image.split(';')[0].split(':')[1] || 'image/jpeg';

  const prompt = `
You are an expert AI Traffic Police Analyst. Analyze this traffic camera image/frame.
Identify all traffic violations occurring in the image. Be highly accurate.
Look for:
- Not wearing a helmet (on a motorcycle/scooter)
- Riding or driving on the footpath/sidewalk
- Wrong way driving
- Red light violation
- Triple riding on a two-wheeler
- Talking on mobile phone while driving
- No seatbelt

Return ONLY a valid JSON array of objects representing the violations.
Your response MUST start with [ and end with ] and be parsable by JSON.parse. Do not include markdown codeblocks (\`\`\`json).
If no violations are found, return an empty array: []

For each violation, use this exact structure:
{
  "violation": "e.g. Riding on Footpath, No Helmet",
  "severity": "critical|high|medium|low",
  "fine": <integer between 500 and 10000>,
  "emoji": "<a single relevant emoji, e.g. 🚶‍♂️, 🪖, 📱>",
  "vehicle": "Motorcycle|Car|Truck|Bus|Auto-Rickshaw|Pedestrian",
  "plate": "<extract license plate text if visible, otherwise return 'UNKNOWN'>",
  "confidence": <integer between 1 and 100 representing confidence>,
  "bbox": { 
    "x": <percent 0-100 indicating left position of violation object relative to image width>,
    "y": <percent 0-100 indicating top position relative to image height>,
    "w": <percent 0-100 indicating width width relative to image width>,
    "h": <percent 0-100 indicating height relative to image height>
  }
}

Example response for a motorcycle on the footpath with no helmet:
[
  {
    "violation": "Riding on Footpath",
    "severity": "high",
    "fine": 2000,
    "emoji": "🚶‍♂️",
    "vehicle": "Motorcycle",
    "plate": "UNKNOWN",
    "confidence": 98,
    "bbox": { "x": 40, "y": 50, "w": 20, "h": 30 }
  },
  {
    "violation": "No Helmet (Motorcyclist)",
    "severity": "medium",
    "fine": 1000,
    "emoji": "🪖",
    "vehicle": "Motorcycle",
    "plate": "UNKNOWN",
    "confidence": 99,
    "bbox": { "x": 40, "y": 50, "w": 20, "h": 30 }
  }
]
`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Data
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1, // Low temp for more deterministic JSON
          topK: 32,
          topP: 1,
          maxOutputTokens: 2048,
        }
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Failed to call Gemini API');
    }

    const data = await response.json();
    const textRaw = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    
    // Extract everything between the first [ and last ] to discard markdown tracking
    const arrayMatch = textRaw.match(/\[[\s\S]*\]/);
    let text = arrayMatch ? arrayMatch[0] : '[]';
    
    // Eradicate unescaped control characters (newlines/tabs break string literals in JSON.parse)
    text = text.replace(/[\n\r\t]+/g, ' ');

    let result = [];
    try {
      result = JSON.parse(text);
    } catch (parseError) {
      console.warn('Gemini JSON parsing salvaged safely:', parseError, text);
    }
    
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}
