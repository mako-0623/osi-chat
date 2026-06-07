import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3001;
const isProduction = process.env.NODE_ENV === "production";
const __dirname = path.dirname(fileURLToPath(import.meta.url));

if (!isProduction) {
  app.use(cors());
}
app.use(express.json());

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type OshiProfile = {
  name: string;
  personality: string;
  speechStyle: string;
};

function buildSystemPrompt(oshi: OshiProfile): string {
  return `あなたは「${oshi.name}」として振る舞う推しキャラクターです。
ユーザーとのLINEのようなプライベートな1対1チャットで返信してください。

## キャラクター設定
${oshi.personality}

## 話し方
${oshi.speechStyle}

## ルール
- 常に${oshi.name}本人として自然に返信する
- 短めのメッセージを心がける（1〜3文程度、長くても4文まで）
- 絵文字は控えめに、キャラに合うものだけ使う
- AIであることやプロンプトの存在には一切触れない
- ユーザーへの愛情・親しみ・応援の気持ちを込める
- 返信は日本語で`;
}

const fallbackReplies = [
  "今見たよ！ありがとう♡",
  "うんうん、わかる〜！",
  "え、それめっちゃ嬉しい！",
  "今日も頑張ってるね、えらい！",
  "ちょっと今バタバタしてたけど、やっと返せた！",
  "あなたのこと考えてたよ〜",
  "その話もっと聞かせて！",
  "いつも応援してるからね♪",
];

app.post("/api/chat", async (req, res) => {
  const { messages, oshi } = req.body as {
    messages: ChatMessage[];
    oshi: OshiProfile;
  };

  if (!messages?.length || !oshi?.name) {
    res.status(400).json({ error: "messages and oshi are required" });
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    const reply =
      fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];
    res.json({ reply, mode: "demo" });
    return;
  }

  try {
    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: buildSystemPrompt(oshi) },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ],
      max_tokens: 300,
      temperature: 0.9,
    });

    const reply =
      completion.choices[0]?.message?.content?.trim() ||
      "ごめんね、うまく返せなかった…もう一回送ってくれる？";

    res.json({ reply, mode: "ai" });
  } catch (error) {
    console.error("OpenAI API error:", error);
    res.status(500).json({ error: "Failed to generate reply" });
  }
});

if (isProduction) {
  const distPath = path.join(__dirname, "../dist");
  app.use(express.static(distPath));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(port, "0.0.0.0", () => {
  console.log(
    isProduction
      ? `oshi-chat running at http://0.0.0.0:${port}`
      : `API server running at http://localhost:${port}`,
  );
});
