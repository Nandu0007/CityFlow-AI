const testModel = async (model) => {
  const apiKey = 'AIzaSyAMmiIal3OTz02O8V83ZrrOXNO_4K5PSJs';
  const url = `https://generativelanguage.googleapis.com/v1beta/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: 'Hello' }] }]
    })
  });
  if (!res.ok) {
    const err = await res.json();
    console.log(model, 'ERROR:', err.error.message);
  } else {
    console.log(model, 'SUCCESS');
  }
};
testModel('models/gemini-2.5-flash');
testModel('models/gemini-2.0-flash');
testModel('models/gemini-pro');
testModel('models/gemini-1.5-flash');
