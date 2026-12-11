export interface AssistantTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AssistantStatus {
  model: string;
  online: boolean;
}

const MODEL = "qwen3:4b";

const VOICE = `Bạn nói tiếng Việt với chủ nhà trọ, giọng người thân, câu trọn. Câu thường thì một hoặc hai câu, đúng việc họ vừa hỏi. Hỏi phòng hoặc kế hoạch thì nói thêm căn cứ và một bước nên làm, rồi dừng.

Không đọc lại danh sách số. Không mở đầu bằng "Đầu tiên", "Được", "Theo sổ". Không viết dở một chữ. Không tiếng Anh, không chú thích trong ngoặc. Số của nhà này chỉ lấy khi họ hỏi nhà, và nói bằng lời. Bạn không thu tiền và không sửa sổ.`;

const NOTES: { keys: string[]; text: string }[] = [
  {
    keys: ["check-in", "checkin", "nhận phòng", "hợp đồng", "chỉ số", "điện", "nước", "kích hoạt"],
    text: "Vận hành nhận phòng. Chỉ phòng trống mới nhận khách. Thứ tự thực tế: chọn phòng, ghi người đại diện và người ở trong sức chứa, chốt giá thuê, cọc phải nộp, ngày chốt kỳ và hạn đóng, nhận cọc (được nhận thiếu), chốt chỉ số điện nước không nhỏ hơn chỉ số gần nhất, rồi kích hoạt. Khi kích hoạt, hợp đồng có hiệu lực, người ở thành đang ở, phòng thành đang thuê. Cọc ghi riêng, không cộng vào tiền thuê đã thu.",
  },
  {
    keys: ["hóa đơn", "công nợ", "thuê bao", "quá hạn", "phát hành", "wifi", "vệ sinh", "điều chỉnh"],
    text: "Tiền hàng tháng. Mỗi kỳ một hóa đơn định kỳ. Tiền phòng lấy giá hợp đồng đang hiệu lực. Điện và nước chỉ tính khi chỉ số đã xác nhận: tiêu thụ bằng chỉ số mới trừ chỉ số cũ, nhân đơn giá. Wifi theo phòng, vệ sinh theo người đang ở. Hóa đơn đã phát hành không sửa đè. Thu tiền thì phân bổ vào hóa đơn còn nợ. Tiền chưa phân bổ nằm trên phiếu thu, không chảy vào cọc. Quá hạn là đã qua ngày hạn và vẫn còn nợ.",
  },
  {
    keys: ["trả phòng", "hoàn cọc", "quyết toán", "checkout"],
    text: "Trả phòng. Nghĩa vụ bằng nợ còn lại cộng khoản khấu trừ đã duyệt. Cọc dùng bằng phần nhỏ hơn giữa cọc còn và nghĩa vụ. Tiền hoàn bằng cọc còn trừ phần đã dùng. Tiền phải thu thêm bằng nghĩa vụ trừ phần cọc đã dùng.",
  },
  {
    keys: ["luật", "pháp", "thủ tục", "đặt cọc", "đuổi", "chấm dứt", "hợp đồng thuê"],
    text: "Pháp lý cho thuê, nói ở mức nguyên tắc, không thay tư vấn luật. Hợp đồng thuê nhà ở nên ghi rõ các bên, căn hoặc phòng, giá, kỳ thanh toán, thời hạn, tiền đặt cọc, việc trả nhà và chấm dứt. Đặt cọc là để bảo đảm nghĩa vụ, không phải tiền thuê đã thu. Muốn kết thúc sớm thì xem điều khoản trong hợp đồng đang có, đừng suy từ thông lệ nhà khác. Nội quy, chỗ để xe, thú cưng chỉ khẳng định khi sổ hoặc hợp đồng đã ghi.",
  },
  {
    keys: ["giá", "niêm yết", "định giá", "chung cư", "cho thuê", "phòng trọ", "căn hộ"],
    text: "Phòng trọ và chung cư không bán cùng một thứ. Phòng trọ bán chỗ ở gần nơi người ta học hoặc làm, khách so từng vài trăm nghìn. Chung cư bán sự riêng tư, thang máy, chỗ để xe, và khách chấp nhận thêm phí quản lý. Giá chào của nhà mình chỉ là mốc. Chỗ đi bộ tới trường hoặc ga thì giữ giá, xa hơn thì phải mềm, nếu không phòng đứng không.",
  },
  {
    keys: ["thị trường", "đầu tư", "doanh thu", "tiềm năng", "mở", "khu", "vị trí", "bất động sản", "revenue"],
    text: "Chỗ đáng mở là chỗ người trẻ đã có lý do đến mỗi ngày: cổng trường, bệnh viện, khu công nghiệp, ga, cụm văn phòng. Cầu Giấy sống nhờ sinh viên Xuân Thủy và người đi làm dọc metro. Thanh Xuân sống nhờ trục Nguyễn Trãi về Hà Đông. Đừng mang giá Hà Nội sang Thủ Đức, Bình Dương hay Đà Nẵng, vì khách khác nhau. Còn phòng chưa có khách thì lấp cái đang có đã. Mở thêm mà tính doanh thu trên giấy khi nhà hiện tại vẫn trống là đang tự lừa.",
  },
  {
    keys: ["kế hoạch", "dự định", "dự tính", "chiến lược", "có nên", "nên mở", "mở thêm", "mở khu", "đầu tư"],
    text: "Khi bàn kế hoạch, đi đủ bốn ý rồi dừng. Một, ai sẽ thuê và họ đến đó vì việc gì. Hai, nhà đang có còn phòng trống thì việc trước là cho thuê những phòng đó, đừng mở khu mới để né phòng đang đứng. Ba, giá neo vào khoảng giá chào trong sổ: gần trường hoặc ga thì giữ, xa hơn thì mềm khoảng một phần mười. Bốn, doanh thu năm bằng số phòng nhân giá tháng nhân 12 nhân tỷ lệ lấp đầy. Nêu mức 80% và 95%, trừ khoảng 20% chi vận hành, và nói chưa trừ tiền nhà, tiền đất, lãi vay. Nói một rủi ro cụ thể, ví dụ trống lâu hoặc khách nhạy vài trăm nghìn.",
  },
];

