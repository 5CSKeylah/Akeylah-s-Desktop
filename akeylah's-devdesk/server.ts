import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // Initialize Gemini Client
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // API routes first
  app.post("/api/flowchart/generate", async (req, res) => {
    try {
      const { description } = req.body;
      if (!description) {
        return res.status(400).json({ error: "Description is required" });
      }

      if (!ai) {
        return res.status(500).json({ 
          error: "Gemini API key is not configured. Please add GEMINI_API_KEY in the Secrets panel in Settings." 
        });
      }

      const prompt = `Analyze the following application flow/description and design a logical flowchart. 
Create clear steps (nodes) and connections (edges) that model this process.
Description: "${description}"

Generate a structured flowchart JSON. Nodes must have sequential numeric IDs (e.g., "1", "2", "3") and labels must be concise, direct, and developer-focused. Edges must connect these nodes in a logical flow.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an expert software architect. You output clean, production-ready, logical flowcharts matching developer descriptions. You must output JSON format strictly matching the requested schema. Do not include markdown code block formatting in the output, just raw JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nodes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Unique string id (e.g. '1', '2')" },
                    label: { type: Type.STRING, description: "Descriptive label (e.g. 'Check session token')" }
                  },
                  required: ["id", "label"]
                }
              },
              edges: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Unique edge id (e.g. 'e1-2')" },
                    source: { type: Type.STRING, description: "Source node id" },
                    target: { type: Type.STRING, description: "Target node id" }
                  },
                  required: ["id", "source", "target"]
                }
              }
            },
            required: ["nodes", "edges"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No response text from Gemini");
      }

      const parsed = JSON.parse(text);
      
      // Lay out nodes vertically with slight stagger
      const nodes = (parsed.nodes || []).map((node: any, idx: number) => {
        const level = idx;
        // Simple staggering x offset for aesthetics
        const xOffset = idx % 2 === 0 ? 0 : 40; 
        return {
          id: node.id || `node-${idx + 1}`,
          position: {
            x: 250 + xOffset,
            y: 80 + level * 130
          },
          data: { label: node.label || `Step ${idx + 1}` }
        };
      });

      const edges = (parsed.edges || []).map((edge: any, idx: number) => ({
        id: edge.id || `e-${edge.source}-${edge.target}-${idx}`,
        source: edge.source,
        target: edge.target,
        animated: true
      }));

      res.json({ nodes, edges });
    } catch (error: any) {
      console.error("Error generating flowchart:", error);
      res.status(500).json({ error: error.message || "Failed to generate flowchart" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
