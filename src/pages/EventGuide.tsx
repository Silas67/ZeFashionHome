import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight, Download, MapPin, Plus } from "lucide-react";
import { EVENT, EVENT_LOCATION } from "@/lib/event";
import { PROGRAMME, PROGRAMME_IS_PREVIEW } from "@/lib/programme";
import gallery from "@/assets/story-still.jpg";
import "./EventGuide.css";

const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${EVENT.venue}, ${EVENT_LOCATION}`)}`;

const faqs = [
  { question: "What should I have ready at the entrance?", answer: "If you have received a Zë guest pass, keep the confirmation email or your personal pass page handy. This event guide is separate from your entry pass." },
  { question: "Is this the final programme?", answer: "This is a sample running order while the programme is being put together. The final programme will appear on this same page, so keep this link for the evening." },
  { question: "Where can I ask about access or arrival?", answer: <>For step-free access, parking or other arrival arrangements, contact the Zë team before your visit at <a href="mailto:ze.thebrand@gmail.com">ze.thebrand@gmail.com</a>. On the evening, ask a member of the event team for help.</> },
  { question: "How do I stay in touch?", answer: <>Follow <a href="https://www.instagram.com/ze.thebrand" target="_blank" rel="noopener noreferrer">@ze.thebrand on Instagram</a> for updates, or visit the <Link to="/">Zë website</Link>.</> },
];

export default function EventGuide() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${EVENT.brand} · ${EVENT.name} · Event guide`;
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <div className="event-guide">
      <a className="guide-skip" href="#programme">Skip to programme</a>
      <header className="guide-header">
        <Link className="guide-wordmark" to="/" aria-label="Zë home">ZË</Link>
        <span>YOUR EVENING WITH ZË</span>
        <a href="#venue">Find the venue <ArrowUpRight size={16} aria-hidden="true" /></a>
      </header>

      <main>
        <section className="guide-intro" aria-labelledby="guide-title">
          <div className="guide-intro-copy">
            <h1 id="guide-title">Living<br /><em>Mannequin.</em></h1>
            <p className="guide-welcome">Fashion, art, and the people who bring them to life. Welcome to your guide to the evening.</p>
            <div className="guide-event-facts">
              <p>{EVENT.dateLong}</p>
              <p>{EVENT.time}</p>
              <p>{EVENT.venue}<br />{EVENT_LOCATION}</p>
            </div>
            <a className="guide-text-link" href="#programme">Explore the programme <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <figure className="guide-photo">
            <img src={gallery} alt="Fashion portrait from the Zë Living Mannequin exhibition collection" fetchPriority="high" />
            <figcaption>A collection. A conversation. An evening.</figcaption>
          </figure>
        </section>

        <nav className="guide-jump-nav" aria-label="Event guide sections">
          <a href="#programme">The programme</a>
          <a href="#venue">Getting here</a>
          <a href="#guest-notes">Good to know</a>
        </nav>

        <div className="guide-body">
          <section id="programme" className="guide-programme" aria-labelledby="programme-title">
            <div className="guide-section-heading"><h2 id="programme-title">The evening unfolds.</h2><span>ALL TIMES WAT</span></div>
            {PROGRAMME_IS_PREVIEW && <p className="guide-preview"><strong>Programme preview</strong> — a taste of the evening. The running order below is illustrative; the final programme will be shared here.</p>}
            <ol className="guide-running-order">
              {PROGRAMME.map((item) => (
                <li key={item.time}>
                  <span className="guide-time">{item.time}</span>
                  <div><span className="guide-category">{item.category}</span><h3>{item.title}</h3><p>{item.description}</p></div>
                </li>
              ))}
            </ol>
            <p className="guide-endnote">The evening draws to a close at 8:00 PM.</p>
          </section>

          <aside className="guide-aside" aria-label="Plan your visit">
            <section id="venue" className="guide-venue" aria-labelledby="venue-title">
              <MapPin size={25} strokeWidth={1.3} aria-hidden="true" />
              <h2 id="venue-title">Meet us<br /><em>on the rooftop.</em></h2>
              <p>{EVENT.venue}<br />{EVENT_LOCATION}</p>
              <a className="guide-button" href={mapsUrl} target="_blank" rel="noopener noreferrer">Open directions <ArrowUpRight size={18} aria-hidden="true" /></a>
              <p className="guide-venue-note">Ask for the Living Mannequin exhibition when you arrive.</p>
            </section>
            <section className="guide-qr" aria-labelledby="qr-title">
              <div><h2 id="qr-title">Keep the evening close.</h2><p>Scan to open this guide on your phone, or save the QR code to share.</p></div>
              <img src="/event-guide-qr.png" width="164" height="164" alt="QR code linking to houseofze.com/event-guide" loading="lazy" />
              <a className="guide-text-link" href="/event-guide-qr.png" download="ze-event-guide-qr.png">Download QR code <Download size={16} aria-hidden="true" /></a>
            </section>
          </aside>
        </div>

        <section id="guest-notes" className="guide-notes" aria-labelledby="notes-title">
          <div><h2 id="notes-title">Before you join us.</h2><p>A few things to make the evening easier.</p></div>
          <div className="guide-faqs">
            {faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<Plus size={18} aria-hidden="true" /></summary><div className="guide-faq-answer">{faq.answer}</div></details>)}
          </div>
        </section>
      </main>

      <footer className="guide-footer"><Link to="/" className="guide-wordmark" aria-label="Zë home">ZË</Link><p>For the art. For the culture. For the moment.</p><a href="https://www.instagram.com/ze.thebrand" target="_blank" rel="noopener noreferrer">@ze.thebrand <ArrowUpRight size={16} aria-hidden="true" /></a></footer>
    </div>
  );
}
