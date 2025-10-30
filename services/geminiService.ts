
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const scriptGenerationModel = 'gemini-2.5-pro';
const imageGenerationModel = 'gemini-2.5-flash-image';
const styleAnalysisModel = 'gemini-2.5-flash';


interface ImageData {
  mimeType: string;
  data: string;
}

const scriptSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A catchy title for the 15-second ad.",
    },
    script_summary: {
      type: Type.STRING,
      description: "A brief summary of the ad's narrative or concept.",
    },
    frames: {
      type: Type.ARRAY,
      description: "An array of exactly 4 storyboard frames.",
      items: {
        type: Type.OBJECT,
        properties: {
          scene_number: {
            type: Type.INTEGER,
            description: "The scene number, from 1 to 4.",
          },
          prompt: {
            type: Type.STRING,
            description:
              "A detailed, visually rich prompt for an image generation AI to create this specific frame. Include camera angles, lighting, mood, and action.",
          },
          description: {
            type: Type.STRING,
            description:
              "A brief description of the shot for the user to understand the context.",
          },
        },
        required: ["scene_number", "prompt", "description"],
      },
    },
  },
  required: ["title", "script_summary", "frames"],
};

const styleSuggestionSchema = {
    type: Type.ARRAY,
    description: "An array of exactly 4 ad style suggestions.",
    items: {
      type: Type.OBJECT,
      properties: {
        style: {
          type: Type.STRING,
          description: "The name of the ad style (e.g., 'Apple Style', 'Cinematic')."
        },
        keywords: {
          type: Type.STRING,
          description: "A few keywords that describe the style, separated by commas."
        },
      },
      required: ['style', 'keywords'],
    },
  };

export async function analyzeImageForAdStyles(image: ImageData, exclude: string[] = []): Promise<string> {
    const userPrompt = `You are an expert creative director. Analyze the provided product image. Suggest 4 unique and compelling visual styles for a TV ad.
    **These styles MUST be creative and distinct from the following common presets: ${exclude.join(', ')}.**
    For each style, provide a creative style name and a few descriptive keywords that capture the theme. Your output must be a JSON array of objects, with each object having 'style' and 'keywords' properties.`;

    const imagePart = {
        inlineData: {
          mimeType: image.mimeType,
          data: image.data,
        },
      };
    const textPart = { text: userPrompt };

    const response = await ai.models.generateContent({
        model: styleAnalysisModel,
        contents: { parts: [textPart, imagePart] },
        config: {
          responseMimeType: "application/json",
          responseSchema: styleSuggestionSchema,
        },
      });
    
    return response.text;
}

