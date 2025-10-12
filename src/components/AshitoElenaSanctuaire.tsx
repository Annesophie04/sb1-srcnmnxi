import React, { useState, useRef, type FC, type ReactNode, type ComponentType, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Heart, CalendarDays, MapPin, Camera, Video, Mail, ChevronDown, ExternalLink, Play, Pause, Music2, Utensils, Ghost, Moon, Skull, Trash2, Plus, BedDouble, Clock, Home, Shield } from "lucide-react";
import { fadeInAudio, fadeOutAudio } from "../utils/audio";

/**
 * ----------------------------------------------------------------------------
 * Ashito & Elena — Sanctuaire du couple (React/TSX)
 * Thème Halloween 🎃 + Mini CMS local (localStorage) + modal d'authentification Admin
 *
 * ✅ Cette version corrige les erreurs JSX signalées :
 *   - Balises fermantes orphelines supprimées
 *   - Modal Admin intégré proprement dans le return()
 *   - Import de <Shield /> ajouté
 *   - Bouton "Admin" ouvre la connexion si non authentifié
 * ----------------------------------------------------------------------------
 */

// --- Assets -----------------------------------------------------------------
const HISTOIRE_BG = "/Capture_decran_2025-09-30_232108.png"; // Placez l'image dans /public

// --- Types & Mini CMS -------------------------------------------------------
const STORAGE_KEY = "AE_SANCTUAIRE_DATA";
const ADMIN_PASS = "pumpkin2025"; // ⚠️ symbolique, à remplacer côté prod
const CMS_JSON_URL = "/data/cms.json"; // ➜ fichier géré par Netlify CMS (optionnel)

type GalleryItem = { src: string; alt: string };
type VideoItem = { title: string; url: string };
type InviteItem = { label: string; href: string; iconName: "Mail" | "CalendarDays" | "MapPin" };
// Pas de date imposée
type StoryItem = { title: string; text: string };

type StayItem = { name: string; address: string; link: string; note?: string };
type AgendaItem = { title: string; info: string };
type MenuItemType = { course: string; details: string };

type CmsData = {
  gallery: GalleryItem[];
  videos: VideoItem[];
  invitations: InviteItem[];
  story: StoryItem[];
  stays: StayItem[];
  agenda: AgendaItem[];
  menu: MenuItemType[];
};

const defaultData: CmsData = {
  gallery: [],
  videos: [],
  invitations: [],
  story: [],
  stays: [],
  agenda: [],
  menu: [],
};

const iconMap = { Mail, CalendarDays, MapPin } as const;

function loadCms(): CmsData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData;
    const parsed = JSON.parse(raw);
    return { ...defaultData, ...parsed } as CmsData;
  } catch {
    return defaultData;
  }
}

function saveCms(data: CmsData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// --- Decor: bats SVG --------------------------------------------------------
const Bats: FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 200 60" aria-hidden>
    <path d="M10 30c10-10 20 10 30 0s20-10 30 0 20 10 30 0 20-10 30 0" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.25" />
  </svg>
);

// --- Helper components ------------------------------------------------------
export type SectionProps = {
  id?: string;
  title: string;
  icon?: ComponentType<{ className?: string }>;
  children?: ReactNode;
  subtitle?: string;
  backgroundImage?: string;
  fullHeight?: boolean;
};

