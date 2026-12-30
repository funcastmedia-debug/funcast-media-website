import { useState, useEffect, useRef, Fragment, cloneElement, isValidElement } from "react";

/* =====================================================================
   FUNCAST.MEDIA: full website in one React file
   Only dependency: React 18+. Edit the details in SITE and the lists
   below (REELS, INDUSTRIES, PLANS, TESTIMONIALS, FAQ) to change content.
   ===================================================================== */

const isLocalDev =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const SITE = {
  name: "Funcast.Media",
  responseTime: "24 hours",
  instagram: "https://instagram.com/funcast.media",
  linkedin: "https://linkedin.com/company/funcastmedia",
  youtube: "https://youtube.com/@funcastmedia",
  email: "funcastmedia@gmail.com",
  formEndpoint: isLocalDev ? "https://www.funcast.media/api/contact" : "/api/contact",
};

function MailIcon({ size = 18, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "middle" }}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

/* Put your videos in /public/videos (names below). Vertical 9:16 works best. */
const REELS = [
  { src: "/videos/client-1.mp4", poster: "/videos/client-1.jpg", name: "Executive Voice" },
  { src: "/videos/client-2.mp4", poster: "/videos/client-2.jpg", name: "Founder Story" },
  { src: "/videos/client-3.mp4", poster: "/videos/client-3.jpg", name: "Industry Insight" },
  { src: "/videos/client-4.mp4", poster: "/videos/client-4.jpg", name: "Keynote Authority" },
];

const INDUSTRIES = [
  "Doctors", "Chartered Accountants", "Dentists", "Lawyers", "Real Estate",
  "Restaurants & Cafés", "Gyms & Fitness", "Salons & Spas", "Coaches & Trainers",
  "Schools & Institutes", "Jewellers", "Clinics & Hospitals",
];

const NAV = [
  ["Services", "#services"],
  ["Packages", "#packages"],
  ["Work", "#work"],
  ["Process", "#process"],
];

const SERVICES = [
  ["Brand strategy", "Your story, audience and positioning, defined before a single post goes live."],
  ["Content & social", "Written and designed content, planned, published and managed across your platforms."],
  ["Video production", "Short-form and long-form video that puts your face and voice at the centre."],
  ["Press & authority", "Features, interviews and speaking slots that build credibility beyond your own channels."],
];

const PLANS = [
  {
    tag: "01 / Good", name: "Essential Presence", pick: false,
    desc: "A consistent, professional online presence.",
    bars: [26, 42, 62],
    items: [
      "Social media audit and 2 platforms managed",
      "Monthly content calendar and captions",
      "Up to 10 short-form videos and 5 designs",
      "Basic Meta Ads and SEO",
      "Monthly report and review meeting",
    ],
  },
  {
    tag: "02 / Better", name: "Growth Accelerator", pick: true, badge: "Popular choice",
    desc: "Stronger visibility, engaging content and measurable progress.",
    bars: [22, 36, 50, 70, 92],
    items: [
      "Platform audit, competitor research, 4 platforms managed",
      "Monthly content and campaign strategy",
      "Up to 15 short-form videos and 8 designs",
      "Meta Ads setup and SEO recommendations",
      "Analytics insights and monthly strategy meeting",
    ],
  },
  {
    tag: "03 / Best · Premium", name: "Elite Growth Partner", pick: false,
    desc: "A full digital marketing team and long-term growth partner.",
    bars: [18, 30, 42, 54, 68, 82, 100],
    items: [
      "Full digital audit, all platforms managed",
      "Integrated content and campaign strategy",
      "Up to 22 short-form videos and 12 designs",
      "Advanced Meta Ads, SEO and lead funnels",
      "Dedicated contact, priority edits and growth roadmap",
    ],
  },
];

const TESTIMONIALS = [
  {
    quote: "Funcast turned my scattered ideas into high-impact video content. In 90 days, inbound consulting leads tripled.",
    who: "Dr. Ananya Sharma · Dermatologist & Clinic Founder",
  },
  {
    quote: "I never had time for content. Their team scripts, edits, and directs everything. My LinkedIn following grew by 45k in 4 months.",
    who: "Rajesh Mehta · Angel Investor & Tech Founder",
  },
  {
    quote: "Clients constantly mention my videos before signing retained contracts. It created immediate trust and authority.",
    who: "Vikramaditya Sen · Senior Legal Counsel",
  },
  {
    quote: "The aesthetic and storytelling are unmatched. They don't just make reels; they craft a recognizable high-end personal brand.",
    who: "Natasha Verma · Luxury Real Estate Advisor",
  },
];

const STEPS = [
  ["Discover", "We learn your story, goals and audience in a deep-dive session."],
  ["Define", "Positioning, voice and visual identity, agreed before we create."],
  ["Create", "Content, video and press assets produced on a steady schedule."],
  ["Grow", "We review what works, refine, and keep your brand growing."],
];

const FAQ = [
  ["How does pricing work?", "Every plan is tailored to your goals, so we share pricing after a short call. No pressure, just a chat."],
  ["Which package should I choose?", "Essential Presence is for a consistent, professional start, Growth Accelerator is for building visibility and measurable progress, and Elite Growth Partner is for an integrated, long-term growth partnership. Not sure? Pick “Not sure yet” in the form and we’ll guide you."],
  ["How long until I see results?", "We start with an audit and content plan in the first 1–2 weeks, and your first posts go live shortly after. Most clients see better engagement and a clearer brand presence within 4–6 weeks, with steadier audience growth and enquiries building over 3 months. Paid ads can show early signals sooner. Results depend on your platforms and consistency, so we review progress with you every month."],
  ["What do you need from me?", "A conversation about your story and goals, access to your profiles, and a little time each week for feedback. We handle the rest."],
];

const STATEMENT = "People don’t follow companies, they follow people. We shape how you show up, so your story does the selling before you say a word.";

/* ------------------------------ helpers ------------------------------ */

const isBrowser = typeof window !== "undefined";
const reduced = () => isBrowser && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => isBrowser && window.matchMedia("(hover:hover) and (pointer:fine)").matches;

/* Split text into words that rise in one by one (headings). */
function words(node, c) {
  if (typeof node === "string") {
    return node.split(/(\s+)/).filter(Boolean).map((t, k) =>
      /^\s+$/.test(t) ? " " : (
        <span className="hw" key={k}><span style={{ "--i": c.n++ }}>{t}</span></span>
      )
    );
  }
  if (Array.isArray(node)) return node.map((n, k) => <Fragment key={k}>{words(n, c)}</Fragment>);
  if (isValidElement(node) && node.type !== "svg") return cloneElement(node, undefined, words(node.props.children, c));
  return node;
}

/* Split text into letters (hero headline + footer name). Words stay together. */
function chars(node, c) {
  if (typeof node === "string") {
    return node.split(/(\s+)/).filter(Boolean).map((w, k) =>
      /^\s+$/.test(w) ? " " : (
        <span className="cw" key={k}>
          {[...w].map((ch, j) => (
            <span className="ch" key={j}><span style={{ "--c": c.n++ }}>{ch}</span></span>
          ))}
        </span>
      )
    );
  }
  if (Array.isArray(node)) return node.map((n, k) => <Fragment key={k}>{chars(n, c)}</Fragment>);
  if (isValidElement(node) && node.type !== "svg") return cloneElement(node, undefined, chars(node.props.children, c));
  return node;
}

function H2({ children }) {
  const c = { n: 0 };
  return <h2 className="h2">{words(children, c)}</h2>;
}

/* Scroll-reveal wrapper: adds the "in" class once the element is visible. */
function Rv({ as: Tag = "div", className = "", delay, style, children, ...rest }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setOn(true); io.disconnect(); }
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const st = delay != null ? { "--d": delay, ...style } : style;
  return (
    <Tag ref={ref} className={`${className} rv${on ? " in" : ""}`.trim()} style={st} {...rest}>
      {children}
    </Tag>
  );
}

/* Button with the text-roll hover. Pass `magnetic` for the cursor-follow effect. */
function Btn({ className = "", magnetic, children, ...rest }) {
  const mag = magnetic && finePointer() && !reduced();
  const onMove = (e) => {
    const b = e.currentTarget, r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
  };
  const onLeave = (e) => { e.currentTarget.style.transform = ""; };
  const Tag = rest.href ? "a" : "button";
  return (
    <Tag
      className={`btn ${className}${mag ? " mag" : ""}`.trim()}
      {...(mag ? { onMouseMove: onMove, onMouseLeave: onLeave } : {})}
      {...rest}
    >
      <span className="bt">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </Tag>
  );
}

/* ------------------------------ preloader ------------------------------ */

function Preloader() {
  const [state, setState] = useState(() => {
    if (!isBrowser) return "gone";
    let seen = null;
    try { seen = sessionStorage.getItem("fc"); } catch (e) {}
    return seen || reduced() ? "gone" : "on";
  });

  useEffect(() => {
    if (state === "gone") { document.body.classList.add("ready"); return; }
    const t0 = performance.now();
    let t1, t2;
    const readyUp = () => {
      document.body.classList.add("ready");
      setState("done");
      try { sessionStorage.setItem("fc", "1"); } catch (e) {}
      t2 = setTimeout(() => setState("gone"), 1000);
    };
    const go = () => { t1 = setTimeout(readyUp, Math.max(0, 1100 - (performance.now() - t0))); };
    if (document.readyState === "complete" || document.readyState === "interactive") go();
    else window.addEventListener("load", go);
    const fallback = setTimeout(readyUp, 2500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(fallback);
      window.removeEventListener("load", go);
    };
  }, []);

  if (state === "gone") return null;
  return (
    <div className={`pre${state === "done" ? " done" : ""}`} aria-hidden="true">
      <span className="logo">Funcast<i>.Media</i></span>
    </div>
  );
}

