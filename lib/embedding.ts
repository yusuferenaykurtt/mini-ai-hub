import { GoogleGenAI } from "@google/genai";
import type { Parca } from "./parcala";

const MODEL = "gemini-embedding-2";
const BOYUT = 768;

async function embeddingAl(metinler: string[]): Promise<number[][]> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const sonuc = await ai.models.embedContent({
    model: MODEL,
    contents: metinler.map((metin) => ({ parts: [{ text: metin }] })),
    config: { outputDimensionality: BOYUT },
  });

  const vektorler = (sonuc.embeddings ?? []).map((e) => e.values ?? []);
  if (vektorler.length !== metinler.length) {
    throw new Error("Her metin için bir vektör gelmedi");
  }
  return vektorler;
}

export function parcaVektorleri(parcalar: Parca[]): Promise<number[][]> {
  return embeddingAl(
    parcalar.map((p) => `title: ${p.baslik} | text: ${p.metin}`),
  );
}

export async function soruVektoru(soru: string): Promise<number[]> {
  const [vektor] = await embeddingAl([`task: search result | query: ${soru}`]);
  return vektor;
}