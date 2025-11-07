import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Keyword, Brief, SeoIssue } from "../types";

const API_KEY_STORAGE_KEY = 'gemini-api-key';

const getAiClient = () => {
  const apiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
  if (!apiKey) {
    throw new Error("API Key không được tìm thấy. Vui lòng vào Cài đặt để thêm API Key của bạn.");
  }
  return new GoogleGenAI({ apiKey });
};

const keywordSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        kw: { type: Type.STRING, description: "The keyword idea." },
        volume: { type: Type.NUMBER, description: "Estimated monthly search volume (e.g., 1200)." },
        kd: { type: Type.NUMBER, description: "Keyword difficulty score from 1 to 100." },
        intent: { type: Type.STRING, description: "Search intent: Informational, Navigational, Commercial, or Transactional." },
        cluster: { type: Type.STRING, description: "The topic cluster this keyword belongs to." },
      },
      required: ["kw", "volume", "kd", "intent", "cluster"],
    },
};

export const discoverKeywords = async (seed: string): Promise<Keyword[]> => {
  const prompt = `Act as a senior SEO specialist. For the seed keyword "${seed}", generate a list of 15 related keywords. Include realistic search volume, keyword difficulty, search intent, and group them into relevant topic clusters. Provide the output as a JSON array.`;

  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: keywordSchema,
      },
    });

    const jsonText = response.text.trim();
    const keywords: Keyword[] = JSON.parse(jsonText);
    return keywords;
  } catch (error) {
    console.error("Error discovering keywords:", error);
    if (error instanceof Error) {
        throw new Error(error.message);
    }
    throw new Error("Không thể lấy đề xuất từ khóa từ Gemini API.");
  }
};

const briefSchema = {
    type: Type.OBJECT,
    properties: {
        targetKeyword: { type: Type.STRING },
        titleIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
        outline: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    level: { type: Type.NUMBER, description: "Heading level, e.g., 1 for H1, 2 for H2." },
                    text: { type: Type.STRING, description: "The heading text." },
                },
                 required: ["level", "text"],
            },
        },
        entities: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Important entities or concepts to include." },
        wordCount: { type: Type.NUMBER, description: "Recommended word count." },
        cta: { type: Type.STRING, description: "A relevant call-to-action." },
        schemaType: { type: Type.STRING, description: "Suggested Schema.org type (e.g., Article, FAQPage)." },
    },
    required: ["targetKeyword", "titleIdeas", "outline", "entities", "wordCount", "cta", "schemaType"],
};

export const generateBrief = async (targetKeyword: string): Promise<Brief> => {
    const prompt = `Create a detailed SEO content brief for the target keyword "${targetKeyword}". Analyze the likely SERP and user intent. The brief should include 3 compelling title ideas, a logical content outline with H2 and H3 headings, a list of 5-7 key entities to mention, a recommended word count, a clear call-to-action, and a suggested Schema.org type.`;

    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: briefSchema,
            },
        });
        const jsonText = response.text.trim();
        const brief: Brief = JSON.parse(jsonText);
        return brief;
    } catch (error) {
        console.error("Error generating brief:", error);
        if (error instanceof Error) {
            throw new Error(error.message);
        }
        throw new Error("Không thể tạo dàn ý từ Gemini API.");
    }
}

export const writeDraft = async (briefOrOutline: string): Promise<string> => {
    const prompt = `You are an expert SEO content writer. Based on the following brief/outline, write a comprehensive, engaging, and well-structured article in Markdown format. Ensure the tone is helpful and authoritative. Adhere to the structure provided.
    
    Brief/Outline:
    ---
    ${briefOrOutline}
    ---
    
    Start the article with an H1 heading. Use H2s for main sections and H3s for sub-sections. Use Markdown for lists, bold, and italics where appropriate.`;

     try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                temperature: 0.6,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error writing draft:", error);
        if (error instanceof Error) {
            throw new Error(error.message);
        }
        throw new Error("Không thể viết bản nháp từ Gemini API.");
    }
}

const translateToEnglish = async (text: string): Promise<string> => {
    const prompt = `Translate the following Vietnamese text to English for an image generation prompt. Return only the translated text, without any preamble or quotation marks.
    
    Vietnamese text: "${text}"`;

    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error translating text:", error);
        // Fallback to original text if translation fails
        return text;
    }
};

export const generateImageForPrompt = async (prompt: string): Promise<string> => {
    try {
        const ai = getAiClient();
        // Translate the Vietnamese prompt to English for better compatibility with the image model
        const englishPrompt = await translateToEnglish(prompt);
        
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: englishPrompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png'
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            return response.generatedImages[0].image.imageBytes;
        }
        
        throw new Error("No image data found in the response.");

    } catch (error) {
        console.error("Error generating image:", error);
        if (error instanceof Error) {
            throw new Error(error.message);
        }
        throw new Error("Không thể tạo hình ảnh từ Gemini API.");
    }
};