import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import dotenv from "dotenv";
import { resolve } from "path";

// Load environment variables from the root .env file
dotenv.config({ path: resolve(process.cwd(), '.env') });

const apiKey = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("VITE_GEMINI_API_KEY is not set in the environment.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });
const ROLES = ["SDE 1", "IOT Fresher Engineer", "Embedded Engineer", "VLSI Engineer"];

async function generateExample(role) {
  const prompt = `Generate a realistic Mock Interview transcript for a "${role}" position.
Return the output as a valid JSON object exactly conforming to this schema (do NOT use markdown blocks or extra text, just raw JSON):
{
  "system": "You are 'Grow', a strict and professional Senior Interviewer for ${role}.",
  "user": "A realistic and typical answer from a candidate applying for this role.",
  "assistant": "A highly technical follow-up question, or brief constructive feedback ending the interview."
}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Failed to generate example for " + role, error);
    return null;
  }
}

async function main() {
  console.log("Starting custom fine-tuning dataset generation...");
  const outputFile = "custom_interview_dataset.jsonl";
  
  // Clear the file if it exists, or create a new one
  fs.writeFileSync(outputFile, "");
  const stream = fs.createWriteStream(outputFile, { flags: "a" });
  
  console.log("Target Roles:", ROLES.join(", "));
  
  // Generating examples for each role
  for (const role of ROLES) {
    console.log(`\nGenerating data for ${role}...`);
    for (let i = 0; i < 5; i++) {
      const example = await generateExample(role);
      if (example) {
        // Construct standard conversational format (system, user, model)
        const row = {
          messages: [
            { role: "system", content: example.system },
            { role: "user", content: example.user },
            { role: "model", content: example.assistant } // "model" for Gemini or "assistant" for OpenAI
          ]
        };
        stream.write(JSON.stringify(row) + "\n");
        console.log(` ✅ Example ${i + 1}/5 added to dataset.`);
      } else {
        console.log(` ❌ Failed to generate example ${i + 1}/5.`);
      }
    }
  }
  
  stream.end();
  console.log(`\n🎉 Dataset generation complete!`);
  console.log(`The fine-tuning dataset has been saved to ${outputFile}`);
}

main();