/* ------------------------------ header ------------------------------ */

function Header({ menuOpen, setMenuOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [hide, setHide] = useState(false);
  const [active, setActive] = useState(null);
  const pillRef = useRef(null);
  const navRef = useRef(null);
  const activeEl = useRef(null);
  const menuRef = useRef(menuOpen);
  menuRef.current = menuOpen;

  const movePill = (a) => {
    const p = pillRef.current;
    if (!p) return;
    if (!a) { p.style.opacity = 0; return; }
    const hidden = p.style.opacity !== "1";
    if (hidden) p.style.transition = "none";
    p.style.width = a.offsetWidth + "px";
    p.style.height = a.offsetHeight + "px";
    p.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
    if (hidden) { void p.offsetWidth; p.style.transition = ""; }
    p.style.opacity = 1;
  };

  useEffect(() => {
    let lastY = 0;
    const links = () => [...document.querySelectorAll(".links a:not(.btn)")];
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 30);
      setHide(y > lastY && y > 500 && !menuRef.current);
      lastY = y;
      let found = null;
      links().forEach((a) => {
        const href = a.getAttribute("href");
        if (!href || !href.startsWith("#") || href === "#") return;
        try {
          const s = document.querySelector(href);
          if (!s) return;
          const r = s.getBoundingClientRect();
          if (r.top <= window.innerHeight * 0.4 && r.bottom > window.innerHeight * 0.4) found = a;
        } catch (e) {}
      });
      if (found !== activeEl.current) {
        activeEl.current = found;
        setActive(found ? found.getAttribute("href") : null);
        movePill(found);
      }
    };
    const onResize = () => movePill(activeEl.current);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", onResize);
    update();
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", onResize); };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, setMenuOpen]);

  const close = () => setMenuOpen(false);

  return (
    <header id="top" className={`${scrolled ? "scrolled" : ""} ${hide ? "hide" : ""}`.trim()}>
      <div
        className="wrap nav"
        ref={navRef}
        onTransitionEnd={(e) => { if (e.target === navRef.current && activeEl.current) movePill(activeEl.current); }}
      >
        <a className="logo" href="#home" aria-label="Funcast.Media home" onClick={close}>Funcast<i>.Media</i></a>
        <nav
          className="links"
          aria-label="Main"
          onMouseLeave={() => movePill(activeEl.current)}
          onBlur={() => movePill(activeEl.current)}
        >
          <span className="pillbg" ref={pillRef} aria-hidden="true" />
          {NAV.map(([label, href], i) => (
            <a
              key={href}
              href={href}
              className={active === href ? "active" : ""}
              style={{ "--i": i }}
              onMouseEnter={(e) => movePill(e.currentTarget)}
              onFocus={(e) => movePill(e.currentTarget)}
              onClick={close}
            >
              {label}
            </a>
          ))}
          <Btn href="#contact" magnetic style={{ "--i": NAV.length }} onClick={close}>Start a project</Btn>
        </nav>
        <button
          className="burger"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span><span></span>
        </button>
      </div>
    </header>
  );
}

/* ------------------------------ hero ------------------------------ */

function Hero() {
  const wrapRef = useRef(null);
  const g1 = useRef(null);
  const g2 = useRef(null);

  useEffect(() => {
    if (reduced()) return;
    const onScroll = () => {
      const y = window.scrollY;
      if (g1.current) g1.current.style.translate = `0 ${y * 0.12}px`;
      if (g2.current) g2.current.style.translate = `0 ${y * -0.08}px`;
      if (wrapRef.current && y <= window.innerHeight) {
        wrapRef.current.style.translate = `0 ${y * 0.16}px`;
        wrapRef.current.style.opacity = Math.max(0, 1 - (y / window.innerHeight) * 1.15);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const c = { n: 0 };
  return (
    <section className="hero">
      <div className="glow g1" ref={g1} aria-hidden="true"></div>
      <div className="glow g2" ref={g2} aria-hidden="true"></div>
      <div className="wrap hero-grid" ref={wrapRef}>
        <div className="hero-copy">
          <div className="eyebrow in-up">Personal branding agency</div>
          <h1 className="h1 split">
            <span className="ln"><span>{chars("Be the name", c)}</span></span>
            <span className="ln">
              <span>
                {chars(
                  <>they <i className="ul">remember.
                    <svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true">
                      <path pathLength="1" d="M3 13 C 70 4, 130 17, 205 9 S 330 6, 397 11" />
                    </svg>
                  </i></>,
                  c
                )}
              </span>
            </span>
          </h1>
          <p className="lead in-up">
            We build personal brands for founders, creators and professionals. Your story, your face, your voice, made impossible to scroll past.
          </p>
          <div className="cta in-up">
            <Btn className="solid" href="#contact" magnetic>Build your brand</Btn>
            <Btn href="#work">See our work</Btn>
          </div>
        </div>

        <div className="hero-vis" aria-hidden="true">
          <div className="vcard">
            <div className="v-eyebrow"><i></i>Brand growth</div>
            <div className="v-title">Do the undo and see the <i>unseen.</i></div>
            <div className="v-sub">Strategy, content and presence, built around you.</div>
            <svg className="v-chart" viewBox="0 0 400 140" preserveAspectRatio="none">
              <defs>
                <linearGradient id="vfill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#f2f1ed" stopOpacity=".16" />
                  <stop offset="1" stopColor="#f2f1ed" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="10" y1="40" x2="390" y2="40" className="grid" />
              <line x1="10" y1="80" x2="390" y2="80" className="grid" />
              <line x1="10" y1="120" x2="390" y2="120" className="axis" />
              <path className="area" d="M10 120 C 120 118, 200 110, 260 92 S 350 38, 388 16 L388 120 L10 120 Z" fill="url(#vfill)" />
              <path className="line" pathLength="1" d="M10 120 C 120 118, 200 110, 260 92 S 350 38, 388 16" />
            </svg>
            <span className="v-dot"></span>
          </div>
          <div className="flow">
            <span>Research</span><span>Script</span><span>Shoot</span><span>Edit</span><span className="on">Publish</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ marquee ------------------------------ */

function Marquee({ className, label, children }) {
  return (
    <div className={`marq ${className}`} aria-label={label}>
      <div className="row">
        {[0, 1].map((k) => (
          <Fragment key={k}>{children(k === 1)}</Fragment>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ statement ------------------------------ */

function Statement() {
  const ref = useRef(null);
  const list = STATEMENT.split(/\s+/);
  const [n, setN] = useState(0);

  useEffect(() => {
    const run = () => {
      if (reduced()) { setN(list.length); return; }
      const r = ref.current.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.3)));
      setN(Math.round(p * list.length));
    };
    window.addEventListener("scroll", run, { passive: true });
    window.addEventListener("resize", run);
    run();
    return () => { window.removeEventListener("scroll", run); window.removeEventListener("resize", run); };
    // eslint-disable-next-line
  }, []);

  return (
    <section id="about">
      <div className="wrap">
        <p className="statement" ref={ref}>
          {list.map((w, i) => (
            <Fragment key={i}>
              <span className={`w${i < n ? " on" : ""}`}>{w}</span>{" "}
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}

/* ------------------------------ services ------------------------------ */

function Services() {
  return (
    <section id="services" style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap">
        <Rv className="head">
          <H2>{["What we ", <i key="i">do.</i>]}</H2>
          <p>Four disciplines, one brand. Use them together or start with the one you need most.</p>
        </Rv>
        <div>
          {SERVICES.map(([title, text], i) => (
            <Rv className="svc" key={title} delay={`${i * 0.08}s`}>
              <span className="n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </Rv>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ packages ------------------------------ */

function Packages({ onPlan }) {
  const tilt = {
    onMouseMove(e) {
      if (!finePointer() || reduced()) return;
      const c = e.currentTarget, r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--mx", x * 100 + "%");
      c.style.setProperty("--my", y * 100 + "%");
      c.style.transition = "transform .1s linear, border-color .3s";
      c.style.transform = `rotateY(${(x - 0.5) * 6}deg) rotateX(${(0.5 - y) * 6}deg) translateY(-4px)`;
    },
    onMouseLeave(e) {
      e.currentTarget.style.transition = "";
      e.currentTarget.style.transform = "";
    },
  };

  return (
    <section id="packages">
      <div className="wrap">
        <Rv className="head">
          <H2>{["Choose your ", <i key="i">level.</i>]}</H2>
          <p>Every plan is tailored, so pricing is shared after a short call.</p>
        </Rv>
        <div className="cards">
          {PLANS.map((p, i) => (
            <Rv as="article" className={`card${p.pick ? " pick" : ""}`} key={p.name} delay={i ? `${i * 0.1}s` : undefined} {...tilt}>
              <div className="top">
                <div className="tag">{p.tag}</div>
                {p.badge && <span className="badge">{p.badge}</span>}
              </div>
              <div className="bars" aria-hidden="true">
                {p.bars.map((h, k) => <i key={k} style={{ "--h": h + "%", "--k": k }}></i>)}
              </div>
              <div>
                <h3>{p.name}</h3>
                <p className="desc">{p.desc}</p>
              </div>
              <ul>
                {p.items.map((t, k) => <li key={t} style={{ "--k": k }}>{t}</li>)}
              </ul>
              <div className="quote">Custom quote <span>after a short call</span></div>
              <Btn href="#contact" onClick={() => onPlan(p.name)}>Request pricing</Btn>
            </Rv>
          ))}
        </div>
        <Rv as="p" className="pnote">
          Not sure which fits? <a href="#contact">Tell us your goals</a> and we’ll recommend one.
        </Rv>
      </div>
    </section>
  );
}

/* ------------------------------ work: reels ------------------------------ */

function Reel({ reel, index, soundOn, setSound }) {
  const box = useRef(null);
  const vid = useRef(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [meta, setMeta] = useState(false);
  const canHover = isBrowser && window.matchMedia("(hover:hover)").matches;

  const play = () => {
    const v = vid.current;
    if (v) {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    }
  };
  const pause = () => {
    if (vid.current) vid.current.pause();
  };

  const togglePlay = () => {
    if (!vid.current) return;
    if (vid.current.paused) {
      play();
    } else {
      pause();
    }
  };

  useEffect(() => {
    if (vid.current) vid.current.muted = !soundOn;
  }, [soundOn]);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(t);
  }, []);

  /* touch devices: play while on screen, tap to pause/play */
  useEffect(() => {
    if (canHover || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()), { threshold: 0.6 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, [canHover]);

  return (
    <Rv as="figure" className="work-item reel-item" style={{ margin: 0 }} delay={index ? `${index * 0.1}s` : undefined}>
      <div
        ref={box}
        className={`reel${ready ? " ready" : ""}${playing ? " playing" : ""}`}
        onMouseEnter={canHover ? play : undefined}
        onMouseLeave={canHover ? () => { pause(); if (soundOn) setSound(null); } : undefined}
        onClick={togglePlay}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); togglePlay(); } }}
        aria-label={`Play or pause ${reel.name} reel`}
        style={{ cursor: "pointer" }}
      >
        <div className="reel-load"><span></span></div>
        <video
          ref={vid}
          src={reel.src}
          poster={reel.poster}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={() => { setReady(true); setMeta(true); }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <button
          className={`snd${soundOn ? " unmuted" : ""}`}
          type="button"
          aria-label={soundOn ? "Mute audio" : "Unmute audio"}
          hidden={!meta}
          onClick={(e) => {
            e.stopPropagation();
            if (!soundOn) {
              play();
              setSound(index);
            } else {
              setSound(null);
            }
          }}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5 6 9H3v6h3l5 4z" />
            <path className="on" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
            <path className="off" d="m16 9 5 6m0-6-5 6" />
          </svg>
        </button>
      </div>
      <figcaption>
        <span className="reel-n">{String(index + 1).padStart(2, "0")}</span>
        <span className="reel-t">{reel.name}</span>
      </figcaption>
    </Rv>
  );
}

function Work() {
  const [sound, setSound] = useState(null);
  return (
    <section id="work" style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap">
        <Rv className="head">
          <H2>{["Selected ", <i key="i">work.</i>]}</H2>
          <p>Real reels we created for real clients. Press play and see the style.</p>
        </Rv>
        <div className="reels">
          {REELS.map((r, i) => (
            <Reel key={r.src} reel={r} index={i} soundOn={sound === i} setSound={setSound} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ big sliding text ------------------------------ */

function BigText() {
  const row = useRef(null);
  useEffect(() => {
    const move = () => {
      if (reduced() || !row.current) return;
      const r = row.current.parentElement.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
      row.current.style.translate = `${-p * row.current.offsetWidth * 0.45}px 0`;
    };
    window.addEventListener("scroll", move, { passive: true });
    window.addEventListener("resize", move);
    move();
    return () => { window.removeEventListener("scroll", move); window.removeEventListener("resize", move); };
  }, []);
  const parts = ["Story", "Voice", "Presence", "Trust", "Story", "Voice"];
  return (
    <div className="bigtxt" aria-hidden="true">
      <div className="bigrow" ref={row}>
        {parts.map((w, i) => (
          <Fragment key={i}>
            <span>{w}</span>
            {i < parts.length - 1 && <i>—</i>}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ testimonials ------------------------------ */

function Testimonials() {
  return (
    <section id="testimonials" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <Rv className="head"><H2>{["Kind ", <i key="i">words.</i>]}</H2></Rv>
      </div>
      <Marquee className="tmarq" label="Client testimonials">
        {(dup) =>
          TESTIMONIALS.map((t, i) => (
            <div className="tcard" key={i} aria-hidden={dup || undefined}>
              <p>“{t.quote}”</p>
              <small>{t.who}</small>
            </div>
          ))
        }
      </Marquee>
    </section>
  );
}

/* ------------------------------ process ------------------------------ */

function Process() {
  return (
    <section id="process" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <Rv className="head"><H2>{["How it ", <i key="i">works.</i>]}</H2></Rv>
        <div className="steps">
          {STEPS.map(([title, text], i) => (
            <Rv className="step" key={title} delay={i ? `${i * 0.1}s` : undefined}>
              <span>{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </Rv>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ faq ------------------------------ */

function Faq() {
  const [open, setOpen] = useState(-1);
  return (
    <section id="faq" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <Rv className="head"><H2>{["Good ", <i key="i">questions.</i>]}</H2></Rv>
        <div className="faq">
          {FAQ.map(([q, a], i) => (
            <div className={`q${open === i ? " open" : ""}`} key={q}>
              <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                {q}<span className="ic"></span>
              </button>
              <div className="a"><div><p>{a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ contact ------------------------------ */

function Contact({ plan, setPlan }) {
  const [form, setForm] = useState({ name: "", email: "", msg: "", honey: "" });
  const [bad, setBad] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState("");
  const nameRef = useRef(null);
  const emailRef = useRef(null);

  const set = (k) => (e) => {
    setForm((prev) => ({ ...prev, [k]: e.target.value }));
    if (bad[k]) setBad((prev) => ({ ...prev, [k]: false }));
    if (status === "error") { setStatus("idle"); setErrorMsg(""); }
  };

  const gmailFallback = () => {
    const subject = `New Inquiry from ${form.name.trim() || "Website Visitor"} - ${plan || "General Inquiry"}`;
    const body = [
      "New Inquiry via Funcast.Media",
      "",
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Interested in: ${plan || "Not sure yet"}`,
      form.msg.trim() ? `Message: ${form.msg.trim()}` : null,
    ].filter((line) => line !== null).join("\n");
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;

    // Honeypot check for spam bots
    if (form.honey) {
      setStatus("sent");
      return;
    }

    const name = form.name.trim();
    const email = form.email.trim();
    const errs = {
      name: !name,
      email: !/^\S+@\S+\.\S+$/.test(email),
    };
    setBad(errs);
    if (errs.name) return nameRef.current?.focus();
    if (errs.email) return emailRef.current?.focus();

    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch(SITE.formEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          package: plan || "Not sure yet",
          message: form.msg.trim(),
          _honey: "",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) {
        throw new Error(data.error || "Could not send message right now.");
      }

      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err?.message ||
          "Could not send your message right now. Please try again or email us directly."
      );
    }
  };

  const resetForm = () => {
    setStatus("idle");
    setErrorMsg("");
    setBad({});
    setForm({ name: "", email: "", msg: "", honey: "" });
  };

  return (
    <section className="contact" id="contact">
      <div className="wrap grid">
        <Rv>
          <H2>{["Ready to ", <i key="i">be seen?</i>]}</H2>
          <p className="lead">
            Tell us a bit about you and where you want your name to go. We’ll write back within {SITE.responseTime}.
          </p>
        </Rv>
        <Rv as="form" className={status === "sent" ? "sent" : ""} noValidate onSubmit={submit}>
          {/* Hidden spam-bot honeypot */}
          <input
            type="text"
            name="_honey"
            value={form.honey}
            onChange={set("honey")}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ display: "none" }}
          />
          <div className="field">
            <label htmlFor="name">Your name</label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              required
              ref={nameRef}
              value={form.name}
              onChange={set("name")}
              aria-invalid={bad.name || undefined}
              style={bad.name ? { borderColor: "#b3261e" } : undefined}
            />
            {bad.name && <span className="field-err">Please enter your name.</span>}
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="email"
              required
              ref={emailRef}
              value={form.email}
              onChange={set("email")}
              aria-invalid={bad.email || undefined}
              style={bad.email ? { borderColor: "#b3261e" } : undefined}
            />
            {bad.email && <span className="field-err">Please enter a valid email address.</span>}
          </div>
          <div className="field">
            <label htmlFor="plan">I’m interested in</label>
            <select id="plan" name="plan" value={plan} onChange={(e) => setPlan(e.target.value)}>
              <option>Not sure yet</option>
              {PLANS.map((p) => <option key={p.name}>{p.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="msg">Tell us about you</label>
            <textarea id="msg" name="msg" value={form.msg} onChange={set("msg")}></textarea>
          </div>
          {status === "error" && (
            <div className="form-error" role="alert">
              <p>{errorMsg}</p>
              <a href={gmailFallback()} target="_blank" rel="noopener noreferrer">Open in Gmail &rarr;</a>
            </div>
          )}
          <Btn type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send message"}
          </Btn>
          <div className="thanks" role="status" aria-live="polite">
            <p style={{ margin: "0 0 12px", fontSize: "28px", lineHeight: 1.2, fontFamily: "var(--serif)" }}>
              Message sent.
            </p>
            <p style={{ margin: "0 0 22px", fontSize: "15px", color: "#55554f", lineHeight: 1.5, fontFamily: "var(--sans)" }}>
              Thanks, <b>{form.name.trim()}</b>! Your inquiry has been delivered to <b>{SITE.email}</b>. We’ll write back within {SITE.responseTime}.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", marginTop: 8 }}>
              <button
                type="button"
                onClick={resetForm}
                className="thanks-btn-primary"
              >
                <span>Send another message</span>
              </button>
              <a
                href={gmailFallback()}
                target="_blank"
                rel="noopener noreferrer"
                className="thanks-btn-secondary"
              >
                <MailIcon size={16} color="currentColor" />
                <span>Open in Gmail</span>
              </a>
            </div>
          </div>
        </Rv>
      </div>
    </section>
  );
}

/* ------------------------------ footer ------------------------------ */

function Footer() {
  const c = { n: 0 };
  return (
    <footer>
      <div className="wrap">
        <div className="ft-top">
          <div>
            <a className="logo" href="#home" style={{ fontSize: 30 }}>Funcast<i>.Media</i></a>
            <p className="ft-tag">Personal branding, done properly.</p>
          </div>
          <nav className="cols" aria-label="Footer">
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE.email)}&su=${encodeURIComponent("Inquiry via Funcast.Media")}`}
              target="_blank"
              rel="noopener noreferrer"
            >{SITE.email}</a>
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={SITE.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
          </nav>
        </div>
        <Rv className="giant split" aria-hidden="true">{chars("Funcast.Media", c)}</Rv>
        <div className="copy">
          <span>© {new Date().getFullYear()} Funcast.Media. All rights reserved.</span>
          <a href="#home">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------ app ------------------------------ */

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [plan, setPlan] = useState("Not sure yet");
  const progress = useRef(null);

  useEffect(() => {
    document.title = "Funcast Media (Funcast.Media) — Personal Branding Agency";
    document.documentElement.lang = "en";

    /* scroll progress bar */
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${h > 0 ? window.scrollY / h : 0})`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    /* marquees speed up a little while you scroll */
    let raf, timer;
    if (!reduced() && document.getAnimations) {
      const anims = [];
      let lastY = window.scrollY, rate = 1, lastRate = 1;
      timer = setTimeout(() => {
        document.querySelectorAll(".marq .row").forEach((r) => { const a = r.getAnimations()[0]; if (a) anims.push(a); });
      }, 400);
      const tick = () => {
        const v = Math.abs(window.scrollY - lastY); lastY = window.scrollY;
        rate += (1 + Math.min(v * 0.12, 5) - rate) * 0.08;
        if (Math.abs(rate - lastRate) > 0.005) { anims.forEach((a) => (a.playbackRate = rate)); lastRate = rate; }
        raf = requestAnimationFrame(tick);
      };
      tick();
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <div className="progress" ref={progress}></div>
      <Preloader />
      <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <main id="home">
        <Hero />

        <Marquee className="logos" label="Industries we serve">
          {(dup) =>
            INDUSTRIES.map((t) => <span key={t} aria-hidden={dup || undefined}>{t}</span>)
          }
        </Marquee>

        <Statement />
        <Services />
        <Packages onPlan={setPlan} />
        <Work />
        <BigText />
        <Testimonials />
        <Process />
        <Faq />
        <Contact plan={plan} setPlan={setPlan} />
      </main>

      <Footer />

      <a
        className="wa"
        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE.email)}&su=${encodeURIComponent("Inquiry via Funcast.Media")}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Email Funcast.Media on Gmail"
      >
        <MailIcon size={17} color="currentColor" />
        <span>Email us</span>
      </a>
    </>
  );
}

/* ------------------------------ styles ------------------------------ */

const CSS = `@import url("https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;1,9..144,300;1,9..144,400&family=Manrope:wght@400;500;600&display=swap");
:root{
  --bg:#0b0b0b; --fg:#f2f1ed; --mute:#9a9a96; --line:#262625;
  --serif:'Fraunces','Cormorant Garamond',Georgia,serif;
  --sans:'Manrope',system-ui,sans-serif;
  --pad:clamp(20px,5vw,56px);
  --ease:cubic-bezier(.2,.7,.1,1);
}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:80px}
body{margin:0;background:var(--bg);color:var(--fg);font-family:var(--sans);line-height:1.6;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-decoration:none}
h1,h2,h3,p,ul{margin:0}
ul{padding:0;list-style:none}
.wrap{max-width:none;margin:0;padding-inline:var(--pad)}
.eyebrow{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--mute)}
.h1,.h2{font-family:var(--serif);font-weight:400;letter-spacing:-.03em;line-height:1}
.h1{font-size:clamp(56px,10vw,160px);line-height:.95}
.h2{font-size:clamp(38px,5.5vw,76px)}
i{font-style:italic}
section{padding:clamp(80px,11vw,150px) 0}
.lead{color:var(--mute);font-size:clamp(17px,1.5vw,20px);max-width:480px}

/* buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;border-radius:999px;padding:14px 28px;font:500 15px var(--sans);border:1px solid var(--fg);color:var(--fg);background:transparent;cursor:pointer;transition:background .3s var(--ease),color .3s var(--ease),transform .3s var(--ease)}
.btn:hover{background:var(--fg);color:var(--bg)}
.btn.solid{background:var(--fg);color:var(--bg)}
.btn.solid:hover{background:transparent;color:var(--fg)}
.btn:active{transform:scale(.97)}

/* header */
header{position:fixed;inset:0 0 auto 0;z-index:50;transition:background .3s,backdrop-filter .3s,border-color .3s;border-bottom:1px solid transparent}
header.scrolled{background:rgba(11,11,11,.8);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-color:var(--line)}
.nav{display:flex;align-items:center;justify-content:space-between;padding-block:18px}
.logo{font-family:var(--serif);font-size:26px;line-height:1}
.logo i{color:var(--mute)}
.links{display:flex;align-items:center;gap:32px;font-size:15px}
.links a:not(.btn){color:var(--mute);transition:color .25s}
.links a:not(.btn):hover{color:var(--fg)}
.links .btn{padding:10px 22px}
@media (max-width:760px){.links a:not(.btn){display:none}}

/* hero */
.hero{min-height:100svh;display:flex;align-items:center;padding:140px 0 90px}
.hero h1{margin:26px 0 30px}
.hero .cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:38px}
.in-up{opacity:0;transform:translateY(20px);animation:up 1s var(--ease) forwards}
.in-up:nth-child(2){animation-delay:.12s}.in-up:nth-child(3){animation-delay:.24s}.in-up:nth-child(4){animation-delay:.36s}
@keyframes up{to{opacity:1;transform:none}}

/* reveal */
.rv{opacity:0;transform:translateY(24px);transition:opacity .9s var(--ease),transform .9s var(--ease);transition-delay:var(--d,0s)}
.rv.in{opacity:1;transform:none}

/* head */
.head{margin-bottom:clamp(36px,5vw,64px);max-width:620px}
.head p{color:var(--mute);margin-top:18px;font-size:17px}

/* services */
.svc{display:grid;grid-template-columns:60px 1fr 1.3fr;gap:20px;align-items:baseline;padding:30px 0;border-top:1px solid var(--line);transition:padding .4s var(--ease)}
.svc:last-child{border-bottom:1px solid var(--line)}
.svc .n{font-size:13px;color:var(--mute);letter-spacing:.12em}
.svc h3{font-family:var(--serif);font-weight:400;font-size:clamp(28px,3.4vw,44px);line-height:1.1;letter-spacing:-.02em;transition:transform .4s var(--ease)}
.svc p{color:var(--mute);font-size:16px}
.svc:hover h3{transform:translateX(10px)}
@media (max-width:760px){.svc{grid-template-columns:36px 1fr;gap:8px 12px}.svc p{grid-column:2}}

/* packages */
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.card{border:1px solid var(--line);border-radius:12px;padding:34px 30px;display:flex;flex-direction:column;gap:24px;transition:border-color .3s,transform .4s var(--ease)}
.card:hover{border-color:#555;transform:translateY(-4px)}
.card .tag{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--mute)}
.card h3{font-family:var(--serif);font-weight:400;font-size:52px;line-height:1;letter-spacing:-.02em;margin-top:10px}
.card .desc{color:var(--mute);font-size:15px;margin-top:10px}
.card ul{display:flex;flex-direction:column;gap:12px;flex:1;font-size:15px}
.card li{padding-left:18px;position:relative}
.card li::before{content:"";position:absolute;left:0;top:.8em;width:8px;height:1px;background:var(--mute)}
.card.pick{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.card.pick .tag,.card.pick .desc,.card.pick li::before{color:#555;background:#555}
.card.pick .tag,.card.pick .desc{background:none}
.card.pick .btn{border-color:var(--bg);color:var(--bg)}
.card.pick .btn:hover{background:var(--bg);color:var(--fg)}
@media (max-width:900px){.cards{grid-template-columns:1fr;max-width:520px}}

/* work */
.board{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.ph{aspect-ratio:4/5;background:#171716;border-radius:12px;display:flex;align-items:center;justify-content:center;color:var(--mute);font-family:var(--serif);font-style:italic;font-size:20px;transition:background .4s,transform .5s var(--ease)}
.work-item:hover .ph{background:#1f1f1e;transform:scale(.985)}
.work-item p{margin-top:12px;color:var(--mute);font-size:15px}
@media (max-width:760px){.board{grid-template-columns:1fr;max-width:400px}}

/* process */
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:32px}
.step{border-top:1px solid var(--line);padding-top:22px}
.step span{font-family:var(--serif);font-style:italic;font-size:44px;color:#555;line-height:1}
.step h3{font-size:19px;font-weight:600;margin:14px 0 8px}
.step p{color:var(--mute);font-size:15px}
@media (max-width:900px){.steps{grid-template-columns:1fr 1fr}}
@media (max-width:520px){.steps{grid-template-columns:1fr}}

/* contact */
.contact{background:var(--fg);color:var(--bg)}
.contact .grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(40px,7vw,100px);align-items:start}
.contact .lead{color:#55554f;margin-top:24px}
form{display:flex;flex-direction:column;gap:20px}
.field{display:flex;flex-direction:column;gap:6px}
.field label{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#55554f}
.field input,.field select,.field textarea{font:400 17px var(--sans);color:var(--bg);background:transparent;border:0;border-bottom:1px solid #999;padding:10px 0;border-radius:0;outline:none;width:100%;transition:border-color .3s}
.field input:focus,.field select:focus,.field textarea:focus{border-color:var(--bg)}
.field textarea{resize:vertical;min-height:90px}
.contact .btn{border-color:var(--bg);color:var(--fg);background:var(--bg);align-self:flex-start;padding:15px 32px}
.contact .btn:hover{background:transparent;color:var(--bg)}
.contact .btn:disabled{opacity:.65;cursor:wait}
.field-err{font-size:13px;color:#b3261e;margin-top:4px;font-family:var(--sans)}
.form-error{padding:14px 16px;border:1px solid #b3261e;border-radius:10px;background:rgba(179,38,30,.06);font-family:var(--sans);font-size:14px;color:#7a1914;line-height:1.45}
.form-error p{margin:0 0 6px}
.form-error a{color:#0b0b0b;font-weight:600;text-decoration:underline}
.thanks{display:none;font-family:var(--serif);font-size:32px;line-height:1.2}
form.sent .field,form.sent .btn,form.sent .form-error{display:none}
form.sent .thanks{display:block}
.thanks-btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:10px;background:#0b0b0b!important;color:#ffffff!important;border:1.5px solid #0b0b0b!important;border-radius:999px;padding:14px 28px;font:600 15px var(--sans);text-decoration:none!important;cursor:pointer;transition:transform .25s var(--ease),background .25s var(--ease);box-shadow:0 4px 14px rgba(0,0,0,.25)}
.thanks-btn-primary:hover{background:#2a2a28!important;color:#ffffff!important;transform:translateY(-2px);box-shadow:0 8px 20px rgba(0,0,0,.35)}
.thanks-btn-secondary{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:transparent!important;color:#0b0b0b!important;border:1.5px solid #0b0b0b!important;border-radius:999px;padding:14px 26px;font:600 15px var(--sans);text-decoration:none!important;cursor:pointer;transition:transform .25s var(--ease),background .25s var(--ease),color .25s var(--ease)}
.thanks-btn-secondary:hover{background:#0b0b0b!important;color:#ffffff!important;transform:translateY(-2px)}
@media (max-width:760px){.contact .grid{grid-template-columns:1fr}}

/* footer */
footer{padding:48px 0 36px;border-top:1px solid var(--line)}
.foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:20px;font-size:14px;color:var(--mute)}
.foot nav{display:flex;flex-wrap:wrap;gap:8px 24px}
.foot a{transition:color .25s}
.foot a:hover{color:var(--fg)}

/* marquee (logos + testimonials) */
.marq{overflow:hidden}
.marq .row{display:flex;width:max-content;animation:slide 40s linear infinite}
.marq:hover .row{animation-play-state:paused}
@keyframes slide{to{transform:translateX(-50%)}}
.logos{border-block:1px solid var(--line);padding:26px 0}
.logos .row span::after{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:#444;margin-left:72px;vertical-align:middle}
.logos .row span{padding-right:72px;font-family:var(--serif);font-size:26px;color:var(--mute);white-space:nowrap}

/* scroll-reveal statement */
.statement{font-family:var(--serif);font-size:clamp(30px,4.6vw,62px);line-height:1.12;letter-spacing:-.02em;max-width:980px}
.statement .w{opacity:.18;transition:opacity .45s var(--ease)}
.statement .w.on{opacity:1}

/* stats */
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:clamp(48px,7vw,88px);padding-top:36px;border-top:1px solid var(--line)}
.stat b{display:block;font-family:var(--serif);font-weight:400;font-size:clamp(48px,6vw,84px);line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.stat span{display:block;margin-top:10px;color:var(--mute);font-size:15px}
@media (max-width:640px){.stats{grid-template-columns:1fr}}

/* testimonials */
.tmarq .row{animation-duration:60s;gap:20px;padding-right:20px}
.tcard{width:340px;flex:none;border:1px solid var(--line);border-radius:12px;padding:28px;display:flex;flex-direction:column;gap:22px;transition:border-color .3s}
.tcard:hover{border-color:#555}
.tcard p{font-family:var(--serif);font-size:22px;line-height:1.3;letter-spacing:-.01em}
.tcard small{color:var(--mute);font-size:14px}

/* faq */
.faq{max-width:780px}
.q{border-top:1px solid var(--line)}
.q:last-child{border-bottom:1px solid var(--line)}
.q button{all:unset;box-sizing:border-box;width:100%;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:24px 0;cursor:pointer;font-family:var(--serif);font-size:clamp(22px,2.6vw,30px);line-height:1.2;transition:color .25s}
.q button:hover{color:var(--mute)}
.q button:focus-visible{outline:1px solid var(--fg);outline-offset:4px}
.q .ic{flex:none;width:18px;height:18px;position:relative}
.q .ic::before,.q .ic::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:currentColor;transition:transform .4s var(--ease)}
.q .ic::after{transform:rotate(90deg)}
.q.open .ic::after{transform:rotate(0)}
.q .a{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s var(--ease)}
.q.open .a{grid-template-rows:1fr}
.q .a div{overflow:hidden}
.q .a p{color:var(--mute);padding-bottom:26px;max-width:620px}

/* floating contact button */
.wa{position:fixed;right:22px;bottom:22px;z-index:60;display:inline-flex;align-items:center;gap:10px;background:var(--fg);color:var(--bg);border-radius:999px;padding:12px 22px;font:500 14px var(--sans);box-shadow:0 10px 30px rgba(0,0,0,.45);transition:transform .3s var(--ease),background .3s var(--ease),color .3s var(--ease);text-decoration:none}
.wa:hover{transform:translateY(-3px);background:#ffffff;color:#000000;box-shadow:0 14px 36px rgba(0,0,0,.6)}

/* magnetic */
.mag{transition:transform .25s var(--ease),background .3s var(--ease),color .3s var(--ease)}

/* scroll progress */
.progress{position:fixed;top:0;left:0;height:2px;width:100%;background:var(--fg);transform:scaleX(0);transform-origin:left;z-index:70}

/* hero: drifting glow, masked headline, drawn underline */
.hero{position:relative;overflow:hidden}
.hero .wrap{position:relative;z-index:1}
.glow{position:absolute;border-radius:50%;filter:blur(90px);opacity:.4;pointer-events:none}
.glow.g1{width:440px;height:440px;background:#44443f;top:-90px;right:-70px;animation:drift 16s ease-in-out infinite alternate}
.glow.g2{width:360px;height:360px;background:#2b2b34;bottom:-70px;left:6%;animation:drift 21s ease-in-out infinite alternate-reverse}
@keyframes drift{to{transform:translate(70px,45px) scale(1.18)}}
.ln{display:block;overflow:hidden;padding:.16em .32em .3em .12em;margin:-.16em -.32em -.3em -.12em}
.ln>span{display:block;transform:translateY(110%);animation:rise 1.1s var(--ease) .15s forwards}
.ln:nth-child(2)>span{animation-delay:.3s}
@keyframes rise{to{transform:none}}
.ul{position:relative;display:inline-block}
.ul svg{position:absolute;left:0;bottom:-.12em;width:100%;height:.26em;overflow:visible}
.ul path{fill:none;stroke:var(--fg);stroke-width:3;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.2s 1.2s var(--ease) forwards}
@keyframes draw{to{stroke-dashoffset:0}}

/* headings: words rise in */
.hw{display:inline-block;overflow:hidden;vertical-align:top;padding:.16em .34em .26em .12em;margin:-.16em -.34em -.26em -.12em}
.hw>span{display:inline-block;transform:translateY(135%);opacity:0;transition:transform 1s var(--ease),opacity .7s var(--ease);transition-delay:calc(var(--i) * 70ms + .1s)}
.rv.in .hw>span{transform:none;opacity:1}

/* services: background sweep on hover */
.svc{position:relative}
.svc::before{content:"";position:absolute;inset:0 calc(var(--pad) * -1);background:#141414;transform:scaleY(0);transform-origin:bottom;transition:transform .5s var(--ease);z-index:0}
.svc>*{position:relative;z-index:1}
.svc:hover::before{transform:scaleY(1)}

/* package cards: tilt + light follows cursor */
.cards{perspective:1200px}
.card{position:relative;overflow:hidden;transform-style:preserve-3d;will-change:transform}
.card::after{content:"";position:absolute;inset:0;background:radial-gradient(320px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.09),transparent 60%);opacity:0;transition:opacity .3s;pointer-events:none}
.card.pick::after{background:radial-gradient(320px circle at var(--mx,50%) var(--my,50%),rgba(0,0,0,.07),transparent 60%)}
.card:hover::after{opacity:1}

/* process: line draws in */
.step{position:relative;border-top:0}
.step::before{content:"";position:absolute;top:0;left:0;right:0;height:1px;background:var(--fg);transform:scaleX(0);transform-origin:left;transition:transform 1.2s var(--ease);transition-delay:var(--d,0s)}
.step.in::before{transform:scaleX(1)}
.step span{display:inline-block;transition:color .6s,transform .6s var(--ease)}
.step.in span{color:var(--fg)}

/* work: soft parallax */
.work-item .ph{will-change:translate}

/* animated menu bar */
header{top:14px;bottom:auto;transition:transform .55s var(--ease)}
header.scrolled{background:none;backdrop-filter:none;-webkit-backdrop-filter:none;border-color:transparent}
header.hide{transform:translateY(-150%)}
.logo{position:relative;z-index:2}
.nav{max-width:100%;margin-inline:auto;border:1px solid transparent;border-radius:999px;padding:8px var(--pad);transition:max-width .7s var(--ease),padding .7s var(--ease),background .5s,border-color .5s,box-shadow .5s,backdrop-filter .5s}
header.scrolled .nav{max-width:740px;padding:8px 10px 8px 26px;background:rgba(18,18,18,.72);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-color:var(--line);box-shadow:0 10px 40px rgba(0,0,0,.35)}
.links{position:relative;gap:2px}
.links a:not(.btn){position:relative;z-index:1;padding:9px 16px;border-radius:999px;transition:color .3s}
.links a:not(.btn).active{color:var(--fg)}
.links .btn{margin-left:8px}
.pillbg{position:absolute;left:0;top:0;width:0;height:0;border-radius:999px;background:rgba(255,255,255,.1);opacity:0;transition:transform .5s var(--ease),width .5s var(--ease),height .5s var(--ease),opacity .3s;pointer-events:none}
.burger{display:none;position:relative;z-index:2;width:44px;height:44px;border:1px solid var(--line);border-radius:50%;background:none;color:inherit;cursor:pointer;transition:border-color .3s}
.burger:hover{border-color:var(--mute)}
.burger span{position:absolute;left:13px;right:13px;height:1.5px;background:currentColor;transition:transform .45s var(--ease),top .45s var(--ease)}
.burger span:nth-child(1){top:17px}
.burger span:nth-child(2){top:25px}
.menu-open .burger span:nth-child(1){top:21px;transform:rotate(45deg)}
.menu-open .burger span:nth-child(2){top:21px;transform:rotate(-45deg)}
@media (max-width:760px){
  .burger{display:block}
  .pillbg{display:none}
  .nav,header.scrolled .nav{max-width:100%;padding:8px 8px 8px 22px}
  .links{position:fixed;inset:0;background:var(--bg);flex-direction:column;align-items:flex-start;justify-content:center;gap:8px;padding:0 var(--pad);opacity:0;visibility:hidden;transition:opacity .5s var(--ease),visibility .5s;z-index:-1}
  .links a:not(.btn){display:block;font-family:var(--serif);font-size:clamp(40px,11vw,68px);line-height:1.15;padding:0;color:var(--fg);opacity:0;transform:translateY(28px);transition:opacity .6s var(--ease),transform .6s var(--ease)}
  .links .btn{margin:20px 0 0;opacity:0;transform:translateY(28px);transition:opacity .6s var(--ease),transform .6s var(--ease),background .3s,color .3s}
  .menu-open .links{opacity:1;visibility:visible}
  .menu-open .links a:not(.btn),.menu-open .links .btn{opacity:1;transform:none;transition-delay:calc(var(--i,0) * .07s + .15s)}
  .menu-open header .nav{transition:none;background:transparent;border-color:transparent;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}
}

/* footer */
footer{padding:80px 0 36px;overflow:hidden}
.ft-top{display:flex;flex-wrap:wrap;justify-content:space-between;gap:36px}
.ft-tag{color:var(--mute);margin-top:12px;font-size:17px}
.ft-top .cols{display:flex;flex-wrap:wrap;gap:12px 36px;color:var(--mute);font-size:16px;align-self:flex-start;padding-top:8px}
.ft-top .cols a{position:relative;transition:color .25s}
.ft-top .cols a::after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:1px;background:currentColor;transform:scaleX(0);transform-origin:right;transition:transform .4s var(--ease)}
.ft-top .cols a:hover{color:var(--fg)}
.ft-top .cols a:hover::after{transform:scaleX(1);transform-origin:left}
.giant{font-family:var(--serif);font-size:clamp(56px,17.5vw,260px);line-height:.85;letter-spacing:-.045em;white-space:nowrap;margin:72px 0 28px;color:#1d1d1c;text-align:center;user-select:none;transition:color .6s var(--ease),opacity .9s var(--ease),transform .9s var(--ease)}
.giant:hover{color:var(--fg)}
.copy{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:14px;color:#8d8d89}
.copy a{transition:color .25s}
.copy a:hover{color:var(--fg)}


/* preloader */
.pre{position:fixed;inset:0;z-index:200;background:var(--bg);display:flex;align-items:center;justify-content:center;transition:transform .9s var(--ease);animation:preFail .6s 3.5s forwards}
.pre .logo{opacity:0;transform:translateY(12px);animation:preIn .8s var(--ease) .1s forwards;font-size:34px}
.pre.done{transform:translateY(-100%)}
@keyframes preIn{to{opacity:1;transform:none}}
@keyframes preFail{to{transform:translateY(-100%)}}
body:not(.ready) .in-up,body:not(.ready) .ln>span,body:not(.ready) .ul path{animation-play-state:paused}

/* button text roll */
.bt{display:inline-block;position:relative;overflow:hidden;vertical-align:top;line-height:1.35;height:1.35em;padding-inline:3px;margin-inline:-3px}
.bt>span{display:block;white-space:nowrap;transition:transform .55s var(--ease)}
.bt>span+span{position:absolute;left:3px;top:100%}
.btn:hover .bt>span{transform:translateY(-100%)}

/* hero fades and drifts as you scroll away */
.hero .wrap{will-change:translate,opacity}

/* work: images open up as they appear */
.work-item .ph{clip-path:inset(14% 14% 14% 14% round 12px);transition:clip-path 1.3s var(--ease),background .4s,transform .5s var(--ease)}
.work-item.in .ph{clip-path:inset(0 round 12px)}

/* package lists: items slide in one by one */
.card li{opacity:0;transform:translateX(-10px);transition:opacity .6s var(--ease),transform .6s var(--ease);transition-delay:calc(var(--k,0) * 70ms + .35s)}
.card.in li{opacity:1;transform:none}

/* services: arrow slides in on hover */
.svc h3::after{content:"→";font-family:var(--sans);font-size:.5em;margin-left:16px;display:inline-block;vertical-align:middle;opacity:0;transform:translateX(-14px);transition:opacity .4s,transform .5s var(--ease)}
.svc:hover h3::after{opacity:1;transform:none}

/* form: underline slides in on focus */
.field{position:relative}
.field::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1.5px;background:var(--bg);transform:scaleX(0);transform-origin:left;transition:transform .5s var(--ease)}
.field:focus-within::after{transform:scaleX(1)}
.field label{transition:color .3s}
.field:focus-within label{color:var(--bg)}

/* testimonial cards lift */
.tcard{transition:border-color .3s,transform .5s var(--ease)}
.tcard:hover{transform:translateY(-5px)}

/* premium type */
::selection{background:var(--fg);color:var(--bg)}
body{font-optical-sizing:auto}
.h1,.h2,.svc h3,.card h3,.statement,.tcard p,.q button,.giant,.logo,.bigrow{font-weight:300}
.h1{letter-spacing:-.04em}
.h2{letter-spacing:-.035em}

/* hero: letters rise, sharpen and settle */
.h1:not(.split) .ln>span{opacity:0;animation:showFallback 0s 2.5s forwards}
@keyframes showFallback{to{opacity:1}}
.ln>span{transform:none;animation:none}
.cw{display:inline-block;white-space:nowrap}
.ch{display:inline-block}
.ch>span{display:inline-block;transform:translateY(110%);filter:blur(8px);opacity:0;animation:chIn 1.1s var(--ease) forwards;animation-delay:calc(var(--c) * 30ms + .1s)}
@keyframes chIn{to{transform:none;filter:blur(0);opacity:1}}
body:not(.ready) .ch>span{animation-play-state:paused}
.ul path{animation-delay:1.8s}

/* footer name: letters settle in when it appears */
.giant{font-size:clamp(44px,12vw,200px);font-size:min(14.3cqw,240px);padding:.08em .06em .12em}
footer .wrap{container-type:inline-size}
.giant .ch>span{animation:none;transform:translateY(.45em);opacity:0;filter:blur(10px);transition:transform 1.2s var(--ease),opacity 1s var(--ease),filter 1s var(--ease);transition-delay:calc(var(--c) * 45ms)}
.giant.in .ch>span{transform:none;opacity:1;filter:none}

/* headings: words rise and sharpen */
.hw>span{filter:blur(6px);transition:transform 1s var(--ease),filter 1s var(--ease),opacity .7s var(--ease);transition-delay:calc(var(--i) * 70ms + .1s)}
.rv.in .hw>span{filter:none}

/* services: divider lines draw across */
.svc{border-top:0;background:linear-gradient(var(--line),var(--line)) top left/0 1px no-repeat}
.svc.in{background-size:100% 1px}
.svc.rv{transition:opacity .9s var(--ease) var(--d,0s),transform .9s var(--ease) var(--d,0s),background-size 1.4s var(--ease) var(--d,0s),padding .4s var(--ease)}

/* big text slides sideways with scroll */
.bigtxt{overflow:hidden;padding:clamp(40px,6vw,90px) 0;border-top:1px solid var(--line)}
.bigrow{display:flex;align-items:center;gap:.4em;width:max-content;padding-left:var(--pad);font-family:var(--serif);font-size:clamp(76px,14vw,210px);line-height:1;letter-spacing:-.04em;white-space:nowrap;will-change:translate}
.bigrow span{color:transparent;-webkit-text-stroke:1px #55554f}
.bigrow span:nth-of-type(even){color:var(--fg);-webkit-text-stroke:0;font-style:italic}
.bigrow i{color:var(--mute);font-style:normal;font-size:.5em}


/* ===== hero redesign ===== */
.hero-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(32px,5vw,90px);align-items:center;width:100%}
.hero .h1{font-size:clamp(50px,7vw,128px)}
.hero-copy .lead{max-width:460px}
.hero-vis{position:relative;width:min(100%,440px);justify-self:center;margin-inline:auto}
.frame{position:relative;aspect-ratio:4/5;border-radius:22px;overflow:hidden;border:1px solid var(--line);background:#121211;box-shadow:0 30px 80px rgba(0,0,0,.5);opacity:0;animation:visIn 1.2s var(--ease) .25s forwards}
.frame .person{position:absolute;inset:0;width:100%;height:100%}
.frame img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.corner{position:absolute;width:22px;height:22px;border:1.5px solid rgba(242,241,237,.55)}
.corner.tl{top:18px;left:18px;border-right:0;border-bottom:0}
.corner.tr{top:18px;right:18px;border-left:0;border-bottom:0}
.corner.bl{bottom:18px;left:18px;border-right:0;border-top:0}
.corner.br{bottom:18px;right:18px;border-left:0;border-top:0}
.rec{position:absolute;top:21px;left:52px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;display:flex;align-items:center;gap:8px}
.rec::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--fg);animation:blink 1.6s ease-in-out infinite}
@keyframes blink{50%{opacity:.15}}
.ph-label{position:absolute;left:0;right:0;bottom:24px;text-align:center;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--mute)}

.fc{position:absolute;z-index:2}
.fci{background:rgba(24,24,23,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid #333331;border-radius:16px;box-shadow:0 18px 45px rgba(0,0,0,.45);opacity:0;animation:visIn 1s var(--ease) forwards,float 7s ease-in-out infinite}
@keyframes visIn{from{opacity:0;transform:translateY(26px) scale(.98)}to{opacity:1;transform:none}}
@keyframes float{0%,100%{translate:0 0}50%{translate:0 -10px}}
.fc1{left:-13%;top:13%;width:210px}
.fc1 .fci{padding:15px;animation-delay:.9s,1.9s}
.post .row{display:flex;align-items:center;gap:10px}
.post .av{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#5a5a56,#2c2c2a);flex:none}
.post .lines{flex:1;display:flex;flex-direction:column;gap:5px}
.post b{display:block;height:6px;border-radius:4px;background:#3c3c3a}
.post .lines b:first-child{width:80%}
.post .tx{display:flex;flex-direction:column;gap:6px;margin:14px 0 12px}
.post .meta{font-size:11px;letter-spacing:.08em;color:var(--mute)}
.fc2{right:-11%;top:44%;width:190px}
.fc2 .fci{padding:14px 16px;animation-delay:1.1s,2.4s}
.growth .lab{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--mute)}
.growth svg{display:block;width:100%;margin:8px 0 4px;overflow:visible}
.growth .spark{fill:none;stroke:var(--fg);stroke-width:2;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.6s 1.8s var(--ease) forwards}
.growth .dot{fill:var(--fg);opacity:0;animation:visIn .6s 3.2s forwards}
.growth .up{font-size:13px;font-weight:500}
.fc3{left:-5%;bottom:9%}
.fc3 .fci{padding:8px;display:flex;gap:6px;animation-delay:1.3s,2.9s;border-radius:999px}
.chips span{font-size:12px;padding:7px 13px;border-radius:999px;border:1px solid #3a3a38;color:var(--mute)}
.chips span:last-child{background:var(--fg);color:var(--bg);border-color:var(--fg);font-weight:600}
.fc4{right:-7%;top:-6%;width:112px;height:112px}
.fc4 .fci{width:112px;height:112px;border-radius:50%;display:flex;align-items:center;justify-content:center;animation-delay:1.5s,3.4s;position:relative}
.badge-ring svg{position:absolute;inset:0;animation:spin 22s linear infinite}
.badge-ring text{font:600 8.5px var(--sans);text-transform:uppercase;fill:var(--fg)}
.badge-ring .arr{font-size:22px}
@keyframes spin{to{transform:rotate(360deg)}}
body:not(.ready) .frame,body:not(.ready) .fci,body:not(.ready) .spark,body:not(.ready) .dot{animation-play-state:paused}
@media (max-width:900px){
  .hero-grid{grid-template-columns:1fr;gap:64px}
  .hero-vis{width:min(100%,380px)}
  .fc1{left:-4%}.fc2{right:-4%}.fc3{left:0}.fc4{right:-2%}
}

/* ===== pricing redesign ===== */
.cards{gap:22px;align-items:stretch}
.card{padding:28px 28px 28px;border-radius:22px;gap:22px;background:linear-gradient(180deg,rgba(255,255,255,.035),transparent 55%)}
.card.pick{background:var(--fg)}
.card .top{display:flex;justify-content:space-between;align-items:center;height:30px}
.badge{display:inline-flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:600;background:var(--bg);color:var(--fg);border-radius:999px;padding:7px 13px}
.badge::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--fg);animation:blink 1.6s ease-in-out infinite}
.bars{display:flex;align-items:flex-end;gap:7px;height:100px;border-bottom:1px solid var(--line)}
.card.pick .bars{border-color:rgba(0,0,0,.2)}
.bars i{flex:1;height:var(--h);border-radius:6px 6px 0 0;background:currentColor;opacity:.13;transform:scaleY(0);transform-origin:bottom;transition:transform 1s var(--ease),opacity .4s;transition-delay:calc(var(--k) * 90ms + .3s),0s}
.bars i:last-child{opacity:1}
.card.in .bars i{transform:scaleY(1)}
.card:hover .bars i:not(:last-child){opacity:.28}
.card h3{margin-top:0}
.card .quote{font-family:var(--serif);font-style:italic;font-size:22px;color:var(--fg);border-top:1px solid var(--line);padding-top:20px}
.card .quote span{display:block;font-family:var(--sans);font-style:normal;font-size:13px;color:var(--mute);margin-top:2px}
.card.pick .quote{color:var(--bg);border-color:rgba(0,0,0,.2)}
.card.pick .quote span{color:#55554f}
.card .btn{width:100%}
.card.pick .btn{background:var(--bg);color:var(--fg);border-color:var(--bg)}
.card.pick .btn:hover{background:transparent;color:var(--bg)}
.pnote{margin-top:34px;color:var(--mute);font-size:16px}
.pnote a{color:var(--fg);border-bottom:1px solid var(--mute);padding-bottom:1px;transition:border-color .25s}
.pnote a:hover{border-color:var(--fg)}




/* ===== reels ===== */
.reels{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.reel{position:relative;aspect-ratio:9/16;border-radius:14px;overflow:hidden;background:#171716;border:1px solid var(--line);clip-path:inset(12% 12% 12% 12% round 14px);transition:clip-path 1.3s var(--ease),transform .5s var(--ease),border-color .4s,box-shadow .5s}
.reel-item.in .reel{clip-path:inset(0 round 14px)}
.reel-item:hover .reel{transform:translateY(-6px);border-color:#4a4a48;box-shadow:0 24px 50px rgba(0,0,0,.5)}
.reel-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(110deg,#171716 30%,#222221 50%,#171716 70%);background-size:200% 100%;animation:reelShine 1.6s linear infinite;transition:opacity .5s}
.reel-load span{width:44px;height:44px;border-radius:50%;border:1px solid #555;position:relative}
.reel-load span::after{content:"";position:absolute;left:17px;top:13px;border-left:12px solid #888;border-top:8px solid transparent;border-bottom:8px solid transparent}
.reel.ready .reel-load{opacity:0;pointer-events:none}
@keyframes reelShine{to{background-position:-200% 0}}
.reel-item figcaption{display:flex;align-items:center;gap:12px;margin-top:16px;font-size:15px;flex-wrap:wrap}
.reel-n{font-size:12px;letter-spacing:.14em;color:var(--mute)}
.reel-t{font-family:var(--serif);font-size:22px;letter-spacing:-.01em}
@media (max-width:1100px){.reels{grid-template-columns:repeat(2,1fr)}}
@media (max-width:560px){.reels{grid-template-columns:1fr;max-width:360px}}
@media (prefers-reduced-motion:reduce){.reel{clip-path:none!important}.reel-load{animation:none}}


.reel video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}
.reel::after{content:"";position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(11,11,11,.55) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23fff' d='M9 6.5v11l9-5.5z'/%3E%3C/svg%3E") center/28px no-repeat;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.25);transition:opacity .4s,transform .5s var(--ease);pointer-events:none;z-index:2}
.reel.playing::after{opacity:0;transform:scale(.7)}
.snd{position:absolute;right:12px;bottom:12px;z-index:3;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(11,11,11,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .3s var(--ease),background .3s}
.snd[hidden]{display:none}
.snd:hover{transform:scale(1.08);background:rgba(11,11,11,.8)}
.snd .on{display:none}.snd.unmuted .on{display:inline}.snd.unmuted .off{display:none}

/* ===== hero visual v2: one calm arch ===== */
.hero-vis{width:min(100%,390px)}
.arch{position:relative;z-index:1;aspect-ratio:3/4;border-radius:999px 999px 20px 20px;overflow:hidden;border:1px solid var(--line);background:#121211;opacity:0;animation:visIn 1.2s var(--ease) .25s forwards}
.arch .person{position:absolute;inset:0;width:100%;height:100%}
.arch img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.arch .ph-label{bottom:22px}
.archline{inset:0;left:22px;top:-22px;right:-22px;bottom:22px;z-index:0}
.archline .fci{width:100%;height:100%;background:none;backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:none;border:1px solid #3a3a38;border-radius:999px 999px 20px 20px;animation:visIn 1.2s var(--ease) .1s forwards}
.vis-cap{margin-top:30px;text-align:center;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--mute);opacity:0;animation:visIn 1s var(--ease) 1.1s forwards}
.fc4.alt{right:auto;top:auto;left:-10%;bottom:14%;z-index:2}
.fc4.alt .fci{animation-delay:1.2s,3s}
body:not(.ready) .arch,body:not(.ready) .vis-cap{animation-play-state:paused}
@media (max-width:900px){.hero-vis{width:min(86%,340px)}.fc4.alt{left:-8%}.archline{left:16px;top:-16px;right:-16px;bottom:16px}}

/* ===== hero visual v3: clients' portraits ===== */
.hero-vis.trio{width:min(100%,560px);display:flex;align-items:flex-end;gap:14px}
.tarch{flex:1;min-width:0;margin:0;opacity:0;animation:visIn 1.1s var(--ease) forwards}
.t1{margin-bottom:44px;animation-delay:.25s}
.t2{animation-delay:.4s}
.t3{margin-bottom:150px;animation-delay:.55s}
.tp{position:relative;border-radius:999px 999px 16px 16px;overflow:hidden;border:1px solid var(--line);background:radial-gradient(120% 80% at 50% 25%,#2f2f2b,#131312)}
.t1 .tp{aspect-ratio:3/4.1}.t2 .tp{aspect-ratio:3/5}.t3 .tp{aspect-ratio:3/3.8}
.tp svg{position:absolute;inset:0;width:100%;height:100%}
.tp img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tp .ph-label{bottom:14px;font-size:9px;letter-spacing:.16em}
.tarch figcaption{margin-top:12px;font-size:13px;line-height:1.35}
.tarch small{display:block;color:var(--mute);font-size:12px}
.hero-vis.trio .fc4.alt{left:auto;top:auto;right:0;bottom:0}
body:not(.ready) .tarch{animation-play-state:paused}
@media (max-width:900px){.hero-vis.trio{width:100%;gap:10px}.t1{margin-bottom:28px}.t3{margin-bottom:132px}}

/* ===== hero visual v4: one quiet case-study card ===== */
.hero-vis{width:min(100%,460px);margin-inline:auto}
.vcard{position:relative;padding:30px 30px 26px;border-radius:22px;border:1px solid #2c2c2a;background:linear-gradient(180deg,#171716,#0f0f0f);box-shadow:0 30px 80px rgba(0,0,0,.45);opacity:0;animation:visIn 1.1s var(--ease) .25s forwards}
.v-eyebrow{display:flex;align-items:center;gap:10px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mute)}
.v-eyebrow i{width:6px;height:6px;border-radius:50%;background:var(--fg)}
.v-name{font-family:var(--serif);font-weight:300;font-size:26px;letter-spacing:-.01em;margin-top:20px;line-height:1.15}
.v-handle{font-size:13px;color:var(--mute);margin-top:4px}
.v-num{font-family:var(--serif);font-weight:300;font-size:clamp(56px,6vw,84px);letter-spacing:-.04em;line-height:1;margin-top:22px}
.v-sub{font-size:14px;color:var(--mute);margin-top:8px}
.v-sub b{color:var(--fg);font-weight:600}
.v-chart{display:block;width:100%;height:130px;margin-top:22px;overflow:visible}
.v-chart .grid{stroke:#2a2a28;stroke-width:1;stroke-dasharray:3 5;vector-effect:non-scaling-stroke}
.v-chart .axis{stroke:#3a3a38;stroke-width:1;vector-effect:non-scaling-stroke}
.v-chart .line{fill:none;stroke:var(--fg);stroke-width:2;stroke-linecap:round;vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.6s var(--ease) 1s forwards}
.v-chart .area{opacity:0;animation:visIn 1.2s var(--ease) 1.8s forwards}
.v-dot{position:absolute;right:calc(30px + 2.8%);top:auto;bottom:calc(26px + 108px);width:9px;height:9px;border-radius:50%;background:var(--fg);box-shadow:0 0 0 5px rgba(242,241,237,.12);opacity:0;animation:visIn .6s var(--ease) 2.5s forwards}
.flow{position:relative;display:flex;justify-content:space-between;margin-top:28px;padding:0 2px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--mute);opacity:0;animation:visIn 1s var(--ease) .9s forwards}
.flow::before,.flow::after{content:"";position:absolute;left:5px;right:5px;top:3px;height:1px;background:var(--line)}
.flow::after{background:var(--fg);transform:scaleX(0);transform-origin:left;animation:lineGrow 1.8s var(--ease) 1.6s forwards}
@keyframes lineGrow{to{transform:scaleX(1)}}
.flow span{position:relative;padding-top:20px}
.flow span::before{content:"";position:absolute;top:0;left:0;width:7px;height:7px;border-radius:50%;background:#3d3d3b;z-index:1}
.flow .on{color:var(--fg)}
.flow .on::before{background:var(--fg)}
body:not(.ready) .vcard,body:not(.ready) .flow,body:not(.ready) .v-chart .line,body:not(.ready) .v-chart .area,body:not(.ready) .v-dot,body:not(.ready) .flow::after{animation-play-state:paused}
@media (max-width:900px){.hero-vis{width:min(100%,420px)}.vcard{padding:24px 22px 22px}.v-dot{right:calc(22px + 2.8%);bottom:calc(22px + 108px)}.flow{font-size:9.5px;letter-spacing:.1em}}

.v-title{font-family:var(--serif);font-weight:300;font-size:clamp(32px,3.4vw,46px);line-height:1.06;letter-spacing:-.035em;margin-top:24px}
.v-sub{max-width:330px;margin-top:14px}
.v-chart{margin-top:30px}
@media (prefers-reduced-motion:reduce){
  .frame,.fci,.arch,.vis-cap,.tarch,.vcard,.flow,.v-chart .area,.v-dot{opacity:1!important;animation:none!important}
  .growth .spark,.v-chart .line{stroke-dashoffset:0!important;animation:none!important}
  .flow::after{transform:none!important;animation:none!important}
  .growth .dot{opacity:1!important;animation:none!important}
  .badge-ring svg,.rec::before,.badge::before{animation:none!important}
  .bars i{transform:none!important}
  .ch>span{animation:none!important;transform:none!important;opacity:1!important;filter:none!important;transition:none!important}
  .hw>span{filter:none!important;opacity:1!important}
  .work-item .ph{clip-path:none!important}
  .card li{opacity:1!important;transform:none!important}
  .pre{display:none}
  .pillbg{transition:none}
  .ln>span,.hw>span{transform:none!important;animation:none!important}
  .ul path{stroke-dashoffset:0!important;animation:none!important}
  .glow{animation:none!important}
  .marq .row{animation:none!important}
  html{scroll-behavior:auto}
  *,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important}
  .rv,.in-up{opacity:1;transform:none}
}
`;
