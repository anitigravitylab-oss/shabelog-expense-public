import type { AiExpenseResponse, PartialExpense, ExpenseCategory } from "../shared/schema";

const categoryHints: Array<{ category: ExpenseCategory; words: string[] }> = [
  { category: "食費", words: ["コンビニ", "スーパー", "ランチ", "カフェ", "ごはん", "おにぎり", "お茶", "パン", "牛乳"] },
  { category: "交通費", words: ["電車", "バス", "タクシー", "新幹線", "suica", "交通"] },
  { category: "日用品", words: ["洗剤", "ティッシュ", "日用品", "ドラッグストア"] },
  { category: "交際費", words: ["飲み会", "会食", "友達", "プレゼント"] },
  { category: "娯楽", words: ["映画", "ライブ", "ゲーム", "本"] },
  { category: "医療", words: ["病院", "薬", "クリニック"] },
  { category: "固定費", words: ["家賃", "電気", "水道", "ガス", "通信"] }
];

export async function extractExpense(input: {
  audio?: Blob;
  text?: string;
  today: string;
}): Promise<AiExpenseResponse> {
  await delay(700);

  const sourceText = input.text?.trim() || (input.audio ? "音声メモ" : "");
  const amount = parseAmount(sourceText);
  const category = inferCategory(sourceText);
  const place = inferPlace(sourceText);
  const items = inferItems(sourceText);

  if (amount == null) {
    return {
      status: "need_followup",
      expense: {
        type: "expense",
        amount: null,
        currency: "JPY",
        category,
        place,
        items,
        memo: sourceText || "公開デモの音声入力",
        date: input.today,
        time: null,
        paymentMethod: null,
        approximate: false,
        confidence: 0.64,
        sourceText
      },
      missingFields: ["amount"],
      followupQuestion: "だいたいいくら使いましたか？"
    };
  }

  return {
    status: "ready_to_save",
    expense: {
      type: "expense",
      amount,
      currency: "JPY",
      category,
      place,
      items,
      memo: buildMemo(sourceText, items),
      date: input.today,
      time: null,
      paymentMethod: null,
      approximate: /くらい|ほど|たぶん/.test(sourceText),
      confidence: 0.84,
      sourceText
    },
    missingFields: [],
    followupQuestion: null
  };
}

export async function clarifyExpense(input: {
  previous: PartialExpense;
  answer?: string;
  audio?: Blob;
  today: string;
}): Promise<AiExpenseResponse> {
  await delay(450);

  const answerText = input.answer?.trim() || (input.audio ? "500円くらい" : "");
  const amount = parseAmount(answerText);

  if (amount == null) {
    return {
      status: "need_followup",
      expense: input.previous,
      missingFields: ["amount"],
      followupQuestion: "金額だけ教えてください。"
    };
  }

  return {
    status: "ready_to_save",
    expense: {
      ...input.previous,
      amount,
      approximate: /くらい|ほど|たぶん/.test(answerText) || input.previous.approximate,
      confidence: Math.max(input.previous.confidence, 0.8),
      sourceText: [input.previous.sourceText, answerText].filter(Boolean).join(" / ")
    },
    missingFields: [],
    followupQuestion: null
  };
}

function parseAmount(text: string): number | null {
  const normalized = text.replace(/[,，]/g, "");
  const yen = normalized.match(/(\d{1,6})\s*円/);
  if (yen) return Number.parseInt(yen[1], 10);
  const plain = normalized.match(/(\d{2,6})/);
  return plain ? Number.parseInt(plain[1], 10) : null;
}

function inferCategory(text: string): ExpenseCategory {
  for (const entry of categoryHints) {
    if (entry.words.some((word) => text.includes(word))) return entry.category;
  }
  return "その他";
}

function inferPlace(text: string): string | null {
  for (const place of ["コンビニ", "スーパー", "カフェ", "ドラッグストア", "駅", "病院"]) {
    if (text.includes(place)) return place;
  }
  return null;
}

function inferItems(text: string): string[] {
  const matches = ["おにぎり", "お茶", "コーヒー", "パン", "牛乳", "洗剤", "ティッシュ"].filter((item) =>
    text.includes(item)
  );
  return matches;
}

function buildMemo(text: string, items: string[]): string {
  if (items.length > 0) return items.join("・");
  return text || "支出メモ";
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