const Section: FC<SectionProps> = ({ id, title, icon: Icon, children, subtitle, backgroundImage, fullHeight }) => {
  const onImage = Boolean(backgroundImage);
  const titleCls = onImage ? "text-orange-100 drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]" : "text-orange-200";
  const subtitleCls = onImage ? "text-orange-100/90" : "text-orange-200/80";
  const iconWrap = onImage ? "bg-black/40 backdrop-blur" : "bg-black";
  return (
    <section id={id} className={`relative ${fullHeight ? "min-h-screen flex flex-col justify-center" : ""} scroll-mt-24 py-16 md:py-24`}>
      {backgroundImage && (
        <>
          <div className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: `url(${backgroundImage})` }} aria-hidden />
          <div className="absolute inset-0 -z-10 bg-black/60 backdrop-blur-[2px]" aria-hidden />
        </>
      )}
      <div className="mx-auto max-w-6xl px-4 relative z-10">
        <div className="mb-10 flex items-center gap-4">
          {Icon && (
            <div className={`rounded-2xl p-3 shadow-lg text-orange-400 ${iconWrap}`}>
              <Icon className="h-7 w-7" aria-hidden />
            </div>
          )}
          <div>
            <h2 className={`text-3xl font-bold tracking-tight md:text-4xl ${titleCls}`}>{title}</h2>
            {subtitle && (<p className={`mt-2 text-sm md:text-base ${subtitleCls}`}>{subtitle}</p>)}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
};

const Pill: FC<{ children: ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center rounded-full border border-orange-600/40 bg-orange-500/10 px-3 py-1 text-sm text-orange-200">{children}</span>
);

