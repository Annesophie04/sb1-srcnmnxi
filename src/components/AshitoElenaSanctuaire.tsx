import React, { useMemo, useState, useRef, type FC, type ReactNode, useCallback } from "react";
import { motion } from "framer-motion";
import { Heart, CalendarDays, MapPin, Camera, Video, Mail, ChevronDown, ExternalLink, Play, Pause, Music2, Utensils, Users } from "lucide-react";

/**
 * ----------------------------------------------------------------------------
 * Ashito & Elena — Sanctuaire du couple (React/TSX)
 *
 * ✅ Correctifs appliqués (résolution d'erreur TSX):
 *  - Suppression d'une fermeture </div> en trop dans le JSX principal.
 *  - Remplacement des attributs boolean HTML en JSX: `aria-hidden` → `aria-hidden={true}`.
 *  - Typage des composants Section & Pill pour TSX.
 *  - Lint mineur + accessibilité (aria-label, label for volume).
 *
 * 🧪 "Tests" / checklist manuel (à vérifier dans le navigateur):
 *  - La page compile sans erreur (TS/JSX) et s'affiche.
 *  - Le player lit /met en pause avec fade-in (~2.5s) et fade-out (~0.5s).
 *  - Le slider de volume contrôle le volume en direct.
 *  - Les sections (Histoire/Galerie/Vidéos/Invitations/RSVP) se chargent.
 *  - Les iframes vidéo s'affichent, les liens "Ouvrir" ouvrent en nouvel onglet.
 *  - Lien ICS/Maps/RSVP opérationnels (à remplacer par vos réels liens).
 * ----------------------------------------------------------------------------
 */

// --- Helper components ------------------------------------------------------
export type SectionProps = {
  id?: string;
  title: string;
  icon?: React.ElementType;
  children?: ReactNode;
  subtitle?: string;
};