export async function generateStyleImage(styleName: string, keywords: string): Promise<string> {
    let subjectFocus = "an abstract, evocative concept focusing on texture, lighting, and mood.";
    switch (styleName) {
        case 'Apple Clean Chic':
            subjectFocus = "a sleek, modern tech product like a smartphone or laptop, presented in a minimalist setting. The focus is on clean lines, high-key lighting, and a sense of sophisticated simplicity.";
            break;
        case 'Dior Style Elegance':
            subjectFocus = "a luxury perfume bottle or high-fashion accessory, surrounded by ethereal elements like soft fabrics, flowers, or delicate light. The mood is dreamy, elegant, and romantic.";
            break;
        case 'YSL Edgy Glamour':
            subjectFocus = "a bold cosmetic product like lipstick or nail polish, set against a dark, high-contrast background with dramatic lighting. The feel is modern, rebellious, and glamorous, with sharp angles and rich textures.";
            break;
        case 'Vintage Hollywood Glam':
            subjectFocus = "a classic luxury item like a pearl necklace or a vintage car, with dramatic, cinematic lighting reminiscent of old Hollywood films. The atmosphere is nostalgic, opulent, and timeless, with rich colors and soft focus.";
            break;
        case 'Nike Urban Energy':
            subjectFocus = 'an athlete in motion within a gritty, urban environment. The focus is on capturing dynamic movement, sweat, and determination with high-speed photography and powerful, contrasting light.';
            break;
        case 'Wes Anderson Quirky':
            subjectFocus = 'a peculiar object or character placed in a perfectly symmetrical, meticulously designed room with a distinct retro, pastel color palette. The shot is flat, centered, and feels like a diorama.';
            break;
        case 'Lush Organic & Natural':
            subjectFocus = 'a natural cosmetic or food product with its raw ingredients. Extreme close-ups on textures like water droplets on leaves or the grain of wood, with warm, natural sunlight.';
            break;
        case 'Red Bull Extreme Sports':
            subjectFocus = 'a thrilling, wide-angle shot from the first-person perspective of an extreme sports athlete. The image should convey speed, height, and adrenaline with lens flare and motion blur.';
            break;
        case 'IKEA Cozy & Minimal':
            subjectFocus = 'a beautifully simple and functional living space, bathed in warm, soft light, showing a candid moment of everyday life. The focus is on comfort, clean lines, and smart design.';
            break;
        case 'GoPro Adventure POV':
            subjectFocus = 'an immersive first-person view of an adventure in a rugged, natural landscape. A slight fisheye effect from a wide-angle lens captures the hands or gear of the adventurer, making the viewer feel present.';
            break;
    }

    const prompt = `Generate a visually stunning, high-quality promotional image that perfectly encapsulates the '${styleName}' aesthetic, rendered in a cinematic 16:9 aspect ratio. The image should look like a real advertisement for a luxury brand.

    **Image Subject:** The image should feature ${subjectFocus}
    
    **Core Keywords:** The overall aesthetic should be guided by these keywords: ${keywords}.
    
    This image will be used as a primary style inspiration. It must be powerful and clearly communicate the brand's identity. Do not include any text or logos.`;
    
    const textPart = { text: prompt };

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: imageGenerationModel,
        contents: { parts: [textPart] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const firstPart = response.candidates?.[0]?.content?.parts[0];
    if (firstPart && 'inlineData' in firstPart && firstPart.inlineData) {
        return firstPart.inlineData.data;
    }
    throw new Error(`Could not generate style image for ${styleName}.`);
}


export async function generateStoryboardScript(description: string, image: ImageData): Promise<string> {
    const userPrompt = `You are an expert creative director specializing in luxury brand advertisements. A user has provided a subject image (the product) and a description for the desired ad style: "${description}". Your task is to generate a concept for a high-end, 15-second ad that *perfectly embodies this style description*.

**Style Interpretation Mandate (HIGHEST PRIORITY):**
Before writing the script, you must first interpret this style description: "${description}". This interpretation will be the absolute foundation for every single word in your output. For each frame prompt you generate, you MUST explicitly include descriptive language derived from this style interpretation.

Here's how to translate style descriptions into concrete visual and cinematic instructions in your frame prompts:
-   If the description includes keywords like **'minimalist, clean, high-tech'**: Frame prompts SHOULD describe **high-key lighting**, a **monochromatic or muted color palette**, **minimalist environments** (like concrete lofts or empty studios), and **stable, precise camera work** (e.g., "a slow, controlled dolly shot," "a static, perfectly composed wide shot").
-   If the description includes keywords like **'elegant, romantic, dreamy'**: Frame prompts SHOULD describe **soft, diffused lighting**, a **pastel or golden color palette**, **ethereal settings** (like gardens in bloom or luxurious interiors), and **graceful, flowing camera movements** (e.g., "a gentle, sweeping crane shot," "a slow-motion pan revealing...").
-   If the description includes keywords like **'edgy, glamorous, dark, bold'**: Frame prompts SHOULD describe **high-contrast, dramatic lighting (chiaroscuro)**, a **bold, saturated color palette with deep blacks**, **urban or abstract settings at night**, and **dynamic, sharp camera work** (e.g., "a fast-paced whip pan," "a stark low-angle shot").
-   If the description includes keywords like **'classic, opulent, timeless'**: Frame prompts SHOULD describe **dramatic, cinematic lighting with soft focus**, a **rich, warm color palette (golds, deep reds)**, **opulent, grand settings** (like ballrooms or classic theaters), and **classic, sweeping camera movements** (e.g., "a grand, majestic crane shot," "a classic close-up with a subtle lens flare").

Your output must be a JSON object that includes a title, a script summary, and an array of exactly 4 storyboard frame prompts.

**CRITICAL INSTRUCTIONS for the 4 frame prompts:**

1.  **Narrative Arc & Pacing:** The 4 frames MUST tell a short, compelling, and coherent story. The plot, environment, and location must be consistent. Build a concise narrative. For example:
    *   **Frame 1 (Establishing Shot):** An atmospheric wide shot to establish the setting and mood.
    *   **Frame 2 (Interaction/Reveal):** A medium shot introducing a human element or action that reveals the product.
    *   **Frame 3 (Sensory/Detail):** An artistic close-up focusing on a sensory detail or symbolic visual effect.
    *   **Frame 4 (Hero Shot):** A final, memorable, and beautifully composed shot of the product.

2.  **ABSOLUTE SHOT DIVERSITY (NON-NEGOTIABLE):** This is the most important rule. You MUST use a wide variety of camera angles, distances, compositions, and movements across the 4 frames.
    *   **AVOID REPETITION:** Do NOT create multiple frames that are simple close-ups or medium shots. Each frame must be visually distinct.
    *   **VARY THE PERSPECTIVE:** Do not show the product from the same side or orientation in every shot. Each frame must present a fresh, new perspective on the subject.
    *   **USE DYNAMIC CAMERA MOVEMENT (运镜):** Do not just describe a static angle; describe the camera's *movement*. Each frame prompt MUST specify a distinct cinematic technique. Examples: "A dramatic low-angle orbit shot, with the camera circling the product slowly," "A fluid rack focus from a foreground element to the product," "A precise dolly zoom creating a sense of dramatic reveal," "An extreme close-up tracking shot across the product's surface." Failure to specify unique camera movement (运镜) for each frame is a failure to follow instructions.

3.  **Incorporate Symbolic Imagery & Effects (Be Creative!):**
    *   In one of the frames, creatively incorporate visual elements or special effects that represent the product's core ingredients or concepts.
    *   **Examples:** For a jasmine tea drink, have photorealistic jasmine flowers elegantly floating around the bottle. For a high-tech cosmetic, visualize glowing, abstract representations of its scientific ingredients.

4.  **Product as the Hero:** The story must revolve around the product. Human elements should complement the product, not overshadow it.

5.  **Aesthetic & Style FUSION:** This is the final, most crucial rule. The style description "${description}" and the requirement for diverse camera work are not separate. You must *fuse* them. For every single frame, your prompt must explicitly state both the stylistic elements (lighting, color, environment) AND the specific, unique camera movement (运镜).
    *   **Example of a good prompt for a 'minimalist' style:** "A slow, controlled dolly shot revealing the product on a stark concrete pedestal. The lighting is bright and even (high-key), and the color palette is a minimalist monochrome."
    *   **A prompt that only says "close up of the product" is an absolute failure and will be rejected.**`;

  const imagePart = {
    inlineData: {
      mimeType: image.mimeType,
      data: image.data,
    },
  };
  const textPart = { text: userPrompt };

  const response = await ai.models.generateContent({
    model: scriptGenerationModel,
    contents: { parts: [textPart, imagePart] },
    config: {
      responseMimeType: "application/json",
      responseSchema: scriptSchema,
      thinkingConfig: { thinkingBudget: 32768 },
    },
  });

  return response.text;
}

export async function generateStoryboardFrame(prompt: string, subjectImage: ImageData, themeDescription: string): Promise<string> {
    const imagePart = {
      inlineData: {
        mimeType: subjectImage.mimeType,
        data: subjectImage.data,
      },
    };
    const detailedPrompt = `
      **Primary Goal:** Generate a single, photorealistic frame for a luxury ad storyboard.
      
      **Core Style Mandate:** The visual style is paramount. The entire aesthetic of the generated frame MUST be a direct and strong reflection of this style: "${themeDescription}". This dictates everything:
      - **Color Palette & Grading:** Must strictly adhere to the style's color scheme.
      - **Lighting:** Must match the style's mood (e.g., high-key, chiaroscuro, soft, dramatic).
      - **Atmosphere:** The overall mood, grain, and texture must be consistent with the style.

      **Hero Product:** The user has provided a reference image of the product to be featured.
      **Scene Description:** You are to generate the frame for this scene: "${prompt}"

      **CRITICAL INSTRUCTIONS:**
      1.  **Style First:** The final image's look and feel must be dominated by the Core Style Mandate.
      2.  **Aspect Ratio:** The generated image MUST be in a cinematic 16:9 aspect ratio.
      3.  **Product Fidelity:** While adhering to the overall style, you MUST accurately and realistically render the product from the reference image within the new scene. Preserve its exact shape, color, and branding, but ensure its lighting and color grading are integrated into the scene's style. It should look like it *belongs* in this styled world.
      4.  **Seamless Integration:** Combine the product and the scene description seamlessly and artistically, following all style and prompt instructions.
    `;
    const textPart = { text: detailedPrompt };

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: imageGenerationModel,
        contents: { parts: [textPart, imagePart] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const firstPart = response.candidates?.[0]?.content?.parts[0];
    if (firstPart && 'inlineData' in firstPart && firstPart.inlineData) {
        return firstPart.inlineData.data;
    }
    throw new Error("Could not generate image frame from prompt.");
}


export async function editImageWithPrompt(baseImage: string, prompt: string): Promise<string> {
    const imagePart = {
        inlineData: {
            mimeType: 'image/png', // Assuming edited images are png
            data: baseImage,
        },
    };
    const detailedEditPrompt = `
      **Task:** Edit the provided image based on the user's request.
      **User Request:** "${prompt}"

      **IMPORTANT:** While applying the edit, you must preserve the original image's core subject, overall style, color grading, and lighting as much as possible, unless the prompt specifically asks to change them. The goal is a seamless, high-quality modification, not a complete replacement.
      **Maintain Aspect Ratio:** The final edited image MUST retain the original cinematic 16:9 aspect ratio. Do not crop or change the dimensions.
    `;
    const textPart = { text: detailedEditPrompt };

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: imageGenerationModel,
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const firstPart = response.candidates?.[0]?.content?.parts[0];
    if (firstPart && 'inlineData' in firstPart && firstPart.inlineData) {
        return firstPart.inlineData.data;
    }
    throw new Error("Could not edit image.");
}