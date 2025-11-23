import { GoogleGenAI } from "@google/genai";

// We assume the key is available. If not, the API call will fail gracefully in the UI catch block.
const apiKey = process.env.API_KEY || '';

let aiClient: GoogleGenAI | null = null;

const getClient = () => {
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
};

export const generateTextImprovement = async (
  text: string, 
  type: 'polish' | 'summarize' | 'continue'
): Promise<string> => {
  if (!apiKey) {
    return "请先配置 API KEY 才能使用 AI 功能。";
  }

  const client = getClient();
  
  let prompt = "";
  let systemInstruction = "";

  switch (type) {
    case 'polish':
      systemInstruction = "你是一个专业的中文写作助手。请优化用户提供的文本，使其更加通顺、专业、优美。保持原意不变，仅做润色。直接返回润色后的文本，不要包含任何解释。";
      prompt = `请润色以下文本：\n${text}`;
      break;
    case 'summarize':
      systemInstruction = "你是一个高效的总结助手。请阅读用户提供的文本，并生成一个简洁的摘要（bullet points 形式）。";
      prompt = `请总结以下文本：\n${text}`;
      break;
    case 'continue':
      systemInstruction = "你是一个创意写作助手。请根据用户提供的文本内容，续写下一段话。风格要与原文保持一致。";
      prompt = `请续写以下内容：\n${text}`;
      break;
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    return response.text || "AI 未返回内容。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 请求失败，请检查网络或 API Key。";
  }
};