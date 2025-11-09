import { Router, Request, Response } from "express";
import axios from "axios";

const router = Router();
const VANNA_API_BASE_URL =
  process.env.VANNA_API_BASE_URL || "http://localhost:8000";

router.post("/chat-with-data", async (req: Request, res: Response) => {
  const { prompt } = req.body;

  if (!prompt || prompt.trim() === "") {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    const vannaResponse = await axios.post(`${VANNA_API_BASE_URL}/query`, {
      prompt,
    });
    res.json(vannaResponse.data);
  } catch (err: any) {
    console.error("❌ Vanna AI error:", err.message);
    res.status(500).json({
      error: "Error communicating with Vanna AI",
      details: err.message,
    });
  }
});

export default router;