// --- Admin Panel (Mini CMS) -------------------------------------------------
const AdminPanel: FC<{
  data: CmsData;
  setData: (d: CmsData) => void;
  onClose: () => void;
}> = ({ data, setData, onClose }) => {
  const [tab, setTab] = useState<"gallery" | "videos" | "story" | "invites" | "stays" | "agenda" | "menu">("gallery");
  const [g, setG] = useState<GalleryItem>({ src: "", alt: "" });
  const [v, setV] = useState<VideoItem>({ title: "", url: "" });
  const [s, setS] = useState<StoryItem>({ title: "", text: "" });

  const add = () => {
    const next: CmsData = JSON.parse(JSON.stringify(data));
    if (tab === "gallery") next.gallery.push(g);
    if (tab === "videos") next.videos.push(v);
    if (tab === "story") next.story.push(s);
    if (tab === "invites") next.invitations.push({ label: "Lien", href: "#", iconName: "Mail" });
    if (tab === "stays") next.stays.push({ name: "Hôtel", address: "Adresse", link: "#" });
    if (tab === "agenda") next.agenda.push({ title: "Étape", info: "Détails" });
    if (tab === "menu") next.menu.push({ course: "Plat", details: "Détails" });
    setData(next);
    saveCms(next);
    setG({ src: "", alt: "" });
    setV({ title: "", url: "" });
    setS({ title: "", text: "" });
  };

  const removeAt = (collection: keyof CmsData, idx: number) => {
    const next: CmsData = JSON.parse(JSON.stringify(data));
    (next[collection] as unknown[]).splice(idx, 1);
    setData(next);
    saveCms(next);
  };

  const TabBtn: FC<{ name: typeof tab }> = ({ name }) => (
    <button onClick={()=>setTab(name)} className={`rounded-xl border px-3 py-1 ${tab===name?"bg-orange-600 text-black border-orange-600":"border-orange-800 hover:bg-orange-900/30"}`}>{name}</button>
  );

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl rounded-2xl border border-orange-700 bg-[#0b0a0d] text-orange-100 shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-orange-800">
          <div className="flex items-center gap-2"><Ghost className="h-5 w-5 text-orange-400"/> <b>Mode Admin</b></div>
          <button onClick={onClose} className="rounded-xl border border-orange-800 px-3 py-1 hover:bg-orange-900/40">Fermer</button>
        </div>
        <div className="px-4 pt-3 pb-4">
          <div className="mb-3 flex flex-wrap gap-2 text-sm items-center">
            {(["gallery","videos","story","invites","stays","agenda","menu"] as const).map(t => (
              <TabBtn key={t} name={t} />
            ))}
          </div>

          {/* Gallery */}
          {tab === "gallery" && (
            <div className="grid gap-3">
              <div className="grid gap-2 md:grid-cols-2">
                <input className="rounded-xl border border-orange-800 bg-transparent px-3 py-2" placeholder="URL de l'image" value={g.src} onChange={e=>setG({...g, src:e.target.value})}/>
                <input className="rounded-xl border border-orange-800 bg-transparent px-3 py-2" placeholder="Texte alternatif" value={g.alt} onChange={e=>setG({...g, alt:e.target.value})}/>
              </div>
              <button className="self-start inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-black" onClick={add}><Plus className="h-4 w-4"/>Ajouter</button>
              {data.gallery.length>0 && (
                <ul className="mt-2 divide-y divide-orange-900/60 rounded-xl border border-orange-900/60">
                  {data.gallery.map((x, idx) => (
                    <li key={idx} className="flex items-center justify-between px-3 py-2 text-sm">
                      <span className="truncate">{x.alt || x.src}</span>
                      <button onClick={()=>removeAt("gallery", idx)} className="inline-flex items-center gap-1 rounded-lg border border-orange-800 px-2 py-1 hover:bg-orange-900/40"><Trash2 className="h-4 w-4"/>Supprimer</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Videos */}
          {tab === "videos" && (
            <div className="grid gap-3">
              <div className="grid gap-2 md:grid-cols-2">
                <input className="rounded-xl border border-orange-800 bg-transparent px-3 py-2" placeholder="Titre" value={v.title} onChange={e=>setV({...v, title:e.target.value})}/>
                <input className="rounded-xl border border-orange-800 bg-transparent px-3 py-2" placeholder="URL (YouTube embed / Vimeo)" value={v.url} onChange={e=>setV({...v, url:e.target.value})}/>
              </div>
              <button className="self-start inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-black" onClick={add}><Plus className="h-4 w-4"/>Ajouter</button>
              {data.videos.length>0 && (
                <ul className="mt-2 divide-y divide-orange-900/60 rounded-xl border border-orange-900/60">
                  {data.videos.map((x, idx) => (
                    <li key={idx} className="flex items-center justify-between px-3 py-2 text-sm">
                      <span className="truncate">{x.title || x.url}</span>
                      <button onClick={()=>removeAt("videos", idx)} className="inline-flex items-center gap-1 rounded-lg border border-orange-800 px-2 py-1 hover:bg-orange-900/40"><Trash2 className="h-4 w-4"/>Supprimer</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Story */}
          {tab === "story" && (
            <div className="grid gap-3">
              <input className="rounded-xl border border-orange-800 bg-transparent px-3 py-2" placeholder="Titre" value={s.title} onChange={e=>setS({...s, title:e.target.value})}/>
              <textarea className="rounded-xl border border-orange-800 bg-transparent px-3 py-2" rows={3} placeholder="Texte" value={s.text} onChange={e=>setS({...s, text:e.target.value})}/>
              <button className="self-start inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-black" onClick={add}><Plus className="h-4 w-4"/>Ajouter</button>
              {data.story.length>0 && (
                <ul className="mt-2 divide-y divide-orange-900/60 rounded-xl border border-orange-900/60">
                  {data.story.map((x, idx) => (
                    <li key={idx} className="flex items-center justify-between px-3 py-2 text-sm">
                      <span className="truncate">{x.title}</span>
                      <button onClick={()=>removeAt("story", idx)} className="inline-flex items-center gap-1 rounded-lg border border-orange-800 px-2 py-1 hover:bg-orange-900/40"><Trash2 className="h-4 w-4"/>Supprimer</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <p className="mt-4 text-xs text-orange-300/70">Astuce: changements enregistrés localement (localStorage). Pour partager à tous, exportez le JSON et mettez-le dans <code>/data/cms.json</code>.</p>
        </div>
      </div>
    </div>
  );
};

// --- Main component ---------------------------------------------------------
export default function AshitoElenaSanctuaire() {
  const [isAudioOn, setIsAudioOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasAutoStarted = useRef(false);
  const [volume, setVolume] = useState(0.8);

  const [data, setData] = useState<CmsData>(defaultData);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    const loaded = loadCms();
    setData(loaded);
    (async () => {
      try {
        const res = await fetch(CMS_JSON_URL, { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          setData(prev => ({ ...prev, ...json }));
        }
      } catch {
        // Silently ignore fetch errors for the optional CMS data
      }
    })();
  }, []);

  const startWithFade = useCallback(async () => {
    const el = audioRef.current;
    if (!el || hasAutoStarted.current) return;
    try {
      await el.play();
      fadeInAudio(el, 2500, volume);
      hasAutoStarted.current = true;
      setIsAudioOn(true);
    } catch {
      // Autoplay can fail, so we silently ignore the error
    }
  }, [volume]);

  useEffect(() => {
    const handler = () => startWithFade();
    window.addEventListener('click', handler, { once: true });
    window.addEventListener('touchstart', handler, { once: true });
    window.addEventListener('keydown', handler, { once: true });
    window.addEventListener('scroll', handler, { once: true });
    return () => {
      window.removeEventListener('click', handler);
      window.removeEventListener('touchstart', handler);
      window.removeEventListener('keydown', handler);
      window.removeEventListener('scroll', handler);
    };
  }, [startWithFade]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = Math.max(0, Math.min(1, volume));
  }, [volume]);

  const goTo = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const soundtrack = { title: "Notre chanson", src: "/musique.mp3" };
  const iconFrom = (name: "Mail" | "CalendarDays" | "MapPin") => iconMap[name];

  const toggleAudio = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.volume = 0;
      await el.play();
      fadeInAudio(el, 2500, volume);
      setIsAudioOn(true);
    } else {
      await fadeOutAudio(el, 500);
      el.pause();
      setIsAudioOn(false);
      el.volume = volume;
    }
  };

  // --- UI -------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-[#150c1d] to-black text-orange-50">
      {/* Fog & bats decorations */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-48 bg-gradient-to-b from-black via-transparent to-transparent" aria-hidden />
      <Bats className="pointer-events-none absolute left-4 top-28 h-10 w-40 text-orange-500/30" />
      <Bats className="pointer-events-none absolute right-8 top-40 h-10 w-40 text-orange-500/20" />

      {/* Sticky Player */}
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-full border border-orange-800 bg-black/70 px-4 py-2 shadow-xl backdrop-blur">
        <Music2 className="h-5 w-5 text-orange-400" />
        <button onClick={toggleAudio} className="inline-flex items-center gap-2 rounded-full border border-orange-800 px-3 py-1 text-sm hover:bg-orange-900/40" aria-label={isAudioOn ? 'Mettre en pause la musique' : 'Lancer la musique'}>
          {isAudioOn ? (<><Pause className="h-4 w-4" /> Pause</>) : (<><Play className="h-4 w-4" /> Lecture</>)}
        </button>
        <label className="sr-only" htmlFor="volume">Volume</label>
        <input id="volume" type="range" min={0} max={100} defaultValue={Math.round(volume*100)} onChange={(e)=>setVolume(Number((e.target as HTMLInputElement).value)/100)} className="h-2 w-28 cursor-pointer appearance-none rounded-lg bg-orange-800/40" />
        <audio ref={audioRef} src={soundtrack.src} preload="none" onEnded={() => setIsAudioOn(false)} />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-orange-900/60 bg-black/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 text-orange-100">
          <a href="#accueil" className="font-serif text-xl font-semibold md:text-2xl flex items-center gap-2">
            <Moon className="h-5 w-5 text-orange-400" /> Ashito <span className="text-orange-500">&</span> Elena
          </a>
          <nav className="hidden gap-6 md:flex">
            <a href="#histoire" onClick={goTo('histoire')} className="hover:text-orange-400">Histoire</a>
            <a href="#galerie" className="hover:text-orange-400">Galerie</a>
            <a href="#videos" className="hover:text-orange-400">Vidéos</a>
            <a href="#invitations" className="hover:text-orange-400">Invitations</a>
            <a href="#stays" className="hover:text-orange-400">Hébergements</a>
            <a href="#agenda" className="hover:text-orange-400">Programme</a>
            <a href="#menu" className="hover:text-orange-400">Menu</a>
            <a href="#rsvp" className="hover:text-orange-400">RSVP</a>
          </nav>
          <div className="flex items-center gap-2">
            <a href="#rsvp" className="rounded-2xl bg-orange-600 px-4 py-2 text-black shadow-md hover:shadow-lg md:inline-block">RSVP</a>
            <a href="/admin/" target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-orange-800 px-4 py-2 text-orange-200 hover:bg-orange-900/40">CMS</a>
            <button onClick={()=>{ if (isAdmin) { setAdminOpen(true); } else { setLoginOpen(true); } }} className="inline-flex items-center gap-2 rounded-2xl border border-orange-800 px-4 py-2 text-orange-200 hover:bg-orange-900/40"><Shield className="h-4 w-4"/> Admin</button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="accueil" className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10" aria-hidden>
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-orange-800/30 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-purple-800/30 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-800 bg-black/60 px-3 py-1 text-sm">
              <Ghost className="h-4 w-4 text-orange-400" />
              Sanctuaire Halloween
            </div>
            <h1 className="mt-4 font-serif text-4xl leading-tight md:text-6xl text-orange-100">Ashito & Elena</h1>
            <p className="mt-4 text-base text-orange-200/80 md:text-lg">
              Bienvenue dans notre havre de souvenirs — ambiance citrouilles, bougies et clair de lune…
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href="#invitations" className="rounded-2xl bg-orange-600 px-5 py-3 text-black shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl">Voir les invitations</a>
              <a href="#histoire" onClick={goTo('histoire')} className="rounded-2xl border border-orange-800 px-5 py-3 transition hover:-translate-y-0.5 hover:shadow-md">Découvrir notre histoire</a>
            </div>
            <div className="mt-6 flex items-center gap-3 text-sm text-orange-200/80">
              <Pill>Lieu à définir</Pill>
              <Pill>Dress code: Halloween chic</Pill>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75 }} className="relative">
            <div className="aspect-[4/5] overflow-hidden rounded-3xl shadow-2xl ring-1 ring-orange-800/60 flex items-center justify-center bg-black/40">
              {data.gallery[0] ? (
                <img src={data.gallery[0].src} alt={data.gallery[0].alt} className="h-full w-full object-cover" loading="lazy" />
              ) : (
                <div className="p-6 text-center text-orange-200/70">Ajoutez une photo dans <b>Admin</b> ou via le <b>CMS</b></div>
              )}
            </div>
          </motion.div>
        </div>
        <div className="flex items-center justify-center pb-6 text-orange-500">
          <ChevronDown className="h-6 w-6 animate-bounce" aria-hidden />
        </div>
      </section>

      {/* Story */}
      <Section id="histoire" title="Notre histoire" subtitle="Écrivez votre texte librement." icon={Skull} backgroundImage={HISTOIRE_BG} fullHeight>
        <div className="mx-auto max-w-3xl rounded-3xl border border-orange-800/60 bg-black/60 backdrop-blur-md p-6 md:p-8 shadow-2xl">
          <div className="space-y-3 text-orange-100 leading-relaxed">
            <p>Ajoutez votre histoire personnelle ici — vous pouvez aussi créer des étapes en bas via le panneau Admin/CMS.</p>
          </div>
        </div>

        {/* Frise sans date */}
        <div className="mt-16">
          <ol className="relative border-s border-orange-800/60 pl-6 text-orange-100/90">
            {data.story.length === 0 && (
              <li className="ms-6 text-orange-200/70">Aucune étape pour l'instant. Ajoutez-en via Admin/CMS.</li>
            )}
            {data.story.map((step, i) => (
              <li key={i} className="mb-10 ms-6">
                <span className="absolute -start-3 flex h-6 w-6 items-center justify-center rounded-full border border-orange-800 bg-black/60">
                  <Heart className="h-3.5 w-3.5 text-orange-400" />
                </span>
                <h3 className="mt-1 text-xl font-semibold text-orange-100">{step.title}</h3>
                <p className="mt-1 text-orange-100/90">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Galerie */}
      <Section id="galerie" title="Galerie" subtitle="Instantanés au clair de lune." icon={Camera}>
        {data.gallery.length === 0 ? (
          <div className="rounded-2xl border border-orange-900/60 bg-black/40 p-6 text-orange-200/70">Aucune image pour le moment.</div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {data.gallery.map((img, idx) => (
              <motion.figure key={idx} className={`group relative overflow-hidden rounded-2xl shadow-lg ring-1 ring-orange-900/40 ${idx % 5 === 0 ? "col-span-2" : ""}`} whileHover={{ scale: 1.01 }}>
                <img src={img.src} alt={img.alt} className="h-full w-full object-cover" loading="lazy" />
                <figcaption className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-black/60 to-transparent p-3 text-sm text-orange-100 opacity-0 transition group-hover:opacity-100">{img.alt}</figcaption>
              </motion.figure>
            ))}
          </div>
        )}
      </Section>

      {/* Vidéos */}
      <Section id="videos" title="Vidéos" subtitle="Rires, regards, souvenirs en mouvement." icon={Video}>
        {data.videos.length === 0 ? (
          <div className="rounded-2xl border border-orange-900/60 bg-black/40 p-6 text-orange-200/70">Aucune vidéo pour le moment.</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {data.videos.map((v, i) => (
              <div key={i} className="overflow-hidden rounded-2xl shadow-xl ring-1 ring-orange-900/50">
                <div className="aspect-video">
                  <iframe className="h-full w-full" src={v.url} title={v.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-orange-100">
                  <p className="font-medium">{v.title}</p>
                  <a className="inline-flex items-center gap-1 text-sm underline" href={v.url} target="_blank" rel="noopener noreferrer">Ouvrir <ExternalLink className="h-3.5 w-3.5" /></a>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Invitations */}
      <Section id="invitations" title="Invitations" subtitle="Tous les liens pratiques pour nous rejoindre." icon={CalendarDays}>
        <div className="rounded-2xl border border-orange-900/60 bg-black/50 p-5 mb-6 text-sm text-orange-200/80">Utilisez le <b>CMS</b> pour éditer ces liens, ou le bouton <b>Admin</b> pour des tests rapides.</div>
        {data.invitations?.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {data.invitations.map((it, i) => {
              const Icon = iconFrom(it.iconName);
              return (
                <a key={i} href={it.href} className="group rounded-2xl border border-orange-900/60 bg-black/50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg" target={it.href.startsWith("http") ? "_blank" : undefined} rel={it.href.startsWith("http") ? "noopener noreferrer" : undefined}>
                  <div className="mb-4 inline-flex rounded-xl border border-orange-900/60 bg-black/50 p-3 text-orange-400"><Icon className="h-5 w-5" /></div>
                  <p className="font-medium text-orange-100 group-hover:text-orange-400">{it.label}</p>
                  <p className="mt-1 text-sm text-orange-200/70">Cliquez pour ouvrir le lien correspondant.</p>
                </a>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-orange-900/60 bg-black/40 p-6 text-orange-200/70">Aucun lien pour le moment.</div>
        )}
      </Section>

      {/* Hébergements */}
      <Section id="stays" title="Hébergements" subtitle="Suggestions d'hôtels, maisons d'hôtes et plans pratiques." icon={BedDouble}>
        <div className="rounded-2xl border border-orange-900/60 bg-black/40 p-6 text-orange-200/70">
          {data.stays.length === 0 ? (
            <>Aucune suggestion d'hébergement pour le moment.</>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {data.stays.map((h, i) => (
                <div key={i} className="rounded-2xl border border-orange-900/60 bg-black/50 p-5 shadow-sm">
                  <div className="mb-2 flex items-center gap-2 text-orange-100 font-medium"><Home className="h-4 w-4 text-orange-400"/> {h.name}</div>
                  <p className="text-sm text-orange-200/80">{h.address}</p>
                  {h.note && <p className="mt-1 text-sm text-orange-200/70">{h.note}</p>}
                  {h.link && <a href={h.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm underline">Ouvrir <ExternalLink className="h-3.5 w-3.5"/></a>}
                </div>
              ))}
            </div>
          )}
        </div>
      </Section>

      {/* Programme */}
      <Section id="agenda" title="Programme" subtitle="Remplissez librement vos étapes (aucune date imposée)." icon={Clock}>
        {data.agenda.length === 0 ? (
          <div className="rounded-2xl border border-orange-900/60 bg-black/40 p-6 text-orange-200/70">Aucune étape pour le moment.</div>
        ) : (
          <ol className="relative border-s border-orange-800/60 pl-6 text-orange-100/90">
            {data.agenda.map((a, i) => (
              <li key={i} className="mb-6 ms-6">
                <span className="absolute -start-3 flex h-6 w-6 items-center justify-center rounded-full border border-orange-800 bg-black/60">
                  <Clock className="h-3.5 w-3.5 text-orange-400" />
                </span>
                <h3 className="font-semibold text-orange-100">{a.title}</h3>
                <p className="text-orange-200/80">{a.info}</p>
              </li>
            ))}
          </ol>
        )}
      </Section>

      {/* Menu */}
      <Section id="menu" title="Menu" subtitle="Dites‑nous ce qui sera servi ✨" icon={Utensils}>
        {data.menu.length === 0 ? (
          <div className="rounded-2xl border border-orange-900/60 bg-black/40 p-6 text-orange-200/70">Aucun élément de menu pour le moment.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {data.menu.map((m, i) => (
              <div key={i} className="rounded-2xl border border-orange-900/60 bg-black/50 p-5 shadow-sm">
                <div className="font-semibold text-orange-100">{m.course}</div>
                <div className="text-orange-200/80">{m.details}</div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* RSVP (existant côté Netlify Forms) */}
      <Section id="rsvp" title="RSVP" subtitle="Dites‑nous si vous serez des nôtres !" icon={Mail}>
        <form name="rsvp" method="POST" data-netlify="true" className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-orange-900/60 bg-black/60 p-6 shadow-sm">
          <input type="hidden" name="form-name" value="rsvp" />
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm">Prénom & Nom</label>
              <input required name="name" className="mt-1 w-full rounded-xl border border-orange-900/60 bg-transparent px-3 py-2" placeholder="Ex: Elena Rossi" />
            </div>
            <div>
              <label className="text-sm">Email</label>
              <input required type="email" name="email" className="mt-1 w-full rounded-xl border border-orange-900/60 bg-transparent px-3 py-2" placeholder="vous@example.com" />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm">Nombre d'invités</label>
              <input type="number" min={1} max={8} name="guests" className="mt-1 w-full rounded-xl border border-orange-900/60 bg-transparent px-3 py-2" defaultValue={1} />
            </div>
            <div>
              <label className="text-sm">Présence</label>
              <select name="attending" className="mt-1 w-full rounded-xl border border-orange-900/60 bg-transparent px-3 py-2">
                <option value="yes">Je viens</option>
                <option value="no">Je ne peux pas</option>
                <option value="maybe">Peut‑être</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm">Régimes / Allergies</label>
            <input name="diet" className="mt-1 w-full rounded-xl border border-orange-900/60 bg-transparent px-3 py-2" placeholder="Végétarien, sans gluten, etc." />
          </div>
          <div>
            <label className="text-sm">Message</label>
            <textarea name="message" rows={4} className="mt-1 w-full rounded-xl border border-orange-900/60 bg-transparent px-3 py-2" placeholder="Un petit mot pour nous…" />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-orange-300/80">Fonctionne avec <b>Netlify Forms</b>. Sur GitHub Pages, utilisez Formspree.</p>
            <button type="submit" className="rounded-2xl bg-orange-600 px-5 py-2.5 text-black shadow-md hover:shadow-lg">Envoyer</button>
          </div>
        </form>
      </Section>

      {/* Footer */}
      <footer className="border-t border-orange-900/60 py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-orange-300">© {new Date().getFullYear()} Ashito & Elena — Tous droits réservés.</p>
            <div className="flex items-center gap-3 text-sm">
              <a href="#accueil" className="underline">Haut de page</a>
              <span aria-hidden>•</span>
              <a href="#rsvp" className="underline">RSVP</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Admin Login Modal */}
      {loginOpen && !isAdmin && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-orange-800 bg-[#0b0a0d] p-5 text-orange-100">
            <div className="mb-3 flex items-center gap-2 font-semibold"><Shield className="h-4 w-4 text-orange-400"/> Accès administrateur</div>
            <form onSubmit={(e)=>{e.preventDefault(); const input = (e.currentTarget.elements.namedItem('pass') as HTMLInputElement); if(input.value===ADMIN_PASS){ setIsAdmin(true); setLoginOpen(false); setAdminOpen(true);} else { input.value=''; alert('Mot de passe invalide'); }}}>
              <input name="pass" type="password" placeholder="Mot de passe" className="mb-3 w-full rounded-xl border border-orange-900/60 bg-transparent px-3 py-2" />
              <div className="flex items-center justify-end gap-2">
                <button type="button" onClick={()=>setLoginOpen(false)} className="rounded-xl border border-orange-800 px-3 py-1 hover:bg-orange-900/40">Annuler</button>
                <button type="submit" className="rounded-xl bg-orange-600 px-4 py-2 text-black">Entrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Panel mounted if authenticated */}
      {adminOpen && isAdmin && (
        <AdminPanel data={data} setData={(d)=>{ setData(d); saveCms(d); }} onClose={()=>setAdminOpen(false)} />
      )}

    </div>
  );
}

/* ============================================================================
🧪 Exemple de tests (Jest) pour les helpers audio

import { fadeInAudio, fadeOutAudio } from '../index';

function createMockAudio(): HTMLAudioElement {
  const audio = document.createElement('audio');
  Object.defineProperty(audio, 'volume', { value: 0, writable: true });
  return audio;
}

describe('audio helpers', () => {
  jest.useFakeTimers();

  test('fadeInAudio monte le volume jusqu’au target', () => {
    const el = createMockAudio();
    fadeInAudio(el, 1000, 0.6);
    jest.advanceTimersByTime(1000);
    expect(el.volume).toBeCloseTo(0.6, 2);
  });

  test('fadeOutAudio baisse le volume jusqu’à 0', async () => {
    const el = createMockAudio();
    (el as any).volume = 0.8;
    const p = fadeOutAudio(el, 800);
    jest.advanceTimersByTime(800);
    await p;
    expect(el.volume).toBeCloseTo(0, 3);
  });

  test('fadeInAudio borne le volume à 1 (cible > 1)', () => {
    const el = createMockAudio();
    fadeInAudio(el, 1000, 3);
    jest.advanceTimersByTime(1000);
    expect(el.volume).toBeCloseTo(1, 3);
  });

  test('fadeInAudio ne plante pas si el est null', () => {
    expect(() => fadeInAudio(null, 500, 0.5)).not.toThrow();
  });

  test('fadeOutAudio résout même si el est null', async () => {
    await expect(fadeOutAudio(null, 500)).resolves.toBeDefined();
  });
});

*/