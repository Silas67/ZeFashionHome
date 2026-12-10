import { useState } from "react";

const WORKER_URL = "https://ze-mailer.houseofze.workers.dev";

type Signup = {
    name: string;
    email: string;
    phone?: string;
    tier?: string;
    city: string;
    note?: string;
    code: string;
    intent?: string;
    timestamp: string;
};

type Tab = "tickets" | "waitlist";
type Audience =
    | "everyone"
    | "tickets"
    | "waitlist"
    | "general"
    | "vip"
    | "exhibitor"
    | "sponsor";

const TIER_COLORS: Record<string, string> = {
    general: "bg-zinc-700 text-zinc-200",
    vip: "bg-rose-900 text-rose-200",
    exhibitor: "bg-amber-900 text-amber-200",
    sponsor: "bg-yellow-700 text-yellow-100",
};

const DeleteButton = ({ onClick, busy }: { onClick: () => void; busy: boolean }) => (
    <button
        onClick={onClick}
        disabled={busy}
        title="Delete signup"
        className="text-[10px] tracking-[0.15em] uppercase text-[#f0ede6]/30 hover:text-rose-400 disabled:opacity-40 transition-colors"
    >
        {busy ? "Deleting…" : "Delete"}
    </button>
);

export const Admin = () => {
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [signups, setSignups] = useState<Signup[]>([]);
    const [loading, setLoading] = useState(false);
    const [authed, setAuthed] = useState(false);
    const [error, setError] = useState("");
    const [tab, setTab] = useState<Tab>("tickets");
    const [ticketFilter, setTicketFilter] = useState("all");
    const [deleting, setDeleting] = useState<string | null>(null);
    const [showAnnouncement, setShowAnnouncement] = useState(false);
    const [announcementSubject, setAnnouncementSubject] = useState("");
    const [announcementMessage, setAnnouncementMessage] = useState("");
    const [announcementAudience, setAnnouncementAudience] =
        useState<Audience>("everyone");
    const [sendingAnnouncement, setSendingAnnouncement] = useState(false);
    const [announcementResult, setAnnouncementResult] = useState("");

    const login = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`${WORKER_URL}/admin?password=${encodeURIComponent(password)}`);
            if (res.status === 401) { setError("Incorrect password."); setLoading(false); return; }
            const data = await res.json() as { signups: Signup[]; total: number };
            setSignups(data.signups);
            setAuthed(true);
        } catch {
            setError("Failed to connect. Try again.");
        } finally {
            setLoading(false);
        }
    };

    const remove = async (s: Signup) => {
        if (!window.confirm(`Delete ${s.name} (${s.code})? This cannot be undone.`)) return;
        setDeleting(s.code);
        setError("");
        try {
            const res = await fetch(
                `${WORKER_URL}/admin?password=${encodeURIComponent(password)}&code=${encodeURIComponent(s.code)}`,
                { method: "DELETE" }
            );
            if (!res.ok) throw new Error("Delete failed");
            setSignups((prev) => prev.filter((x) => x.code !== s.code));
        } catch {
            setError(`Could not delete ${s.code}. Try again.`);
        } finally {
            setDeleting(null);
        }
    };

    const sendAnnouncement = async () => {
        if (!announcementSubject.trim() || !announcementMessage.trim()) {
            setAnnouncementResult("Please enter a subject and message.");
            return;
        }

        const audienceNames: Record<Audience, string> = {
            everyone: "everyone",
            tickets: "all ticket holders",
            waitlist: "the waitlist",
            general: "General ticket holders",
            vip: "VIP ticket holders",
            exhibitor: "Creatives ticket holders",
            sponsor: "Sponsor ticket holders",
        };

        const confirmed = window.confirm(
            `Send this announcement to ${audienceNames[announcementAudience]}?`
        );

        if (!confirmed) return;

        setSendingAnnouncement(true);
        setAnnouncementResult("");

        try {
            const res = await fetch(
                `${WORKER_URL}/admin/announcement?password=${encodeURIComponent(password)}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        subject: announcementSubject.trim(),
                        message: announcementMessage.trim(),
                        audience: announcementAudience,
                    }),
                }
            );

            const data = await res.json() as {
                success?: boolean;
                total?: number;
                sent?: number;
                failed?: number;
                error?: string;
                accepted?: number;
                pending?: number;
                errors?: string[];
            };

            if (!res.ok) {
                throw new Error(data.error || "Failed to send announcement");
            }

            const pending = data.pending ?? data.failed ?? 0;
            setAnnouncementResult(
                `${data.accepted ?? data.sent ?? 0} of ${data.total ?? 0} emails accepted for sending. ` +
                (pending ? `${pending} still need confirmation. ${data.errors?.join(" ") || "Please retry."} Keep the same subject, message and audience when retrying so accepted batches are skipped.` :
                    "All batches were accepted by the email provider; inbox delivery is not yet confirmed.")
            );

            if (!pending) {
                setAnnouncementSubject("");
                setAnnouncementMessage("");
            }

        } catch (error) {
            setAnnouncementResult(
                error instanceof Error
                    ? error.message
                    : "Failed to send announcement."
            );
        } finally {
            setSendingAnnouncement(false);
        }
    };

    const tickets = signups.filter((s) => !s.intent || s.intent === "ticket");
    const waitlist = signups.filter((s) => s.intent === "waitlist");
    const filteredTickets = ticketFilter === "all" ? tickets : tickets.filter((s) => s.tier === ticketFilter);
    const tierCount = (t: string) => tickets.filter((s) => s.tier === t).length;

    if (!authed) {
        return (
            <div className="min-h-screen bg-[#0e0e0e] flex items-center justify-center px-6">
                <div className="w-full max-w-sm">
                    <p className="text-[11px] tracking-[0.25em] uppercase text-[#c9a96e] mb-6">Zë · Admin</p>
                    <h1 className="font-serif text-4xl text-[#f0ede6] mb-10">Signups</h1>
                    <form onSubmit={login} className="space-y-6">
                        <div className="border-b border-[#f0ede6]/20 focus-within:border-[#c9a96e] transition-colors flex items-center gap-3">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter password"
                                className="flex-1 bg-transparent outline-none py-3 text-[#f0ede6] font-serif text-lg placeholder:text-[#f0ede6]/30"
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)}
                                className="text-[#f0ede6]/40 hover:text-[#f0ede6] transition-colors text-xs tracking-widest uppercase">
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                        {error && <p className="text-sm text-rose-400">{error}</p>}
                        <button type="submit" disabled={loading}
                            className="w-full py-4 bg-[#c9a96e] text-[#0e0e0e] text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[#f0ede6] transition-colors">
                            {loading ? "Checking…" : "Enter"}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0e0e0e] text-[#f0ede6] px-6 py-12 md:px-12">
            <div className="max-w-[1200px] mx-auto">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    
                    <div>
                        <p className="text-[11px] tracking-[0.25em] uppercase text-[#c9a96e] mb-3">Zë · Admin</p>
                        <h1 className="font-serif text-5xl">Dashboard</h1>
                    </div>

                    <div className="flex gap-8">
                        <div className="text-right">
                            <p className="font-serif text-4xl text-[#c9a96e]">
                                {tickets.length}
                            </p>
                            <p className="text-[10px] tracking-[0.2em] uppercase text-[#f0ede6]/40 mt-1">
                                Tickets
                            </p>
                        </div>

                        <div className="text-right">
                            <p className="font-serif text-4xl text-rose-400">
                                {waitlist.length}
                            </p>
                            <p className="text-[10px] tracking-[0.2em] uppercase text-[#f0ede6]/40 mt-1">
                                Waitlist
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            setShowAnnouncement(true);
                            setAnnouncementResult("");
                        }}
                            className=" px-6 py-3 bg-[#c9a96e] text-[#0e0e0e] text-[10px] tracking-[0.2em] uppercase
                                hover:bg-[#f0ede6] transition-colors"
                    >
                        Send Announcement
                    </button>
                </div>

                {error && (
                    <p className="mb-6 border border-rose-900/60 bg-rose-950/30 px-4 py-3 text-sm text-rose-300">{error}</p>
                )}

                {/* Tab toggle */}
                <div className="flex gap-px bg-[#f0ede6]/10 mb-10 w-fit">
                    {(["tickets", "waitlist"] as Tab[]).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={`px-8 py-3 text-[10px] tracking-[0.2em] uppercase transition-all duration-300 ${tab === t ? "bg-[#c9a96e] text-[#0e0e0e]" : "bg-[#0e0e0e] text-[#f0ede6]/50 hover:text-[#f0ede6]"
                                }`}
                        >
                            {t === "tickets" ? `Tickets (${tickets.length})` : `Waitlist (${waitlist.length})`}
                        </button>
                    ))}
                </div>

                {/* Tickets tab */}
                {tab === "tickets" && (
                    <div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            {["general", "vip", "exhibitor", "sponsor"].map((t) => (
                                <div key={t} className="border border-[#f0ede6]/10 p-5">
                                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#f0ede6]/50">{t}</p>
                                    <p className="font-serif text-4xl mt-2">{tierCount(t)}</p>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-2 flex-wrap mb-6">
                            {["all", "general", "vip", "exhibitor", "sponsor"].map((t) => (
                                <button key={t} onClick={() => setTicketFilter(t)}
                                    className={`px-4 py-2 text-[10px] tracking-[0.15em] uppercase transition-colors ${ticketFilter === t ? "bg-[#c9a96e] text-[#0e0e0e]" : "border border-[#f0ede6]/15 text-[#f0ede6]/60 hover:border-[#f0ede6]/40"
                                        }`}>
                                    {t}
                                </button>
                            ))}
                        </div>

                        <div className="border border-[#f0ede6]/10 overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-[#f0ede6]/10">
                                        {["Name", "Email", "Phone", "Tier", "City", "Note", "Pass", "Date", ""].map((h) => (
                                            <th key={h} className="text-left px-6 py-4 text-[10px] tracking-[0.2em] uppercase text-[#f0ede6]/40 font-normal">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTickets.length === 0 ? (
                                        <tr><td colSpan={9} className="px-6 py-12 text-center text-[#f0ede6]/30 font-serif text-lg">No ticket signups yet.</td></tr>
                                    ) : filteredTickets.map((s) => (
                                        <tr key={s.code} className="border-b border-[#f0ede6]/5 hover:bg-[#f0ede6]/[0.02] transition-colors">
                                            <td className="px-6 py-4 font-serif text-base">{s.name}</td>
                                            <td className="px-6 py-4 text-[#f0ede6]/70">{s.email}</td>
                                            <td className="px-6 py-4 text-[#f0ede6]/70 whitespace-nowrap">{s.phone || "—"}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 text-[10px] tracking-[0.1em] uppercase rounded-sm ${TIER_COLORS[s.tier ?? ""] ?? "bg-zinc-700 text-zinc-200"}`}>
                                                    {s.tier ?? "—"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-[#f0ede6]/60">{s.city || "—"}</td>
                                            <td className="px-6 py-4 text-[#f0ede6]/60">{s.note || "—"}</td>
                                            <td className="px-6 py-4 font-mono text-xs text-[#c9a96e]">{s.code}</td>
                                            <td className="px-6 py-4 text-[#f0ede6]/40 text-xs">
                                                {new Date(s.timestamp).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <DeleteButton onClick={() => remove(s)} busy={deleting === s.code} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Waitlist tab */}
                {tab === "waitlist" && (
                    <div className="border border-[#f0ede6]/10 overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-[#f0ede6]/10">
                                    {["Name", "Email", "Phone", "City", "Reference", "Date", ""].map((h) => (
                                        <th key={h} className="text-left px-6 py-4 text-[10px] tracking-[0.2em] uppercase text-[#f0ede6]/40 font-normal">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {waitlist.length === 0 ? (
                                    <tr><td colSpan={7} className="px-6 py-12 text-center text-[#f0ede6]/30 font-serif text-lg">No waitlist signups yet.</td></tr>
                                ) : waitlist.map((s) => (
                                    <tr key={s.code} className="border-b border-[#f0ede6]/5 hover:bg-[#f0ede6]/[0.02] transition-colors">
                                        <td className="px-6 py-4 font-serif text-base">{s.name}</td>
                                        <td className="px-6 py-4 text-[#f0ede6]/70">{s.email}</td>
                                        <td className="px-6 py-4 text-[#f0ede6]/70 whitespace-nowrap">{s.phone || "—"}</td>
                                        <td className="px-6 py-4 text-[#f0ede6]/60">{s.city || "—"}</td>
                                        <td className="px-6 py-4 font-mono text-xs text-rose-400">{s.code}</td>
                                        <td className="px-6 py-4 text-[#f0ede6]/40 text-xs">
                                            {new Date(s.timestamp).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <DeleteButton onClick={() => remove(s)} busy={deleting === s.code} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {showAnnouncement && (
                    <div className="
                        fixed inset-0 z-50
                        bg-black/80
                        flex items-center justify-center
                        p-6
                    ">
                        <div className="
                            w-full max-w-2xl
                            max-h-[90vh]
                            overflow-y-auto
                            bg-[#141414]
                            border border-[#f0ede6]/10
                            p-8
                        ">

                            <div className="flex items-start justify-between gap-6 mb-8">
                                <div>
                                    <p className="
                                        text-[10px]
                                        tracking-[0.25em]
                                        uppercase
                                        text-[#c9a96e]
                                        mb-3
                                    ">
                                        Zë · Communications
                                    </p>

                                    <h2 className="font-serif text-3xl">
                                        Send Announcement
                                    </h2>
                                </div>

                                <button
                                    onClick={() => setShowAnnouncement(false)}
                                    disabled={sendingAnnouncement}
                                    className="
                                        text-[#f0ede6]/40
                                        hover:text-[#f0ede6]
                                        text-xl
                                    "
                                >
                                    ×
                                </button>
                            </div>

                            <div className="space-y-6">

                                {/* Audience */}
                                <div>
                                    <label htmlFor="announcement-audience" className="
                                        block
                                        text-[10px]
                                        tracking-[0.2em]
                                        uppercase
                                        text-[#f0ede6]/40
                                        mb-3
                                    ">
                                        Send To
                                    </label>

                                    <select
                                        id="announcement-audience"
                                        disabled={sendingAnnouncement}
                                        value={announcementAudience}
                                        onChange={(e) =>
                                            setAnnouncementAudience(
                                                e.target.value as Audience
                                            )
                                        }
                                        className="
                                            w-full
                                            bg-[#0e0e0e]
                                            border border-[#f0ede6]/15
                                            px-4 py-3
                                            text-sm
                                            text-[#f0ede6]
                                            outline-none
                                            focus:border-[#c9a96e]
                                        "
                                    >
                                        <option value="everyone">
                                            Everyone
                                        </option>

                                        <option value="tickets">
                                            All Ticket Holders
                                        </option>

                                        <option value="waitlist">
                                            Waitlist
                                        </option>

                                        <option value="general">
                                            General
                                        </option>

                                        <option value="vip">
                                            VIP
                                        </option>

                                        <option value="exhibitor">
                                            Creatives
                                        </option>

                                        <option value="sponsor">
                                            Sponsor
                                        </option>
                                    </select>
                                </div>

                                {/* Subject */}
                                <div>
                                    <label htmlFor="announcement-subject" className="
                                        block
                                        text-[10px]
                                        tracking-[0.2em]
                                        uppercase
                                        text-[#f0ede6]/40
                                        mb-3
                                    ">
                                        Subject
                                    </label>

                                    <input
                                        id="announcement-subject"
                                        disabled={sendingAnnouncement}
                                        value={announcementSubject}
                                        onChange={(e) =>
                                            setAnnouncementSubject(e.target.value)
                                        }
                                        placeholder="Important Update — Living Mannequin"
                                        className="
                                            w-full
                                            bg-transparent
                                            border-b border-[#f0ede6]/20
                                            px-0 py-3
                                            text-[#f0ede6]
                                            font-serif
                                            text-base
                                            outline-none
                                            focus:border-[#c9a96e]
                                            placeholder:text-[#f0ede6]/50
                                        "
                                    />
                                </div>

                                {/* Message */}
                                <div>
                                    <label htmlFor="announcement-message" className="
                                        block
                                        text-[10px]
                                        tracking-[0.2em]
                                        uppercase
                                        text-[#f0ede6]/40
                                        mb-3
                                    ">
                                        Message
                                    </label>

                                    <textarea
                                        id="announcement-message"
                                        disabled={sendingAnnouncement}
                                        value={announcementMessage}
                                        onChange={(e) =>
                                            setAnnouncementMessage(e.target.value)
                                        }
                                        rows={10}
                                        placeholder="Write your announcement here. Each guest receives a personalised greeting automatically."
                                        className="
                                            w-full
                                            bg-[#0e0e0e]
                                            border border-[#f0ede6]/15
                                            px-4 py-4
                                            text-base
                                            leading-7
                                            text-[#f0ede6]
                                            outline-none
                                            resize-y
                                            focus:border-[#c9a96e]
                                            placeholder:text-[#f0ede6]/50
                                        "
                                    />
                                </div>

                                {announcementResult && (
                                    <div role="status" aria-live="polite" className="
                                        border
                                        border-[#c9a96e]/30
                                        bg-[#c9a96e]/5
                                        px-4 py-3
                                        text-sm
                                        text-[#c9a96e]
                                    ">
                                        {announcementResult}
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="flex justify-end gap-3 pt-2">

                                    <button
                                        onClick={() => setShowAnnouncement(false)}
                                        disabled={sendingAnnouncement}
                                        className="
                                            px-6 py-3
                                            border border-[#f0ede6]/15
                                            text-[10px]
                                            tracking-[0.2em]
                                            uppercase
                                            text-[#f0ede6]/60
                                            hover:text-[#f0ede6]
                                        "
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        onClick={sendAnnouncement}
                                        disabled={
                                            sendingAnnouncement ||
                                            !announcementSubject.trim() ||
                                            !announcementMessage.trim()
                                        }
                                        className="
                                            px-6 py-3
                                            bg-[#c9a96e]
                                            text-[#0e0e0e]
                                            text-[10px]
                                            tracking-[0.2em]
                                            uppercase
                                            disabled:opacity-40
                                            hover:bg-[#f0ede6]
                                            transition-colors
                                        "
                                    >
                                        {sendingAnnouncement
                                            ? "Sending…"
                                            : "Send Announcement"}
                                    </button>

                                </div>

                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