const Section: FC<SectionProps> = ({ id, title, icon: Icon, children, subtitle }) => (
  <section id={id} className="scroll-mt-24 py-16 md:py-24">
    <div className="mx-auto max-w-6xl px-4">
      <div className="mb-10 flex items-center gap-4">
        {Icon && (
          <div className="rounded-2xl p-3 shadow-lg">
            <Icon className="h-7 w-7" aria-hidden={true} />
          </div>
        )}
        <div>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
          {subtitle && (
            <p className="mt-2 text-sm text-muted-foreground md:text-base">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </div>
  </section>
);

const Pill: FC<{ children: ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center rounded-full border px-3 py-1 text-sm">{children}</span>
);

// --- Main component ---------------------------------------------------------
export default function AshitoElenaSanctuaire() {
  const [isAudioOn, setIsAudioOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasAutoStarted = useRef(false);
  const [volume, setVolume] = useState(0.8);

  // Lance la musique après la première interaction + fondu d'entrée
  const fadeIn = useCallback((el: HTMLAudioElement | null, duration = 2500, target = volume) => {
    if (!el) return;
    const max = Math.max(0, Math.min(1, target));
    el.volume = 0;
    const steps = 20;
    const step = max / steps;
    const tick = duration / steps;
    const ramp = setInterval(() => {
      el.volume = Math.min(max, el.volume + step);
      if (el.volume >= max) clearInterval(ramp);
    }, tick);
  }, [volume]);

  const fadeOut = useCallback((el: HTMLAudioElement | null, duration = 800) => {
    if (!el) return Promise.resolve(null);
    return new Promise((resolve) => {
      const start = Math.max(0, Math.min(1, el.volume));
      const steps = 16;
      const step = start / steps;
      const tick = duration / steps;
      const ramp = setInterval(() => {
        el.volume = Math.max(0, el.volume - step);
        if (el.volume <= 0.001) { clearInterval(ramp); el.volume = 0; resolve(null); }
      }, tick);
    });
  }, []);

  const startWithFade = useCallback(async () => {
    const el = audioRef.current;
    if (!el || hasAutoStarted.current) return;
    try {
      await el.play();
      fadeIn(el, 2500, volume);
      hasAutoStarted.current = true;
      setIsAudioOn(true);
    } catch {
      // Si le navigateur bloque, on attend un autre geste utilisateur
    }
  }, [fadeIn, volume]);

  // === 🔧 CONTENU A PERSONNALISER ==========================================
  // Remplacez ces URLs par vos vraies photos, vidéos, musique et liens.
  const gallery = useMemo(
    () => [
      { src: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=1200&auto=format&fit=crop", alt: "Cérémonie au coucher du soleil" },
      { src: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1200&auto=format&fit=crop", alt: "Balade en forêt" },
      { src: "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=1200&auto=format&fit=crop", alt: "Rires complices" },
      { src: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1200&auto=format&fit=crop", alt: "Voyage à la mer" },
      { src: "https://images.unsplash.com/photo-1521119989659-a83eee488004?q=80&w=1200&auto=format&fit=crop", alt: "Instant volé" },
      { src: "https://images.unsplash.com/photo-1472653431158-6364773b2a56?q=80&w=1200&auto=format&fit=crop", alt: "Vue panoramique" },
    ],
    []
  );

  const videos = [
    { title: "Bande‑annonce du couple", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
    { title: "Demande en mariage", url: "https://player.vimeo.com/video/76979871?h=8272103f6e" },
  ];

  // Audio (MP3) – placez votre musique ici (hébergement perso, Dropbox direct link, Cloudinary, etc.)
  const soundtrack = {
    title: "Notre chanson",
    src: "/musique.mp3", // ← le fichier MP3 sera placé à la racine du déploiement Netlify
  };

  const invitations = [
    { label: "RSVP / Répondre à l'invitation", href: "#rsvp", icon: Mail },
    { label: "Ajouter au calendrier (ICS)", href: "#ics", icon: CalendarDays },
    { label: "Lieu de la cérémonie (Google Maps)", href: "https://maps.google.com/?q=48.8566,2.3522", icon: MapPin },
  ];

  const story = [
    { date: "2019", title: "Première rencontre", text: "Dans un café au coin d'une rue pavée — un sourire, deux cafés, et le temps s'est arrêté." },
    { date: "2020", title: "Les premiers voyages", text: "De Kyoto à Lisbonne, un carnet rempli de timbres, de photos et d'histoires." },
    { date: "2022", title: "Un chez‑nous", text: "Un appartement baigné de plantes, de livres, et de playlists partagées." },
    { date: "2024", title: "La demande", text: "Au sommet d'une colline dorée par le soleil : oui, mille fois oui." },
  ];
  // ========================================================================

  const toggleAudio = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.volume = 0;
      await el.play();
      fadeIn(el, 2500, volume);
      setIsAudioOn(true);
    } else {
      await fadeOut(el, 500);
      el.pause();
      setIsAudioOn(false);
      // rétablit le volume de consigne pour la prochaine lecture
      el.volume = volume;
    }
  };

  React.useEffect(() => {
    // Déclenchement après la 1ère interaction (clic, toucher, scroll, touche)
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

  // Applique les changements de volume en direct
  React.useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = Math.max(0, Math.min(1, volume));
  }, [volume]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-rose-50 text-gray-900">
      {/* Sticky Player */}
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-full border bg-white/80 px-4 py-2 shadow-xl backdrop-blur">
        <Music2 className="h-5 w-5" />
        <button onClick={toggleAudio} className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm hover:bg-rose-50" aria-label={isAudioOn ? 'Mettre en pause la musique' : 'Lancer la musique'}>
          {isAudioOn ? (<><Pause className="h-4 w-4" /> Pause</>) : (<><Play className="h-4 w-4" /> Lecture</>)}
        </button>
        <label className="sr-only" htmlFor="volume">Volume</label>
        <input id="volume" type="range" min={0} max={100} value={Math.round(volume*100)} onChange={(e)=>setVolume(Number((e.target as HTMLInputElement).value)/100)} className="h-2 w-28 cursor-pointer appearance-none rounded-lg bg-gray-200" />
        <audio ref={audioRef} src={soundtrack.src} preload="none" onEnded={() => setIsAudioOn(false)} />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <a href="#accueil" className="font-serif text-xl font-semibold md:text-2xl">
            Ashito <span className="text-rose-600">&</span> Elena
          </a>
          <nav className="hidden gap-6 md:flex">
            <a href="#histoire" className="hover:text-rose-600">Histoire</a>
            <a href="#galerie" className="hover:text-rose-600">Galerie</a>
            <a href="#videos" className="hover:text-rose-600">Vidéos</a>
            <a href="#invitations" className="hover:text-rose-600">Invitations</a>
            <a href="#rsvp" className="hover:text-rose-600">RSVP</a>
          </nav>
          <a href="#rsvp" className="rounded-2xl bg-rose-600 px-4 py-2 text-white shadow-md hover:shadow-lg md:inline-block">
            RSVP
          </a>
        </div>
      </header>

      {/* Hero */}
      <section id="accueil" className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-30" aria-hidden={true}>
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-rose-200 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-rose-300 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm">
              <Heart className="h-4 w-4" />
              Sanctuaire du couple
            </div>
            <h1 className="mt-4 font-serif text-4xl leading-tight md:text-6xl">Ashito & Elena</h1>
            <p className="mt-4 text-base text-gray-600 md:text-lg">
              Bienvenue dans notre havre de souvenirs — une porte ouverte sur nos photos, nos vidéos, et l'invitation à célébrer notre union.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href="#invitations" className="rounded-2xl bg-rose-600 px-5 py-3 text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl">Voir les invitations</a>
              <a href="#histoire" className="rounded-2xl border px-5 py-3 transition hover:-translate-y-0.5 hover:shadow-md">Découvrir notre histoire</a>
            </div>
            <div className="mt-6 flex items-center gap-3 text-sm text-gray-600">
              <Pill>Samedi • 12 juillet 2026</Pill>
              <Pill>Kyoto, JP → Paris, FR</Pill>
              <Pill>Cérémonie & Réception</Pill>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75 }} className="relative">
            <div className="aspect-[4/5] overflow-hidden rounded-3xl shadow-2xl">
              <img src={gallery[1].src} alt={gallery[1].alt} className="h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="pointer-events-none absolute -bottom-6 -left-6 hidden h-28 w-28 rotate-12 rounded-2xl bg-rose-100 md:block" />
            <div className="pointer-events-none absolute -top-6 -right-3 hidden h-24 w-24 -rotate-12 rounded-2xl bg-rose-100 md:block" />
          </motion.div>
        </div>
        <div className="flex items-center justify-center pb-6 text-gray-500">
          <ChevronDown className="h-6 w-6 animate-bounce" aria-hidden={true} />
        </div>
      </section>

      {/* Story */}
      <Section id="histoire" title="Notre histoire" subtitle="Des débuts timides aux promesses éternelles." icon={Camera}>
        <ol className="relative border-s pl-6">
          {story.map((step, i) => (
            <li key={i} className="mb-10 ms-6">
              <span className="absolute -start-3 flex h-6 w-6 items-center justify-center rounded-full border bg-white">
                <Heart className="h-3.5 w-3.5" />
              </span>
              <time className="text-xs uppercase tracking-wide text-rose-600">{step.date}</time>
              <h3 className="mt-1 text-xl font-semibold">{step.title}</h3>
              <p className="mt-1 text-gray-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Gallery */}
      <Section id="galerie" title="Galerie" subtitle="Quelques instants qui nous tiennent à cœur." icon={Camera}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {gallery.map((img, idx) => (
            <motion.figure key={idx} className={`group relative overflow-hidden rounded-2xl shadow-lg ${idx % 5 === 0 ? "col-span-2" : ""}`} whileHover={{ scale: 1.01 }}>
              <img src={img.src} alt={img.alt} className="h-full w-full object-cover" loading="lazy" />
              <figcaption className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-black/40 to-transparent p-3 text-sm text-white opacity-0 transition group-hover:opacity-100">{img.alt}</figcaption>
            </motion.figure>
          ))}
        </div>
      </Section>

      {/* Videos */}
      <Section id="videos" title="Vidéos" subtitle="Rires, regards, souvenirs en mouvement." icon={Video}>
        <div className="grid gap-6 md:grid-cols-2">
          {videos.map((v, i) => (
            <div key={i} className="overflow-hidden rounded-2xl shadow-xl">
              <div className="aspect-video">
                <iframe className="h-full w-full" src={v.url} title={v.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <p className="font-medium">{v.title}</p>
                <a className="inline-flex items-center gap-1 text-sm underline" href={v.url} target="_blank" rel="noreferrer">Ouvrir <ExternalLink className="h-3.5 w-3.5" /></a>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Invitations */}
      <Section id="invitations" title="Invitations" subtitle="Tous les liens pratiques pour nous rejoindre." icon={CalendarDays}>
        <div className="grid gap-4 md:grid-cols-3">
          {invitations.map((it, i) => (
            <a key={i} href={it.href} className="group rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg" target={it.href.startsWith("http") ? "_blank" : undefined} rel={it.href.startsWith("http") ? "noreferrer" : undefined}>
              <div className="mb-4 inline-flex rounded-xl border p-3"><it.icon className="h-5 w-5" /></div>
              <p className="font-medium group-hover:text-rose-600">{it.label}</p>
              <p className="mt-1 text-sm text-gray-600">Cliquez pour ouvrir le lien correspondant.</p>
            </a>
          ))}
        </div>
        <div className="mt-8 rounded-2xl bg-rose-50 p-5">
          <p className="text-sm text-gray-700">Astuce: remplacez les URLs par vos liens réels (formulaire RSVP, fichier .ics, Google Maps, hébergeur de médias).
          </p>
        </div>
      </Section>

      {/* RSVP (formulaire sans Google Forms) */}
      <Section id="rsvp" title="RSVP" subtitle="Dites‑nous si vous serez des nôtres !" icon={Mail}>
        <form name="rsvp" method="POST" data-netlify="true" className="mx-auto max-w-2xl space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
          <input type="hidden" name="form-name" value="rsvp" />
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm">Prénom & Nom</label>
              <input required name="name" className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="Ex: Elena Rossi" />
            </div>
            <div>
              <label className="text-sm">Email</label>
              <input required type="email" name="email" className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="vous@example.com" />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm flex items-center gap-2"><Users className="h-4 w-4" />Nombre d'invités</label>
              <input type="number" min={1} max={8} name="guests" className="mt-1 w-full rounded-xl border px-3 py-2" defaultValue={1} />
            </div>
            <div>
              <label className="text-sm">Présence</label>
              <select name="attending" className="mt-1 w-full rounded-xl border px-3 py-2">
                <option value="yes">Je viens</option>
                <option value="no">Je ne peux pas</option>
                <option value="maybe">Peut‑être</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm flex items-center gap-2"><Utensils className="h-4 w-4" />Régimes / Allergies</label>
            <input name="diet" className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="Végétarien, sans gluten, etc." />
          </div>
          <div>
            <label className="text-sm">Message</label>
            <textarea name="message" rows={4} className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="Un petit mot pour nous…" />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">Fonctionne avec <b>Netlify Forms</b>. Sur GitHub Pages, utilisez Formspree (remplacez l'attribut <code>data-netlify</code> par <code>action="https://formspree.io/f/XXXXX"</code>).</p>
            <button type="submit" className="rounded-2xl bg-rose-600 px-5 py-2.5 text-white shadow-md hover:shadow-lg">Envoyer</button>
          </div>
        </form>
      </Section>

      {/* Footer */}
      <footer className="border-t py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-gray-600">© {new Date().getFullYear()} Ashito & Elena — Tous droits réservés.</p>
            <div className="flex items-center gap-3 text-sm">
              <a href="#accueil" className="underline">Haut de page</a>
              <span aria-hidden={true}>•</span>
              <a href="#rsvp" className="underline">RSVP</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}