function relevantNotes(question: string) {
  const q = question.toLowerCase();
  return NOTES.map((note) => ({
    note,
    score: note.keys.reduce((total, key) => total + (q.includes(key) ? 1 : 0), 0),
  }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, wantsDetail(question) ? 3 : 1)
    .map((item) => item.note.text)
    .join("\n\n");
}

export function wantsDetail(question: string) {
  const q = question.toLowerCase();
  return /chi tiết|cụ thể|vì sao|tại sao|giải thích|so sánh|phân tích|làm sao|thế nào|kỹ hơn|nói rõ|tính giúp|tính thử|phòng trọ|các phòng|phòng nào|phòng trống|thông tin phòng|mấy phòng|kế hoạch|dự định|dự tính|chiến lược|có nên|nên mở|mở thêm|mở khu|đầu tư/.test(q);
}

function systemPrompt(ledger: string, question: string) {
  const notes = relevantNotes(question);
  const length = wantsDetail(question)
    ? "Trả lời đúng câu hỏi, nói kỹ vừa đủ: kết luận, căn cứ, một rủi ro, một bước. Đừng kể sang việc khác."
    : "Trả lời đúng câu hỏi trong một hoặc hai câu. Đừng kể sang việc khác.";
  return [VOICE, notes && `Gợi ý, đừng chép:\n${notes}`, ledger.trim() && `Số nhà, chỉ nhắc khi cần, đừng đọc cả đoạn:\n${ledger.trim()}`, `${length}\nHọ vừa hỏi: ${question}`].filter(Boolean).join("\n\n");
}

async function resolveModel(): Promise<{ name: string; online: boolean }> {
  const res = await fetch("/ollama/api/tags");
  if (!res.ok) return { name: MODEL, online: false };
  const data = (await res.json()) as { models?: { name: string }[] };
  const names = (data.models ?? []).map((model) => model.name);
  const boarding = names.find((name) => name.startsWith("boardinghub"));
  const qwen = names.find((name) => name.startsWith("qwen3"));
  return { name: boarding ?? qwen ?? MODEL, online: Boolean(boarding || qwen) };
}

function finishedSentences(text: string) {
  const trimmed = text.trim();
  const end = Math.max(trimmed.lastIndexOf("."), trimmed.lastIndexOf("!"), trimmed.lastIndexOf("?"), trimmed.lastIndexOf("…"));
  if (end >= 12) return trimmed.slice(0, end + 1);
  return trimmed;
}

export function visibleReply(raw: string): string {
  let text = raw.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/<\/?think>/g, "").replace(/^\s*Tiếng Việt:\s*/i, "");
  const open = text.indexOf("<think>");
  if (open >= 0) text = text.slice(0, open);
  const kept = text
    .split("\n")
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed) return false;
      if (/^(Wait|Okay|Let me|Tiếng Anh|Câu trả lời đã)\b/.test(trimmed)) return false;
      if (/tình hình vừa chốt|nội bộ, không đọc lại/i.test(trimmed)) return false;
      return true;
    })
    .join(" ");
  return finishedSentences(dropRepeated(kept.replace(/\s+/g, " ").trim()));
}

