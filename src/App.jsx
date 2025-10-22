import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Camera, MapPin, Music, MessageCircle, Lock } from "lucide-react";
import { YOU, PARTNER, TOGETHER_SINCE_TEXT, OFFICIAL_DATE, CITY, SITE_PASSWORD, SPOTIFY_EMBED, BGM_URL, GALLERY, TIMELINE, HOME_BANNER, HOME_EGG_TEXT, ANNIV_LONG_ID } from "./data";

function useDays(startISO) {
  return useMemo(() => {
    const start = new Date(startISO + "T00:00:00");
    const today = new Date();
    const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(diff, 0);
  }, [startISO]);
}

// Long-press hook
function useLongPress(callback, ms = 800) {
  const timeout = useRef(null);
  const start = () => { clearTimeout(timeout.current); timeout.current = setTimeout(callback, ms); };
  const clear = () => { clearTimeout(timeout.current); };
  return {
    onMouseDown: start,
    onMouseUp: clear,
    onMouseLeave: clear,
    onTouchStart: start,
    onTouchEnd: clear,
    onTouchCancel: clear,
  };
}

const Img = ({ src, alt, className="" }) => <img src={src} alt={alt||""} className={`w-full h-full img-full ${className}`} loading="lazy" />;

export default function App() {
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem("our_story_unlocked") === "1");
  const [err, setErr] = useState("");

  const audioRef = useRef(null);

  // play bgm with gentle fade-in
  const startBGM = async () => {
    if (!audioRef.current || !BGM_URL) return;
    try {
      audioRef.current.volume = 0.0;
      await audioRef.current.play();
      let v = 0.0;
      const step = 0.05;
      const t = setInterval(() => {
        v = Math.min(0.3, v + step);
        audioRef.current.volume = v;
        if (v >= 0.3) clearInterval(t);
      }, 120);
    } catch (e) {
      console.warn("Autoplay blocked or failed.", e);
    }
  };

  const press = (d) => {
    if (code.length >= 6) return;
    setCode((c)=> (c + d).slice(0,6));
  };
  useEffect(()=>{
    if (code.length === 6) {
      if (code === SITE_PASSWORD) {
        setUnlocked(true);
        localStorage.setItem("our_story_unlocked","1");
        setErr("");
        setTimeout(startBGM, 50);
      } else {
        setErr("Wrong passcode");
        setCode("");
      }
    }
  },[code]);

  if (!unlocked) {
    return (
      <div className="min-h-screen lock-bg bg-kitty flex items-center justify-center p-4 relative">
        <audio ref={audioRef} src={BGM_URL} loop preload="auto" />

        <div className="cute-card w-[360px] max-w-full p-6 text-center">
          <div className="mb-4 flex items-center justify-center gap-3 text-rose-600">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-rose-200"><Lock size={18}/></div>
            <div className="font-semibold">Enter Passcode</div>
          </div>

          <div className="flex items-center justify-center gap-2 mb-4">
            {Array.from({length:6}).map((_,i)=>(
              <div key={i} className={`w-3 h-3 rounded-full ${i<code.length?"bg-rose-600":"bg-rose-200"}`}/>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 justify-items-center mb-3">
            {[1,2,3,4,5,6,7,8,9,"",0,"←"].map((v,i)=>(
              <button key={i} className="key text-xl" onClick={()=>{
                if (v==="←") setCode((c)=>c.slice(0,-1));
                else if (v!=="") press(String(v));
              }}>{v}</button>
            ))}
          </div>

          {err && <div className="text-sm text-rose-600">{err}</div>}
          <div className="text-xs text-neutral-500 mt-2">Hint: the special date (ddmmyy)</div>
        </div>

        <LockscreenClue />
      </div>
    );
  }

  return <Main />;
}

function LockscreenClue(){
  const [open, setOpen] = useState(false);
  const lp = useLongPress(()=> setOpen(true), 800);
  return (
    <>
      <motion.div {...lp} className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-rose-600 text-white px-4 py-2 rounded-full shadow-lg text-sm font-medium z-20 fade-in">
        ❤️🔑
      </motion.div>
      <Popup open={open} onClose={()=>setOpen(false)}>
        Clue: the day we made it official 💗
      </Popup>
    </>
  );
}

function Badge({ children }) {
  return <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium badge">{children}</span>;
}
function Card({ children, className="" }) {
  return <div className={`cute-card ${className}`}>{children}</div>;
}
function Section({ id, title, icon }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-xl bg-white shadow-sm border border-neutral-200">{icon}</div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h2>
      </div>
    </section>
  );
}

function Popup({ open, onClose, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
          <div className="absolute inset-0 bg-black/30" onClick={onClose} />
          <motion.div initial={{ opacity:0, scale:.95, y:8 }} animate={{ opacity:1, scale:1, y:0 }} exit={{ opacity:0, scale:.95, y:8 }}
            transition={{ duration:.2 }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-md cute-card p-5 bg-white">
            <div className="text-sm whitespace-pre-line leading-relaxed">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Main() {
  const daysOfficial = useDays(OFFICIAL_DATE);
  const [homeEggOpen, setHomeEggOpen] = useState(false);
  const [lastEggOpen, setLastEggOpen] = useState(false);

  const homeEggLP = useLongPress(()=> setHomeEggOpen(true), 800);
  const lastEggLP = useLongPress(()=> setLastEggOpen(true), 800);

  return (
    <div className="min-h-screen text-neutral-800">
      {/* HOME BANNER */}
      <motion.div {...homeEggLP} className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-rose-600 text-white px-6 py-3 rounded-full shadow-lg text-sm sm:text-base font-medium z-40 bow fade-in">
        {HOME_BANNER}
      </motion.div>
      <Popup open={homeEggOpen} onClose={()=>setHomeEggOpen(false)}>
        {HOME_EGG_TEXT}
      </Popup>

      {/* NAV */}
      <header className="sticky top-0 z-30 backdrop-blur bg-white/70 border-b border-neutral-200">
        <nav className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="#home" className="font-semibold">{YOU} & {PARTNER}</a>
          <div className="hidden sm:flex gap-4 text-sm">
            <a className="hover:opacity-80" href="#timeline">Our Story</a>
            <a className="hover:opacity-80" href="#gallery">Gallery</a>
            <a className="hover:opacity-80" href="#music">Music</a>
            <a className="hover:opacity-80" href="#anniv">Anniversary</a>
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section id="home" className="max-w-5xl mx-auto px-4 pt-10 pb-12">
        <Card className="overflow-hidden bg-kitty">
          <div className="grid md:grid-cols-2">
            <div className="p-6 sm:p-10 flex flex-col justify-center gap-5">
              <Badge><Calendar className="w-4 h-4"/> Since {TOGETHER_SINCE_TEXT} · Officially since {new Date(OFFICIAL_DATE).toLocaleDateString()}</Badge>
              <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}
                className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {YOU} <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-rose-500 to-red-500">&</span> {PARTNER}
              </motion.h1>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                A small place to keep our footprints — photos, stories, and all the simple things
                that make us choose each other, day after day.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="#timeline" className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-medium hover:opacity-90">See Memories</a>
                <a href="#gallery" className="px-4 py-2 rounded-xl border border-neutral-300 text-sm font-medium hover:bg-white">Open Gallery</a>
              </div>
              <div className="pt-1 text-xs sm:text-sm text-neutral-600">~{daysOfficial} days since we made it official 🗓️</div>
            </div>
            <div className="relative min-h-[240px]">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500 via-rose-500 to-red-500 opacity-10" />
              <Img src={GALLERY[0]?.src} alt={GALLERY[0]?.alt || "photo"} className="h-full w-full" />
            </div>
          </div>
        </Card>
      </section>

      {/* TIMELINE */}
      <section id="timeline" className="max-w-5xl mx-auto px-4 pb-12">
        <Section id="timeline-title" title="Our Story" icon={<Calendar className="text-rose-600" />} />
        <div className="relative pl-4 sm:pl-8">
          <div className="absolute left-2 sm:left-4 top-0 bottom-0 w-0.5 bg-rose-200" />
          <div className="space-y-5">
            {TIMELINE.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .35 }}>
                <Card className="p-5 sm:p-6 relative">
                  <div className="absolute -left-2 sm:-left-3 top-6 w-3 h-3 rounded-full bg-rose-500 shadow" />
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
                    {t.date && !isNaN(new Date(t.date).getTime()) && <span>{new Date(t.date).toLocaleDateString()}</span>}
                    {t.place && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {t.place}</span>}
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mt-1">{t.title}</h3>
                  <p className="text-sm text-neutral-700 mt-1 leading-relaxed">{t.desc}</p>
                  {t.photo && (
                    <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-3">
                      <Img src={t.photo.src} alt={t.photo.alt} className="w-full h-56 sm:h-64 rounded-xl border border-neutral-200" />
                    </motion.div>
                  )}
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="max-w-5xl mx-auto px-4 pb-12">
        <Section id="gallery-title" title="Gallery" icon={<Camera className="text-rose-600" />} />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-3">
          {GALLERY.map((g, i) => (
            <motion.figure key={i} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
              <Img src={g.src} alt={g.alt} className="w-full h-44 sm:h-56 md:h-60 rounded-xl border border-neutral-200" />
              <figcaption className="sr-only">{g.alt}</figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* MUSIC */}
      <section id="music" className="max-w-5xl mx-auto px-4 pb-12">
        <Section id="music-title" title="Music" icon={<Music className="text-rose-600" />} />
        <Card className="overflow-hidden">
          <div className="aspect-video">
            <iframe title="Playlist" src={SPOTIFY_EMBED} width="100%" height="100%" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
          </div>
        </Card>
      </section>

      {/* ANNIVERSARY PAGE */}
      <section id="anniv" className="max-w-5xl mx-auto px-4 pb-16">
        <Section id="anniv-title" title="Anniversary" icon={<MessageCircle className="text-rose-600" />} />
        <Card className="p-6 sm:p-8 text-center">
          <motion.h3 className="text-2xl sm:text-3xl font-extrabold text-rose-600" initial={{opacity:0,y:6}} whileInView={{opacity:1,y:0}} viewport={{once:true}}>
            Happy Anniversary, sayang
          </motion.h3>
          <div className="text-sm text-neutral-600 mt-2">Hold the button below for a second to reveal the message.</div>
          <div className="mt-4">
            <RevealLong text={ANNIV_LONG_ID} />
          </div>
        </Card>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-neutral-200 bg-white/70">
        <div className="max-w-5xl mx-auto px-4 py-8 text-sm text-neutral-600 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>Made with <span className="text-rose-600">❤</span> by {YOU} for {PARTNER} — {CITY}</div>
          <Badge><Calendar className="w-4 h-4" /> {useDays(OFFICIAL_DATE)} days official</Badge>
        </div>
      </footer>
    </div>
  );
}

function RevealLong({ text }){
  const [open, setOpen] = useState(false);
  const lp = useLongPress(()=> setOpen(true), 800);
  return (
    <>
      <button {...lp} className="px-4 py-2 rounded-xl border border-rose-200 text-sm hover:bg-white">
        Long‑press here to open the message
      </button>
      <Popup open={open} onClose={()=>setOpen(false)}>
        {text}
      </Popup>
    </>
  );
}
