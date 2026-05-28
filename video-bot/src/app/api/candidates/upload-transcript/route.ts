import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { requireInternalSecret } from "@/lib/auth";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";

export async function POST(request: NextRequest) {
  const authError = await requireInternalSecret(request);
  if (authError) return authError;

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const candidateId = formData.get("candidateId") as string;

    if (!file || !candidateId) {
      return NextResponse.json({ error: "File and candidateId are required" }, { status: 400 });
    }

    // Create a temporary file to run the python extractor on
    const tempDir = path.join(process.cwd(), "temp");
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const fileExt = path.extname(file.name) || ".txt";
    const tempFilePath = path.join(tempDir, `${candidateId}_transcript${fileExt}`);
    
    const arrayBuffer = await file.arrayBuffer();
    fs.writeFileSync(tempFilePath, Buffer.from(arrayBuffer));

    // Execute the Python script
    const scriptPath = path.join(process.cwd(), "extract_transcript.py");
    
    let extractedText = "";
    try {
      extractedText = await new Promise<string>((resolve, reject) => {
        const pythonCmd = process.platform === "win32" ? "python" : "python3";
        const child = spawn(pythonCmd, [scriptPath, tempFilePath]);
        let stdout = "";
        let stderr = "";
        
        child.stdout.on("data", (chunk) => { stdout += chunk.toString(); });
        child.stderr.on("data", (chunk) => { stderr += chunk.toString(); });
        
        child.on("close", (code) => {
          if (code === 0) {
            resolve(stdout.trim());
          } else {
            reject(new Error(stderr || `Python script exited with code ${code}`));
          }
        });
      });
    } finally {
      // Clean up the temp file
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
    }

    if (!extractedText) {
      return NextResponse.json({ error: "No text could be extracted from this file." }, { status: 400 });
    }

    // Call Groq API to parse the transcript text into structured Q&A and detailed Intelligence report
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "GROQ_API_KEY is not configured" }, { status: 500 });
    }

    const chatRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        response_format: { type: "json_object" },
        max_tokens: 4096, // Ensure it doesn't truncate the large structured JSON
        messages: [
          {
            role: "system",
            content: `You are an expert AI Interview Intelligence Engine. Analyze the provided interview transcript and generate a structured, enterprise-grade interview report.
Be strict, realistic, and score based ONLY on demonstrated behavior and facts in the transcript. Do NOT hallucinate.

You must return a single JSON object matching the exact structure below:
{
  "transcript": [
    { "question": "Interviewer's question...", "answer": "Candidate's response..." }
  ],
  "intelligence_report": {
    "meta_analysis": {
      "round_type": "Technical",
      "tone": "Confident | Hesitant | Neutral | Assertive | Nervous | Analytical",
      "sentiment": "Positive | Neutral | Negative",
      "filler_words_count": {
        "um": 0, "uh": 0, "like": 0, "basically": 0, "actually": 0, "you_know": 0, "hmm": 0
      },
      "recommendation_badge": "Strongly Recommended | Recommended | Recommended with Reservations | Weak Recommendation | Not Recommended"
    },
    "skills_radar": {
      "communication": { "score": 80, "explanation": "..." },
      "technical": { "score": 75, "explanation": "..." },
      "problem_solving": { "score": 85, "explanation": "..." },
      "professionalism": { "score": 90, "explanation": "..." },
      "leadership": { "score": 60, "explanation": "..." },
      "confidence": { "score": 75, "explanation": "..." },
      "fluency": { "score": 80, "explanation": "..." }
    },
    "key_observations": {
      "strengths": ["strengths bullet...", "strengths bullet..."],
      "weaknesses": ["weaknesses bullet...", "weaknesses bullet..."],
      "knowledge_gaps": ["knowledge gaps bullet..."],
      "behavior_patterns": ["behavior patterns bullet..."]
    },
    "behavioral_signals": {
      "ownership": "Ownership summary...",
      "confidence_pattern": "Stable | Fluctuating | Weak",
      "hesitation_analysis": "High | Medium | Low",
      "communication_style": "Formal | Casual | Structured | Unclear",
      "learning_attitude": "Strong | Moderate | Weak",
      "professionalism": { "score": 85, "explanation": "..." }
    },
    "leadership_indicators": {
      "score": 70,
      "summary": "Initiative, Collaboration, Decision Making, Mentoring, and Ownership summary (or 'No specific leadership indicators observed.' if evidence is missing)"
    },
    "technical_intelligence": {
      "topics_discussed": "Topics...",
      "difficulty_level": "Level...",
      "fundamental_gaps": "Gaps...",
      "advanced_concepts_known": "Concepts...",
      "problem_areas": "Areas..."
    },
    "risk_assessment": {
      "risk_level": "LOW | MEDIUM | HIGH",
      "reasons": ["reason bullet...", "reason bullet..."]
    },
    "recommendation": {
      "hire_recommendation": "Strong Hire | Hire | Hold | Reject",
      "reason": "Reason for recommendation...",
      "next_suggested_step": "Proceed Technical Round | Proceed Coding Round | Need Training | Reject",
      "recommendation_reasoning": "Detailed analysis covering technical depth, explanation quality, learning ability, clarity, knowledge gaps, confidence behavior, and practical understanding (250-500 words)."
    }
  }
}
Respond ONLY with the JSON object.`
          },
          { role: "user", content: extractedText }
        ]
      })
    });

    if (!chatRes.ok) {
      const errText = await chatRes.text();
      console.error("Groq chat error:", errText);
      return NextResponse.json({ error: `Groq AI error: ${errText}` }, { status: 502 });
    }

    const chatData = await chatRes.json();
    const contentStr = chatData.choices[0]?.message?.content || "{}";
    let parsedTranscript = [];
    let parsedIntelligence = null;
    try {
      let cleanStr = contentStr.trim();
      if (cleanStr.includes("```")) {
        const match = cleanStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (match && match[1]) {
          cleanStr = match[1].trim();
        }
      }
      const parsed = JSON.parse(cleanStr);
      parsedTranscript = parsed.transcript || [];
      parsedIntelligence = parsed.intelligence_report || null;
    } catch (e) {
      console.error("Failed to parse Groq response JSON:", e);
      console.error("Raw response content was:", contentStr);
      return NextResponse.json({ error: "Failed to parse structured transcript from AI." }, { status: 500 });
    }

    // Get current candidate's extracted_data
    const supabase = getServiceSupabase();
    const { data: candidate, error: fetchErr } = await supabase
      .from("candidates")
      .select("extracted_data")
      .eq("id", candidateId)
      .single();

    if (fetchErr || !candidate) {
      return NextResponse.json({ error: "Candidate not found" }, { status: 404 });
    }

    // Merge the new transcript and intelligence report into extracted_data
    const updatedExtractedData = {
      ...(candidate.extracted_data || {}),
      transcript: parsedTranscript,
      intelligence_report: parsedIntelligence
    };

    // Update candidate
    const { error: updateErr } = await supabase
      .from("candidates")
      .update({
        extracted_data: updatedExtractedData
      })
      .eq("id", candidateId);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, transcript: parsedTranscript, intelligence_report: parsedIntelligence });
  } catch (error: any) {
    console.error("Transcript upload error:", error);
    return NextResponse.json({ error: error.message || "Failed to process upload" }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "http://localhost:5173",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, x-api-key",
    },
  });
}