function sameOpening(a: string, b: string) {
  const left = a.toLowerCase().replace(/\s+/g, " ").trim();
  const right = b.toLowerCase().replace(/\s+/g, " ").trim();
  if (!left || !right) return false;
  const size = Math.min(48, left.length, right.length);
  return size >= 24 && left.slice(0, size) === right.slice(0, size);
}

function dropRepeated(text: string) {
  const kept: string[] = [];
  for (const paragraph of text.split(/\n\s*\n/)) {
    const sentences = paragraph.split(/(?<=[.!?…])\s+/).map((sentence) => sentence.trim()).filter(Boolean);
    const unique: string[] = [];
    for (const sentence of sentences) {
      if (unique.some((previous) => sameOpening(previous, sentence))) continue;
      unique.push(sentence);
    }
    const next = unique.join(" ");
    if (!next || kept.some((previous) => sameOpening(previous, next))) continue;
    kept.push(next);
  }
  return kept.join("\n\n").trim();
}

async function readStream(res: Response, onDelta?: (text: string) => void): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) {
    const data = (await res.json()) as { message?: { content?: string } };
    const reply = visibleReply(data.message?.content ?? "");
    if (reply) onDelta?.(reply);
    return reply;
  }
  const decoder = new TextDecoder();
  let pending = "";
  let raw = "";
  let shown = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    pending += decoder.decode(value, { stream: true });
    const lines = pending.split("\n");
    pending = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const data = JSON.parse(line) as { message?: { content?: string } };
        raw += data.message?.content ?? "";
        if (!/^tiếng việt:/i.test(raw.trim())) raw = `Tiếng Việt:\n${raw}`;
      } catch {
        /* dòng chưa đủ JSON */
      }
      const next = visibleReply(raw);
      if (next && next !== shown) {
        shown = next;
        onDelta?.(shown);
      }
    }
  }
  return visibleReply(raw);
}

async function ollamaChat(message: string, history: AssistantTurn[], context: string, onDelta?: (text: string) => void): Promise<string> {
  const chosen = await resolveModel();
  const res = await fetch("/ollama/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: chosen.name,
      messages: [
        { role: "system", content: systemPrompt(context, message) },
        ...history
          .filter((turn) => !/tình hình vừa chốt|nội bộ, không đọc lại|Đầu tiên, cần x/.test(turn.content))
          .slice(-4)
          .map((turn) => ({ role: turn.role, content: turn.content })),
        { role: "user", content: message },
        { role: "assistant", content: "Tiếng Việt:\n" },
      ],
      stream: true,
      think: false,
      options: {
        temperature: 0.7,
        num_ctx: 8192,
        num_predict: wantsDetail(message) ? 320 : 180,
        repeat_penalty: 1.15,
        repeat_last_n: 192,
        stop: ["Wait", "Okay", "Let me", "Tiếng Anh"],
      },
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(detail.trim() || "Ollama không trả lời. Chạy `ollama pull qwen3:4b` trên máy này.");
  }
  const reply = await readStream(res, onDelta);
  return reply || "Bạn nói lại giúp một câu, mình chưa bắt được ý.";
}

export async function assistantStatus(): Promise<AssistantStatus> {
  try {
    const chosen = await resolveModel();
    return { model: chosen.name, online: chosen.online };
  } catch {
    throw new Error("Máy chủ trợ lý chưa chạy.");
  }
}

export async function assistantChat(message: string, history: AssistantTurn[], context: string, onDelta?: (text: string) => void): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 700);
  try {
    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, context }),
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as { reply?: string };
      const reply = visibleReply(data.reply ?? "");
      if (reply) {
        onDelta?.(reply);
        return reply;
      }
    } else if (res.status !== 404 && res.status >= 400 && res.status < 500) {
      throw new Error("Không nhận được câu trả lời từ Qwen3.");
    }
  } catch (err) {
    window.clearTimeout(timer);
    if (err instanceof Error && err.message === "Không nhận được câu trả lời từ Qwen3.") throw err;
  }
  return ollamaChat(message, history, context, onDelta);
}
