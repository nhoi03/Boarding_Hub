import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUp } from "lucide-react";
import { api } from "@/api";
import { assistantChat, assistantStatus, type AssistantTurn } from "@/api/assistant";
import { roomStatus } from "@/api/labels";
import type { DashboardData, RoomView, Service } from "@/api/types";
import { useUI } from "@/stores/ui";
import { cn, money } from "@/lib/format";

function areaCode(name: string) {
  if (name.includes("Cầu Giấy")) return "CG";
  if (name.includes("Thanh Xuân")) return "TX";
  return name.replace("BoardingHub ", "");
}

function wantsRoomList(question: string) {
  return /phòng nào|mã phòng|danh sách|từng phòng|ai đang ở|cg-\d|tx-\d|các phòng|phòng trống|thông tin phòng|mấy phòng/.test(question.toLowerCase());
}

function median(values: number[]) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function needsFacts(question: string) {
  return /phòng|nhà trọ|chung cư|giá|thuê|hóa đơn|cọc|công nợ|đầu tư|kế hoạch|dự định|cầu giấy|thanh xuân|trống|doanh thu|hợp đồng|check-in|điện|nước/.test(question.toLowerCase());
}

function ledgerContext(d: DashboardData | undefined, rooms: RoomView[], services: Service[], question: string) {
  if (!needsFacts(question)) return "";
  const groups = new Map<string, RoomView[]>();
  for (const room of rooms) {
    const name = areaCode(room.propertyName);
    groups.set(name, [...(groups.get(name) ?? []), room]);
  }
  const places = [...groups.entries()].map(([name, list]) => {
    const vacant = list.filter((room) => room.status === "VACANT").length;
    const rent = median(list.map((room) => room.listedRent).filter((value) => value > 0));
    return `${name} ${list.length} phòng, ${vacant} trống, giá chào giữa khoảng ${money(rent)}`;
  });
  const lines = [
    places.length ? places.join(". ") + "." : "",
    d ? `Đã thu tháng này ${money(d.collectedThisPeriod)}. Công nợ ${money(d.outstanding)}, ${d.overdueCount} hóa đơn quá hạn. Cọc đang giữ ${money(d.depositHeld)}.` : "",
    services.length && /điện|nước|wifi|vệ sinh|giá dịch vụ/.test(question.toLowerCase())
      ? `Giá dịch vụ: ${services.map((service) => `${service.name} ${money(service.unitPrice)}/${service.unit}`).join(", ")}.`
      : "",
  ];
  if (wantsRoomList(question)) {
    lines.push(
      ...rooms.map((room) => {
        const who = room.occupants.map((occupant) => occupant.person.fullName).filter(Boolean).join(", ");
        return `${areaCode(room.propertyName)}-${room.code} ${roomStatus[room.status].label} ${money(room.listedRent)}${who ? ` ${who}` : ""}`;
      }),
    );
  }
  return lines.filter(Boolean).join("\n");
}

