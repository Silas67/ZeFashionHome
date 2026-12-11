import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { EVENT, EVENT_LOCATION } from "@/lib/event";

const WORKER_URL = "https://ze-mailer.houseofze.workers.dev";

const benefits = [
    { icon: "✦", text: "Hear from us if a place becomes available" },
    { icon: "✦", text: "Stay in touch for updates on future Zë events" },
    { icon: "✦", text: "Joining the waitlist does not issue a ticket or guarantee entry" },
];

const schema = z.object({
    name: z.string().trim().min(2, "Please enter your full name").max(100),
    email: z.string().trim().email("A valid email is required").max(255),
    phone: z
        .string()
        .trim()
        .min(7, "Please enter a valid phone number")
        .max(20, "Phone number is too long"),
    city: z.string().trim().max(80).optional().or(z.literal("")),
});

interface WaitlistModalProps {
    open: boolean;
    onClose: () => void;
}

export const WaitlistModal = ({ open, onClose }: WaitlistModalProps) => {
    const [submitting, setSubmitting] = useState(false);
    const [confirmation, setConfirmation] = useState<{ code: string; name: string } | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (!open) {
            setConfirmation(null);
            setErrors({});
        }
    }, [open]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrors({});
        const fd = new FormData(e.currentTarget);
        const data = {
            name: String(fd.get("name") ?? ""),
            email: String(fd.get("email") ?? ""),
            phone: String(fd.get("phone") ?? ""),
            city: String(fd.get("city") ?? ""),
        };
        const parsed = schema.safeParse(data);
        if (!parsed.success) {
            const errs: Record<string, string> = {};
            parsed.error.issues.forEach((i) => (errs[String(i.path[0])] = i.message));
            setErrors(errs);
            return;
        }
        setSubmitting(true);
        try {
            const code = `ZE-WL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
            const res = await fetch(WORKER_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ intent: "waitlist", code, ...parsed.data }),
            });
            if (!res.ok) throw new Error("Server error");
            setConfirmation({ code, name: parsed.data.name });
            toast.success("You're on the waitlist. We'll be in touch.");
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
            <DialogContent className="w-[calc(100vw_-_2rem)] max-w-4xl max-h-[90svh] overflow-y-auto bg-ink text-paper border-paper/15 rounded-none sm:rounded-none p-0 gap-0 grid md:grid-cols-2">
                            {/* Left — Benefits */}
                            <div className="p-8 md:p-12 bg-paper/[0.03] border-r border-paper/10 flex flex-col justify-between">
                                <div>
                                    <p className="text-[10px] tracking-[0.25em] uppercase text-champagne">{EVENT.dateLong}</p>
                                    <DialogTitle asChild><h2 className="mt-4 font-serif font-normal text-4xl md:text-5xl leading-[1.1]">
                                        Join the<br />
                                        <em className="text-rose">waitlist.</em>
                                    </h2></DialogTitle>
                                    <p className="mt-4 text-[10px] tracking-[0.15em] uppercase text-paper/65">{EVENT.time}</p>
                                    <p className="mt-2 text-[10px] tracking-[0.15em] uppercase text-paper/65">{EVENT.venue}, {EVENT_LOCATION}</p>

                                    <DialogDescription asChild><p className="mt-6 text-sm leading-relaxed text-paper/80">Tickets are sold out, but the waitlist is open. We will contact you if a place becomes available.</p></DialogDescription>
                                    <div className="mt-6 space-y-4">
                                        {benefits.map((b) => (
                                            <div key={b.text} className="flex items-start gap-4">
                                                <span className="text-champagne text-[10px] mt-1 flex-shrink-0">{b.icon}</span>
                                                <span className="text-paper/70 text-sm leading-relaxed">{b.text}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <p className="mt-10 pt-8 border-t border-paper/10 text-xs text-paper/60 leading-relaxed font-serif italic">
                                    No spam. We'll only reach out when it matters.
                                </p>
                            </div>

                            {/* Right — Form or Confirmation */}
                            <div className="p-8 md:p-12">
                                <AnimatePresence mode="wait">
                                    {confirmation ? (
                                        <motion.div
                                            key="conf"
                                            initial={{ opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.6 }}
                                        >
                                            <p className="text-[10px] tracking-[0.25em] uppercase text-champagne">You're in</p>
                                            <h3 className="mt-4 font-serif text-4xl leading-tight">
                                                Thank you,<br />
                                                <em className="text-rose">{confirmation.name.split(" ")[0]}.</em>
                                            </h3>
                                            <p className="mt-4 text-paper/60 text-sm leading-relaxed">
                                                You're on the Zë waitlist. This is a waitlist reference, not an entry ticket. We'll contact you if a place becomes available.
                                            </p>

                                            <dl className="mt-8 space-y-3 text-sm">
                                                {[
                                                    { k: "Reference", v: confirmation.code },
                                                    { k: "Date", v: EVENT.dateLong },
                                                    { k: "Time", v: EVENT.time },
                                                    { k: "Venue", v: `${EVENT.venue}, ${EVENT_LOCATION}` },
                                                ].map(({ k, v }) => (
                                                    <div key={k} className="flex justify-between border-t border-paper/10 pt-3">
                                                        <dt className="text-paper/65 uppercase tracking-[0.15em] text-[10px]">{k}</dt>
                                                        <dd className="text-right text-paper text-xs">{v}</dd>
                                                    </div>
                                                ))}
                                            </dl>

                                            <div className="mt-8 flex gap-4">
                                                <Button variant="ghost" size="sm" className="text-paper hover:bg-paper/10" onClick={() => setConfirmation(null)}>
                                                    ← Add another
                                                </Button>
                                                <Button variant="ghost" size="sm" className="text-paper hover:bg-paper/10" onClick={onClose}>
                                                    Close
                                                </Button>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <motion.form
                                            key="form"
                                            onSubmit={handleSubmit}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="space-y-8"
                                            noValidate
                                        >
                                            <div>
                                                <p className="text-[10px] tracking-[0.25em] uppercase text-champagne">Stay close</p>
                                                <h3 className="mt-3 font-serif text-3xl md:text-4xl">Be first to know.</h3>
                                            </div>

                                            <div className="space-y-6">
                                                <ModalField name="name" label="Full Name" placeholder="Yael Cohen" error={errors.name} />
                                                <ModalField name="email" type="email" label="Email" placeholder="you@studio.com" error={errors.email} />
                                                <ModalField name="phone" type="tel" label="Phone Number" placeholder="+234 801 234 5678" error={errors.phone} />
                                                <ModalField name="city" label="City" placeholder="Abuja" error={errors.city} />
                                            </div>

                                            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
                                                <Button type="submit" variant="champagne" size="lg" disabled={submitting} className="min-w-[180px]">
                                                    {submitting ? "Joining…" : "Join waitlist"}
                                                </Button>
                                                <p className="text-[10px] text-paper/65 leading-relaxed">
                                                    Free. No spam. Unsubscribe anytime.
                                                </p>
                                            </div>
                                        </motion.form>
                                    )}
                                </AnimatePresence>
                            </div>

            </DialogContent>
        </Dialog>
    );
};

const ModalField = ({
    name, label, type = "text", placeholder, error,
}: {
    name: string; label: string; type?: string; placeholder?: string; error?: string;
}) => (
    <label className="block">
        <span className="text-[10px] tracking-[0.15em] uppercase text-paper/65">{label}</span>
        <input
            name={name}
            type={type}
            placeholder={placeholder}
            maxLength={500}
            className="mt-2 w-full bg-transparent border-0 border-b border-paper/20 focus:border-champagne outline-none py-3 font-sans text-base text-paper placeholder:text-paper/50 transition-colors"
        />
        {error && <span className="block mt-1 text-xs text-rose">{error}</span>}
    </label>
);
