import { useState } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  BadgeCheck,
  BellRing,
  Building2,
  Check,
  ChevronDown,
  CircleDollarSign,
  FileClock,
  Fingerprint,
  Gauge,
  History,
  Home,
  LayoutGrid,
  Lock,
  MessagesSquare,
  Menu,
  QrCode,
  ReceiptText,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Undo2,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { CountUp, Reveal } from "@/components/fx";
import { BoardingHouse } from "@/components/fx/BoardingHouse";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/Topbar";
import { useAuth, homePathFor } from "@/stores/auth";
import { cn } from "@/lib/format";

const features = [
  { icon: LayoutGrid, title: "Sơ đồ phòng trực quan", desc: "Nhìn một lần biết phòng nào trống, đang thuê, đang bảo trì hay còn nợ. Lọc theo tầng, theo khu.", span: "md:col-span-2" },
  { icon: ScanLine, title: "Đọc chỉ số bằng OCR", desc: "Chụp đồng hồ, hệ thống gợi ý số. Người ghi luôn xác nhận lại trước khi tính tiền." },
  { icon: ReceiptText, title: "Lập hóa đơn cả khu trong 30 giây", desc: "Tự lấy giá theo ngày hiệu lực, chỉ số đã xác nhận, số người ở. Bấm lại cũng không sinh hóa đơn trùng." },
  { icon: Wallet, title: "Thu nhiều lần, công nợ tự động", desc: "Khách trả 600k rồi 400k? Phân bổ đúng hóa đơn, nợ tự giảm, tiền dư tách riêng.", span: "md:col-span-2" },
  { icon: CircleDollarSign, title: "Quyết toán cọc minh bạch", desc: "Nợ + khấu trừ được duyệt → cấn cọc → hoàn hoặc thu thêm. Cọc không bao giờ âm." },
  { icon: History, title: "Nhật ký không thể xóa", desc: "Ai sửa giá, ai thu tiền, ai hủy phiếu — đều có người, thời điểm, giá trị trước/sau." },
  { icon: Smartphone, title: "Cổng người thuê", desc: "Người thuê tự xem hóa đơn, lịch sử đóng tiền, báo hỏng — bớt tin nhắn hỏi đi hỏi lại." },
  { icon: MessagesSquare, title: "Trợ lý Qwen3 trên máy này", desc: "Hỏi check-in, công nợ, cọc. Model 4 tỷ tham số đọc sổ demo đang mở và nói khi không có số, thay vì bịa." },
];

const steps = [
  { icon: Gauge, title: "Ghi chỉ số", desc: "Nhập tay hoặc chụp ảnh; chặn số mới nhỏ hơn số cũ." },
  { icon: ReceiptText, title: "Lập hóa đơn", desc: "Hàng loạt, có công thức từng dòng, chống trùng kỳ." },
  { icon: Wallet, title: "Thu tiền", desc: "Tiền mặt, chuyển khoản, ví; thu nhiều lần đều khớp." },
  { icon: BadgeCheck, title: "Đối soát", desc: "Mọi con số trên báo cáo đều mở ra được chứng từ gốc." },
];

const principles = [
  { icon: Undo2, title: "Không tẩy xóa tiền", desc: "Ghi sai thì hủy có lý do và ghi bút toán mới; phiếu gốc vẫn còn." },
  { icon: Gauge, title: "Số dư tính từ lịch sử", desc: "Công nợ, cọc, quỹ không lưu cứng — luôn cộng lại từ chứng từ." },
  { icon: FileClock, title: "Tạo phiên bản, không sửa đè", desc: "Gia hạn, đổi giá đều lưu phiên bản; hóa đơn cũ giữ nguyên." },
  { icon: Fingerprint, title: "Bấm hai lần không thu hai lần", desc: "Mỗi thao tác tiền có khóa chống lặp (idempotency)." },
];

