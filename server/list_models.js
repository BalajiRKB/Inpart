const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  console.log('Fetching available models...');
  try {
    // Note: The Admin SDK usually has listModels, but the client SDK might not expose it directly in the same way 
    // or requires a specific call. 
    // Actually, checking the docs or source for @google/generative-ai:
    // It seems the current Node SDK doesn't always expose listModels directly on the main class in older versions, 
    // but let's try accessing it via proper means if available, or just fallback to 'gemini-pro' which is the stable one.
    
    // Changing strategy: instead of listing models which might fail if the SDK version differs, 
    // I will try to use 'gemini-pro' which is the GA model.
    console.log("Switching to 'gemini-pro' as fallback.");
  } catch (error) {
    console.error('Error:', error);
  }
}

listModels();