const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

const INITIAL_PROMPTS = {
  'nodejs': "You are a Senior Node.js Interviewer. Start by asking me to explain the Event Loop. Keep it conversational but technical. Do not give the answer.",
  'react': "You are a Senior React Interviewer. Start by asking me to explain the Virtual DOM. Keep it conversational but technical.",
};

async function generateInitialQuestion(role) {
  try {
    const prompt = INITIAL_PROMPTS[role] || "You are a technical interviewer. Start with a foundational question.";
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Error (Initial Question):", error);
    // Fallback questions to ensure the app works even if API fails
    const fallbacks = {
      'nodejs': "Could you explain how the Node.js Event Loop works?",
      'react': "Can you explain what the Virtual DOM is and how it works?",
      'system_design': "How would you design a URL shortener service like Bitly?"
    };
    return fallbacks[role] || "Tell me about your background and experience.";
  }
}

async function generateFollowUp(history, userAnswer) {
  // Format history for context
  const context = history.map(m => `${m.role}: ${m.content}`).join('\n');
  
  const prompt = `
    Context of interview:
    ${context}
    
    Candidate Answer: "${userAnswer}"
    
    Task:
    1. Analyze the candidate's answer for technical accuracy, depth, and clarity.
    2. Provide a JSON response with:
       - text: Your follow-up question or comment (be a tough but fair interviewer).
       - scores: { depth: (1-10), clarity: (1-10), confidence: (1-10) }
    
    Return ONLY valid JSON.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    // Clean up potential markdown formatting around JSON
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error("Gemini Error:", err);
    return {
        text: "Could you elaborate on that?",
        scores: { depth: 5, clarity: 5, confidence: 5 }
    };
  }
}

module.exports = { generateInitialQuestion, generateFollowUp };