const plans = [
  { name: "Khởi đầu", price: 0, unit: "Miễn phí mãi mãi", desc: "Cho chủ trọ mới bắt đầu số hóa.", features: ["Tối đa 10 phòng", "Hóa đơn & phiếu thu", "Cổng người thuê", "Sao lưu hằng tuần"], cta: "Bắt đầu miễn phí" },
  { name: "Chuyên nghiệp", price: 149000, unit: "/ tháng", desc: "Cho chủ trọ 1–3 khu đang vận hành.", features: ["Tối đa 60 phòng", "OCR chỉ số không giới hạn", "Nhắc nợ tự động qua Zalo/SMS", "Nhân viên & phân quyền theo khu", "Báo cáo dòng tiền"], cta: "Dùng thử 30 ngày", featured: true },
  { name: "Doanh nghiệp", price: 399000, unit: "/ tháng", desc: "Chuỗi nhà trọ, căn hộ dịch vụ.", features: ["Không giới hạn phòng & khu", "Thu tiền qua VietQR tự đối soát", "API & xuất kế toán", "Nhật ký & sao lưu nâng cao", "Hỗ trợ ưu tiên 24/7"], cta: "Liên hệ tư vấn" },
];

const faqs = [
  { q: "Dữ liệu tiền có bị sửa lén được không?", a: "Không. Hóa đơn đã phát hành và phiếu thu không sửa đè được. Muốn đổi phải lập điều chỉnh hoặc hủy có lý do, và mọi thay đổi đều vào nhật ký không thể xóa." },
  { q: "Khách đóng tiền nhiều lần thì sao?", a: "Mỗi lần thu là một phiếu, được phân bổ vào đúng hóa đơn. Công nợ tự giảm, tiền thừa được giữ riêng để hoàn hoặc trừ kỳ sau." },
  { q: "Trả phòng tính cọc thế nào?", a: "Hệ thống cộng nợ còn lại với các khoản khấu trừ đã duyệt, cấn vào cọc khả dụng, rồi cho ra số phải hoàn hoặc phải thu thêm. Bấm xác nhận hai lần cũng chỉ hoàn một lần." },
  { q: "Tôi có cần cài đặt gì không?", a: "Không. BoardingHub chạy trên trình duyệt, điện thoại và máy tính. Người thuê chỉ cần đường dẫn và tài khoản được cấp." },
];

function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <BoardingHouse />
      <div className="card absolute top-10 left-0 hidden items-center gap-2.5 px-3.5 py-2.5 sm:flex">
        <div className="flex size-8 items-center justify-center rounded-full bg-emerald-800 text-white">
          <Check className="size-4" />
        </div>
        <div>
          <div className="text-xs font-semibold text-slate-900 dark:text-white">Phòng 101 đã thu đủ</div>
          <div className="text-[11px] text-slate-500">+ 2.450.000 đ · chuyển khoản</div>
        </div>
      </div>
      <div className="card absolute right-0 bottom-8 hidden items-center gap-2.5 px-3.5 py-2.5 sm:flex">
        <div className="flex size-8 items-center justify-center rounded-full bg-brand-600 text-white">
          <Home className="size-4" />
        </div>
        <div>
          <div className="text-xs font-semibold text-slate-900 dark:text-white">2 tầng · 12 phòng</div>
          <div className="text-[11px] text-slate-500">Hiên trước, 2 phòng trống</div>
        </div>
      </div>
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto max-w-3xl divide-y divide-[#e7dccb] dark:divide-white/10">
      {faqs.map((f, i) => (
        <div key={f.q} className="py-4">
          <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 text-left">
            <span className="font-semibold text-slate-900 dark:text-white">{f.q}</span>
            <ChevronDown className={cn("size-5 shrink-0 text-slate-400", open === i && "rotate-180 text-brand-700")} />
          </button>
          {open === i && <p className="pt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.a}</p>}
        </div>
      ))}
    </div>
  );
}

