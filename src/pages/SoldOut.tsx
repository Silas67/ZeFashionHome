import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { EVENT, EVENT_LOCATION } from "@/lib/event";
import { WaitlistModal } from "@/components/still/WaitlistModal";

export function TicketsClosed() {
  return (
    <section id="waitlist" className="bg-ink text-paper px-6 py-24 md:py-32">
      <div className="mx-auto max-w-4xl border-y border-paper/20 py-12 md:py-16">
        <h2 className="font-serif text-5xl md:text-7xl leading-none">Every place has<br /><em className="text-champagne">found its person.</em></h2>
        <p className="mt-8 max-w-xl text-paper/80 leading-relaxed">Tickets for Living Mannequin are sold out. Thank you for the love and support. We look forward to welcoming our registered guests.</p>
        <p className="mt-4 max-w-xl text-paper/80 leading-relaxed">Missed out this time? Stay in touch and look out for our next event. Follow <a href="https://www.instagram.com/ze.thebrand" target="_blank" rel="noopener noreferrer" className="text-champagne underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">@ze.thebrand on Instagram</a> for updates.</p>
        <p className="mt-4 text-sm text-paper/70">Already have a pass? Your existing ticket remains valid. Keep your confirmation email ready for entry.</p>
        <p className="mt-6 max-w-xl text-paper/80 text-sm">You can still join the waitlist. This does not issue a ticket or guarantee entry.</p>
        <Link to="/sold-out?waitlist=1" className="mt-4 mr-8 inline-flex min-h-12 items-center gap-4 bg-champagne px-6 text-ink text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Join the waitlist <ArrowUpRight size={18} aria-hidden="true" /></Link>
        <Link to="/sold-out" className="mt-8 inline-flex min-h-12 items-center gap-4 border-b border-champagne text-champagne text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Ticket information <ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export default function SoldOut() {
  const [searchParams, setSearchParams] = useSearchParams();
  const closeWaitlist = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("waitlist");
    setSearchParams(next, { replace: true });
  };
  useEffect(() => {
    const previous = document.title;
    document.title = `${EVENT.brand} · Tickets sold out · ${EVENT.name}`;
    return () => { document.title = previous; };
  }, []);

  return (
    <div className="min-h-svh bg-paper text-ink">
      <WaitlistModal open={searchParams.get("waitlist") === "1"} onClose={closeWaitlist} />
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-6 border-b border-ink/20 px-6 py-7 md:px-12">
        <Link to="/" className="font-serif text-4xl tracking-luxe focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" aria-label="Zë home">ZË</Link>
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"><ArrowLeft size={16} aria-hidden="true" /> Back to the exhibition</Link>
      </header>
      <main className="mx-auto grid max-w-6xl gap-14 px-6 py-16 md:grid-cols-[1.5fr_1fr] md:gap-20 md:px-12 md:py-28">
        <div>
          <h1 className="font-serif text-6xl leading-[.98] sm:text-8xl">Tickets<br /><em className="text-rose-deep">sold out.</em></h1>
          <p className="mt-10 max-w-md text-lg leading-relaxed">Every place has found its person. Thank you for making Living Mannequin part of your story.</p>
          <p className="mt-5 max-w-md leading-relaxed text-ink-soft">Ticket registration is now closed. We are no longer issuing new tickets for this exhibition.</p>
          <p className="mt-5 max-w-md leading-relaxed text-ink-soft">You can still join the waitlist to hear if a place becomes available. Joining does not issue a ticket or guarantee entry.</p>
          <Link to="/sold-out?waitlist=1" className="mt-6 inline-flex min-h-12 items-center gap-4 bg-ink px-6 text-paper text-sm hover:bg-ink-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Join the waitlist <ArrowUpRight size={18} aria-hidden="true" /></Link>
          <p className="mt-5 max-w-md leading-relaxed text-ink-soft">Missed out this time? Stay in touch and look out for our next event. Follow us on Instagram for updates on what's coming next.</p>
          <a href="https://www.instagram.com/ze.thebrand" target="_blank" rel="noopener noreferrer" className="mt-9 inline-flex min-h-12 items-center gap-4 border-b border-ink/40 text-sm hover:text-rose-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Stay connected with Zë <ArrowUpRight size={18} aria-hidden="true" /></a>
        </div>
        <div className="self-end border-t border-ink/25 pt-8">
          <h2 className="font-serif text-3xl">Already on the guest list?</h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">Your existing pass remains valid. Bring your QR pass or confirmation email to the entrance.</p>
          <dl className="mt-8 space-y-5 text-sm">
            <div><dt className="text-xs text-ink-soft">Date</dt><dd className="mt-1">{EVENT.dateLong}</dd></div>
            <div><dt className="text-xs text-ink-soft">Time</dt><dd className="mt-1">{EVENT.time}</dd></div>
            <div><dt className="text-xs text-ink-soft">Venue</dt><dd className="mt-1">{EVENT.venue}<br />{EVENT_LOCATION}</dd></div>
          </dl>
          <p className="mt-8 border-t border-ink/20 pt-6 text-sm">Questions about an existing booking?<br /><a className="inline-flex min-h-11 items-center break-all underline underline-offset-4 focus-visible:outline focus-visible:outline-2" href="mailto:ze.thebrand@gmail.com">ze.thebrand@gmail.com</a></p>
        </div>
      </main>
      <footer className="mx-auto max-w-6xl border-t border-ink/20 px-6 py-7 text-xs text-ink-soft md:px-12">{EVENT.brand} · {EVENT.name}</footer>
    </div>
  );
}