export default function Assistant() {
  const propertyId = useUI((s) => s.propertyId) ?? undefined;
  const dashboard = useQuery({ queryKey: ["dashboard", propertyId], queryFn: () => api.dashboard.get(propertyId) });
  const roomQuery = useQuery({ queryKey: ["rooms", propertyId], queryFn: () => api.rooms.list({ propertyId }) });
  const serviceQuery = useQuery({ queryKey: ["services"], queryFn: () => api.services.list() });
  const ledger = dashboard.data;
  const rooms = roomQuery.data ?? [];
  const services = serviceQuery.data ?? [];
  const { data: status, isError: statusDown } = useQuery({
    queryKey: ["assistant-status"],
    queryFn: assistantStatus,
    retry: false,
    refetchInterval: 20_000,
  });
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<AssistantTurn[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const online = status?.online === true;

  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [turns, pending]);

  const ask = async (text: string) => {
    const message = text.trim();
    if (!message || pending) return;
    setDraft("");
    setError(null);
    const history = turns.filter((turn) => turn.content);
    setTurns((current) => [...current, { role: "user", content: message }, { role: "assistant", content: "" }]);
    setPending(true);
    try {
      const [freshLedger, freshRooms, freshServices] = await Promise.all([dashboard.refetch(), roomQuery.refetch(), serviceQuery.refetch()]);
      const reply = await assistantChat(message, history, ledgerContext(freshLedger.data ?? ledger, freshRooms.data ?? rooms, freshServices.data ?? services, message), (partial) => {
        setTurns((current) => {
          const next = current.slice();
          const last = next.length - 1;
          if (next[last]?.role === "assistant") next[last] = { role: "assistant", content: partial };
          return next;
        });
      });
      setTurns((current) => {
        const next = current.slice();
        const last = next.length - 1;
        if (next[last]?.role === "assistant") next[last] = { role: "assistant", content: reply };
        return next;
      });
    } catch (err) {
      setTurns((current) => current.filter((turn, index) => turn.content || index !== current.length - 1));
      setError(err instanceof Error ? err.message : "Trợ lý không trả lời được.");
    } finally {
      setPending(false);
      field.current?.focus();
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-12rem)] w-full max-w-3xl flex-col lg:h-[calc(100dvh-9rem)]">
      <header className="flex items-baseline justify-between gap-4 pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1a1410] dark:text-white">Trợ lý</h1>
        <p className="text-sm text-[#7a3f24] dark:text-brand-200">
          <span className={cn("mr-1.5 inline-block size-1.5 translate-y-[-1px] rounded-full", online ? "bg-[#2f6b45]" : "bg-[#9a3412]")} />
          {statusDown ? "Chưa thấy Ollama trên máy này" : online ? "Đang chạy trên máy này" : "Đang nối máy này"}
        </p>
      </header>

      <div ref={scroller} className="flex flex-1 flex-col gap-4 overflow-y-auto pb-4 [scrollbar-color:#e4d7c6_transparent]">
        {turns.length === 0 && (
          <p className="m-auto max-w-[36ch] text-center text-[15px] leading-relaxed text-[#5c4636] dark:text-brand-100">
            Hỏi như nói với người trong nhà. Câu thường thì ngắn, kế hoạch thì bàn kỹ.
          </p>
        )}
        {turns.map((turn, index) =>
          turn.role === "user" ? (
            <p key={index} className="ml-auto max-w-[min(34rem,88%)] rounded-[1.25rem] rounded-br-md bg-[#7a3f24] px-4 py-2.5 text-sm leading-relaxed text-[#fbf6ef] selection:bg-[#fbf6ef] selection:text-[#7a3f24]">
              {turn.content}
            </p>
          ) : (
            <p key={index} className="max-w-[65ch] whitespace-pre-wrap text-[15px] leading-7 text-[#1a1410] selection:bg-[#f3e2d2] dark:text-slate-100">
              {turn.content || (pending && index === turns.length - 1 ? <span className="inline-block h-4 w-px animate-pulse bg-[#7a3f24]" /> : null)}
            </p>
          ),
        )}
        {error && <p className="text-sm text-[#9f1239]">{error}</p>}
      </div>

      <form
        className="pt-2"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(draft);
        }}
      >
        <div className="flex items-end gap-2 rounded-2xl border border-[#e4d7c6] bg-[#fbf6ef] p-2 shadow-[0_10px_24px_-18px_rgba(26,20,16,0.45)] dark:border-white/10 dark:bg-ink-950">
          <label className="sr-only" htmlFor="assistant-draft">
            Câu hỏi cho trợ lý
          </label>
          <textarea
            id="assistant-draft"
            ref={field}
            rows={1}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              event.target.style.height = "0px";
              event.target.style.height = `${Math.min(event.target.scrollHeight, 140)}px`;
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void ask(draft);
              }
            }}
            placeholder="Viết câu hỏi"
            className="max-h-36 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 text-[#1a1410] caret-[#7a3f24] outline-none placeholder:text-[#6b5344] focus-visible:outline-none dark:text-white dark:placeholder:text-brand-200"
          />
          <button
            type="submit"
            disabled={pending || !draft.trim()}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#7a3f24] text-[#fbf6ef] transition hover:bg-[#964f2c] disabled:opacity-40"
            aria-label="Gửi câu hỏi"
          >
            <ArrowUp className="size-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
