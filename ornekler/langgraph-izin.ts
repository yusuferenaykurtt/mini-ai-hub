import { tool } from "@langchain/core/tools";
import {
  END,
  MessagesAnnotation,
  START,
  StateGraph,
} from "@langchain/langgraph";
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";
import { kalanIzin } from "../lib/izin";

const CALISAN_ID = 1;

const kalanIzinTool = tool(() => JSON.stringify(kalanIzin(CALISAN_ID)), {
  name: "kalan_izin",
  description: "Giriş yapmış çalışanın toplam ve kalan yıllık izin gününü getirir.",
  schema: z.object({}),
});

const model = new ChatOpenAI({
  model: process.env.AZURE_OPENAI_DEPLOYMENT ?? "gpt-4.1-mini",
  apiKey: process.env.AZURE_OPENAI_API_KEY,
  configuration: { baseURL: process.env.AZURE_OPENAI_ENDPOINT },
}).bindTools([kalanIzinTool]);

async function modeleSor(state: typeof MessagesAnnotation.State) {
  return { messages: [await model.invoke(state.messages)] };
}

const agent = new StateGraph(MessagesAnnotation)
  .addNode("model", modeleSor)
  .addNode("tools", new ToolNode([kalanIzinTool]))
  .addEdge(START, "model")
  .addConditionalEdges("model", toolsCondition, ["tools", END])
  .addEdge("tools", "model")
  .compile();

async function dene(soru: string) {
  const sonuc = await agent.invoke(
    { messages: [{ role: "user", content: soru }] },
    { recursionLimit: 10 },
  );

  console.log("");
  for (const mesaj of sonuc.messages) {
    console.log(`[${mesaj.type}]`, mesaj.text || "(tool istedi)");
  }
}

async function basla() {
  await dene("Kaç gün iznim kaldı?");
  await dene("Merhaba!");
}

basla();