export default function Landing() {
  const user = useAuth((s) => s.user);
  const [yearly, setYearly] = useState(false);
  const [menu, setMenu] = useState(false);
  const cta = user ? homePathFor(user) : "/login";
  const sections = [
    ["#tinh-nang", "Tính năng"],
    ["#quy-trinh", "Quy trình"],
    ["#nguyen-tac", "Nguyên tắc tiền"],
    ["#bang-gia", "Bảng giá"],
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f6f1ea] text-slate-900 dark:bg-ink-950 dark:text-white">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#e7dccb] bg-[#f6f1ea] dark:border-white/10 dark:bg-ink-950">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-5">
          <Link to="/" className="min-w-0">
            <Logo className="[&>div:last-child]:max-[359px]:hidden" />
          </Link>
          <nav className="ml-4 hidden items-center gap-6 text-sm text-slate-600 md:flex dark:text-slate-300">
            {sections.map(([h, l]) => (
              <a key={h} href={h} className="hover:text-brand-700 dark:hover:text-white">
                {l}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <Button to={cta} variant="ghost" size="sm" className="hidden sm:inline-flex">
              {user ? "Vào ứng dụng" : "Đăng nhập"}
            </Button>
            <Button to={cta} size="sm" className="px-2.5 sm:px-3">
              <span className="sm:hidden">Demo</span>
              <span className="hidden sm:inline">Dùng thử</span>
            </Button>
            <button type="button" className="inline-flex size-9 items-center justify-center rounded-xl text-slate-600 md:hidden dark:text-slate-300" aria-label="Mở menu trang chủ" onClick={() => setMenu(true)}>
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-[70] md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-slate-950/40" aria-label="Đóng menu" onClick={() => setMenu(false)} />
            <motion.nav initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} className="absolute inset-x-3 top-3 rounded-2xl border border-[#e7dccb] bg-[#fffdf9] p-3 shadow-xl dark:border-white/10 dark:bg-ink-900">
              <div className="mb-2 flex items-center justify-between px-2">
                <span className="text-sm font-semibold text-slate-900 dark:text-white">Mục lục</span>
                <button type="button" aria-label="Đóng" onClick={() => setMenu(false)} className="rounded-lg p-1.5 text-slate-500">
                  <X className="size-4" />
                </button>
              </div>
              {sections.map(([h, l]) => (
                <a key={h} href={h} onClick={() => setMenu(false)} className="block rounded-xl px-3 py-3 text-sm text-slate-700 hover:bg-brand-50 dark:text-slate-200 dark:hover:bg-white/5">
                  {l}
                </a>
              ))}
              <Button to={cta} className="mt-2 w-full">
                {user ? "Vào ứng dụng" : "Đăng nhập"}
              </Button>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="pt-28 pb-16 sm:pt-32">
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-2">
          <div>
            <a href="#tinh-nang" className="text-sm text-brand-700 hover:underline dark:text-brand-300">
              Đọc chỉ số điện nước bằng ảnh đồng hồ
            </a>
            <h1 className="mt-5 text-4xl leading-[1.12] font-semibold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
              Quản lý nhà trọ, minh bạch từng đồng.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              Phòng, hợp đồng, điện nước, hóa đơn, công nợ và quyết toán cọc trong một nơi. Trợ lý Qwen3 4B chạy trên chính máy này: giải thích sổ và quy trình, không tự sửa số liệu.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to={cta} size="lg">
                Vào bản demo
              </Button>
              <Button to={user ? "/app/assistant" : "/login?next=/app/assistant"} size="lg" variant="secondary">
                Hỏi Qwen3
              </Button>
              <Button size="lg" variant="secondary" onClick={() => document.getElementById("quy-trinh")?.scrollIntoView({ behavior: "smooth" })}>
                Xem cách hoạt động
              </Button>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-6">
              {[
                { v: 30, s: " giây", l: "lập hóa đơn cả khu" },
                { v: 0, s: " đồng", l: "lệch giữa sổ và báo cáo" },
                { v: 100, s: "%", l: "thao tác tiền có nhật ký" },
              ].map((x) => (
                <div key={x.l}>
                  <div className="text-xl font-semibold text-slate-950 dark:text-white">
                    <CountUp value={x.v} duration={1.2} />
                    {x.s}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">{x.l}</div>
                </div>
              ))}
            </div>
          </div>
          <HeroMockup />
        </div>
      </section>

      <section id="tinh-nang" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <Reveal>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">Mọi việc của một nhà trọ, gói gọn trong một màn hình</h2>
          <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-400">Thiết kế theo đúng quy trình thật: từ lúc khách đến xem phòng đến lúc trả phòng hoàn cọc.</p>
        </Reveal>
        <div className="mt-12 grid gap-x-8 gap-y-10 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className={cn("border-t border-[#e4d7c6] pt-5 dark:border-white/10", f.span)}>
              <f.icon className="size-5 text-brand-700 dark:text-brand-300" />
              <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="quy-trinh" className="scroll-mt-20 bg-[#fffdf9] py-20 dark:bg-ink-900/40">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">Bốn bước, cuối tháng nhẹ tênh</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title}>
                <s.icon className="size-5 text-brand-700 dark:text-brand-300" />
                <div className="mt-4 text-sm text-brand-700 dark:text-brand-300">Bước {i + 1}</div>
                <h3 className="mt-1 font-semibold text-slate-950 dark:text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="nguyen-tac" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">Tiền đã ghi là không mất dấu</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-400">Bốn nguyên tắc được cài ngay trong cơ sở dữ liệu (trigger, ràng buộc, khóa chống lặp), không phụ thuộc vào việc người dùng có cẩn thận hay không.</p>
            <div className="mt-8 flex items-start gap-4 border-t border-[#e4d7c6] pt-5 dark:border-white/10">
              <ShieldCheck className="size-5 shrink-0 text-brand-700 dark:text-brand-300" />
              <p className="text-sm text-slate-700 dark:text-slate-300">
                <b className="font-semibold text-slate-950 dark:text-white">68/68 kiểm thử ràng buộc đạt.</b> Chặn cọc âm, hóa đơn trùng kỳ, sửa chứng từ đã chốt, hai hợp đồng trên một phòng.
              </p>
            </div>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            {principles.map((p) => (
              <div key={p.title} className="border-t border-[#e4d7c6] pt-5 dark:border-white/10">
                <h3 className="font-semibold text-slate-950 dark:text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="bang-gia" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">Rẻ hơn một bữa cà phê mỗi phòng</h2>
          <div className="mt-6 inline-flex items-center gap-1 rounded-full border border-[#e4d7c6] bg-white p-1 dark:border-white/10 dark:bg-ink-900">
            {[false, true].map((y) => (
              <button key={String(y)} onClick={() => setYearly(y)} className={cn("rounded-full px-4 py-1.5 text-sm", yearly === y ? "bg-brand-700 text-white" : "text-slate-600 dark:text-slate-400")}>
                {y ? "Theo năm −20%" : "Theo tháng"}
              </button>
            ))}
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {plans.map((p) => {
              const price = yearly ? Math.round((p.price * 0.8) / 1000) * 1000 : p.price;
              return (
                <div key={p.name} className={cn("card flex h-full flex-col p-7", p.featured && "border-brand-700")}>
                  {p.featured && <div className="mb-4 w-fit rounded-full bg-brand-700 px-3 py-1 text-xs text-white">Phổ biến nhất</div>}
                  <h3 className="text-lg font-semibold text-slate-950 dark:text-white">{p.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{p.desc}</p>
                  <div className="mt-6 flex items-end gap-1">
                    <span className="text-3xl font-semibold text-slate-950 dark:text-white">{price === 0 ? "0đ" : `${(price / 1000).toLocaleString("vi-VN")}k`}</span>
                    <span className="pb-1 text-sm text-slate-500">{p.unit}</span>
                  </div>
                  <ul className="mt-6 flex-1 space-y-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                        <Check className="mt-0.5 size-4 shrink-0 text-brand-700" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Button to={cta} variant={p.featured ? "primary" : "secondary"} className="mt-8 w-full">
                    {p.cta}
                  </Button>
                </div>
              );
            })}
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { icon: QrCode, t: "Thu qua VietQR", d: "Phí 0,3%/giao dịch, tự khớp phiếu thu" },
              { icon: BellRing, t: "Nhắc nợ Zalo ZNS", d: "300đ/tin, gửi đúng người đúng hạn" },
              { icon: Lock, t: "Lưu trữ hồ sơ", d: "Ảnh bàn giao, PDF hợp đồng có mã hóa" },
            ].map((a) => (
              <div key={a.t} className="card flex items-center gap-3 p-4">
                <a.icon className="size-5 text-brand-700" />
                <div>
                  <div className="text-sm font-semibold text-slate-950 dark:text-white">{a.t}</div>
                  <div className="text-xs text-slate-500">{a.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <h2 className="mb-8 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">Câu hỏi thường gặp</h2>
        <Faq />
      </section>

      <section className="px-5 pb-20">
        <div className="mx-auto max-w-6xl rounded-2xl bg-brand-700 px-8 py-14 text-white">
          <Building2 className="size-6" />
          <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">Sẵn sàng số hóa nhà trọ của bạn?</h2>
          <p className="mt-4 max-w-xl text-white/85">Dùng ngay bản demo với dữ liệu thật: 2 khu, 32 phòng, 4 tháng hóa đơn. Đăng nhập một chạm, không cần đăng ký.</p>
          <Link to={cta} className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-brand-700">
            <Users className="size-5" /> Đăng nhập demo
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#e7dccb] py-10 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-sm text-slate-500 sm:flex-row">
          <Logo />
          <span>© {new Date().getFullYear()} BoardingHub · Đồ án cuối kỳ · React + Spring Boot</span>
        </div>
      </footer>
    </div>
  );
}
