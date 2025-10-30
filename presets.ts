
export interface AdStylePreset {
  style: string;
  keywords: string;
  subjectFocus: string;
}

export const PRESET_STYLES: AdStylePreset[] = [
    {
        style: 'Apple Clean Chic',
        keywords: 'minimalist, clean, high-tech, bright, modern, sophisticated simplicity',
        subjectFocus: "a sleek, modern tech product like a smartphone or laptop, presented in a minimalist setting. The focus is on clean lines, high-key lighting, and a sense of sophisticated simplicity."
    },
    {
        style: 'Dior Style Elegance',
        keywords: 'elegant, romantic, dreamy, soft, ethereal, classic, luxurious',
        subjectFocus: "a luxury perfume bottle or high-fashion accessory, surrounded by ethereal elements like soft fabrics, flowers, or delicate light. The mood is dreamy, elegant, and romantic."
    },
    {
        style: 'YSL Edgy Glamour',
        keywords: 'edgy, glamorous, dark, bold, high-contrast, luxurious, modern',
        subjectFocus: "a bold cosmetic product like lipstick or nail polish, set against a dark, high-contrast background with dramatic lighting. The feel is modern, rebellious, and glamorous, with sharp angles and rich textures."
    },
    {
        style: 'Vintage Hollywood Glam',
        keywords: 'classic, opulent, timeless, cinematic, dramatic, warm, nostalgic',
        subjectFocus: "a classic luxury item like a pearl necklace or a vintage car, with dramatic, cinematic lighting reminiscent of old Hollywood films. The atmosphere is nostalgic, opulent, and timeless, with rich colors and soft focus."
    },
    {
        style: 'Nike Urban Energy',
        keywords: 'dynamic, energetic, gritty, urban, motivational, high-speed, powerful',
        subjectFocus: 'an athlete in motion within a gritty, urban environment. The focus is on capturing dynamic movement, sweat, and determination with high-speed photography and powerful, contrasting light.'
    },
    {
        style: 'Wes Anderson Quirky',
        keywords: 'symmetrical, retro, pastel palette, whimsical, detailed, deadpan, cinematic',
        subjectFocus: 'a peculiar object or character placed in a perfectly symmetrical, meticulously designed room with a distinct retro, pastel color palette. The shot is flat, centered, and feels like a diorama.'
    },
    {
        style: 'Lush Organic & Natural',
        keywords: 'natural, earthy, handmade, vibrant, close-up, textured, authentic',
        subjectFocus: 'a natural cosmetic or food product with its raw ingredients. Extreme close-ups on textures like water droplets on leaves or the grain of wood, with warm, natural sunlight.'
    },
    {
        style: 'Red Bull Extreme Sports',
        keywords: 'action-packed, high-energy, wide-angle, pov, thrilling, fast-paced',
        subjectFocus: 'a thrilling, wide-angle shot from the first-person perspective of an extreme sports athlete. The image should convey speed, height, and adrenaline with lens flare and motion blur.'
    },
    {
        style: 'IKEA Cozy & Minimal',
        keywords: 'cozy, minimalist, functional, warm lighting, everyday life, scandinavian',
        subjectFocus: 'a beautifully simple and functional living space, bathed in warm, soft light, showing a candid moment of everyday life. The focus is on comfort, clean lines, and smart design.'
    },
    {
        style: 'GoPro Adventure POV',
        keywords: 'first-person view, immersive, adventurous, rugged, wide-angle fisheye',
        subjectFocus: 'an immersive first-person view of an adventure in a rugged, natural landscape. A slight fisheye effect from a wide-angle lens captures the hands or gear of the adventurer, making the viewer feel present.'
    }
];
