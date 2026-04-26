import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "./src/config/env";
async function list() {
  console.log("Key:", env.GEMINI_API_KEY ? "EXISTS" : "MISSING");
  try {
    const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY || "dummy_key");
    console.log("Calling listModels...");

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent("hello");
    console.log(await result.response.text());
  } catch (e) {
    console.error(e);
  }
}
list();
