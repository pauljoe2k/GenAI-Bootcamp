import express from "express"
import cors from "cors"
import bodyParser from "body-parser"
import fetch from "node-fetch"
import { getRewriteSystemPrompt, getJsonSystemPrompt } from "./prompts.js"

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || ""
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || ""

const app = express()
app.use(cors())
app.use(bodyParser.json({ limit: "1mb" }))

app.get("/health", (_, res) => {
  res.json({ ok: true })
})

// Endpoint 1: Streaming Text Rewrite (Dual-Prompt First Request)
app.post("/api/stream-rewrite", async (req, res) => {
  const { text, tone, recipient_context } = req.body || {}
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "'text' is required" })
  }
  
  // We extract sender details (user_role, job_description) from headers if we put them there, 
  // or we can pass them in body. Let's pass them all in body.
  const { user_role, job_description } = req.body || {}
  const systemPrompt = getRewriteSystemPrompt(user_role, recipient_context, tone, job_description)
  
  try {
    if (GEMINI_API_KEY) {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:streamGenerateContent?alt=sse&key=${GEMINI_API_KEY}`
      const geminiResp = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            { role: "user", parts: [{ text: `${systemPrompt}\n\nEmail:\n"""${text}"""` }] }
          ],
          generationConfig: { temperature: 0.4 }
        })
      })
      if (!geminiResp.ok) {
        const errText = await geminiResp.text().catch(() => "")
        return res.status(500).json({ error: `Gemini error: ${geminiResp.status} ${errText}` })
      }
      res.setHeader("Content-Type", "text/event-stream")
      res.setHeader("Cache-Control", "no-cache")
      res.setHeader("Connection", "keep-alive")
      geminiResp.body.pipe(res)
      return
    }

    if (OPENAI_API_KEY) {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          stream: true,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Email:\n"""${text}"""` },
          ],
          temperature: 0.4,
        }),
      })
      if (!response.ok) {
        const errText = await response.text().catch(() => "")
        return res.status(500).json({ error: `OpenAI error: ${response.status} ${errText}` })
      }
      res.setHeader("Content-Type", "text/event-stream")
      res.setHeader("Cache-Control", "no-cache")
      res.setHeader("Connection", "keep-alive")
      response.body.pipe(res)
      return
    }

    // Mock Streaming
    res.setHeader("Content-Type", "text/event-stream")
    res.setHeader("Cache-Control", "no-cache")
    res.setHeader("Connection", "keep-alive")
    const words = `[${tone}] ${text.replace(/\s+/g, " ").trim()}`.split(" ")
    for (let i = 0; i < words.length; i++) {
        res.write(`data: ${JSON.stringify({ mock: words[i] + " " })}\n\n`)
        await new Promise(r => setTimeout(r, 50))
    }
    res.write("data: [DONE]\n\n")
    res.end()

  } catch (e) {
    if (!res.headersSent) return res.status(500).json({ error: e.message })
    res.end()
  }
})

// Endpoint 2: JSON Analysis (Dual-Prompt Second Request)
app.post("/api/rewrite", async (req, res) => {
  const { text, tone, recipient_context, user_role, job_description } = req.body || {}
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "'text' is required" })
  }
  
  const systemPrompt = getJsonSystemPrompt(user_role, recipient_context, tone, job_description)

  try {
    if (GEMINI_API_KEY) {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`
      const geminiResp = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            { role: "user", parts: [{ text: `${systemPrompt}\n\nEmail:\n"""${text}"""` }] }
          ],
          generationConfig: { 
            temperature: 0.4,
            responseMimeType: "application/json"
          }
        })
      })
      if (!geminiResp.ok) {
        const errText = await geminiResp.text().catch(() => "")
        return res.status(500).json({ error: `Gemini error: ${geminiResp.status} ${errText}` })
      }
      const geminiData = await geminiResp.json()
      const content = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || "{}"
      return res.json(JSON.parse(content))
    }

    if (OPENAI_API_KEY) {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Email:\n"""${text}"""` },
          ],
          temperature: 0.4,
        }),
      })
      if (!response.ok) {
        const errText = await response.text().catch(() => "")
        return res.status(500).json({ error: `OpenAI error: ${response.status} ${errText}` })
      }
      const data = await response.json()
      const content = data?.choices?.[0]?.message?.content || "{}"
      return res.json(JSON.parse(content))
    }

    // Mock Analysis
    await new Promise(r => setTimeout(r, 1000))
    return res.json({
        rewritten_email: `[${tone}] ` + text.replace(/\s+/g, " ").trim(),
        detected_intent: "unknown",
        scores: { clarity: 8, politeness: 8, persuasiveness: 8, actionability: 8, professionalism: 8 },
        subject_lines: ["Subject 1 (Mock)", "Subject 2 (Mock)", "Subject 3 (Mock)"],
        key_changes: [{ original_phrase: "test", rewritten_phrase: "mock", reason: "testing mock" }]
    })

  } catch (e) {
    return res.status(500).json({ error: e.message })
  }
})

const PORT = process.env.PORT || 5175
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`)
})
