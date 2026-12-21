import { type FormEvent, type ReactNode, useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, CalendarDays,
  Check, ChevronDown, Compass, Heart, Leaf, MapPin, Menu, Pencil,
  Plus, Search, ShieldCheck, Sparkles, Star, Trash2, Upload, Users, X,
} from "lucide-react";
import { apiRequest, apiUpload } from "./api";

type Destination = {
  name: string;
  area: string;
  category: string;
  image: string;
  imageNote?: string;
  description: string;
  lat: number;
  lng: number;
  featured?: boolean;
};

type Package = {
  id: number;
  name: string;
  type: string;
  days: number;
  priceEtb: number;
  priceUsd: number;
  image: string;
  rating: string;
  description: string;
  destinations: string[];
};

type Testimonial = {
  id: number;
  travelerName: string;
  travelerImage: string;
  experienceName: string;
  testimonialText: string;
  isPublished?: boolean;
};

const destinations: Destination[] = [
  {
    name: "Lake Chamo",
    area: "Arba Minch",
    category: "Lakes & rivers",
    image: "/images/destinations/lake-chamo.jpg",
    description: "A broad Rift Valley lake framed by distant hills and a quiet shoreline.",
    lat: 5.85, lng: 37.58, featured: true,
  },
  {
    name: "Lake Abaya",
    area: "Arba Minch & Dorze",
    category: "Lakes & rivers",
    image: "/images/destinations/lake-abaya.jpg",
    description: "The broad Rift Valley lake seen from the highlands above, with wide open views toward its shores.",
    lat: 6.20, lng: 37.83, featured: true,
  },
  {
    name: "Dorze Village",
    area: "Chencha Highlands",
    category: "Culture & heritage",
    image: "/images/destinations/dorze-highlands.jpg",
    description: "Visit the Dorze highlands for distinctive traditional architecture, weaving, and community life.",
    lat: 6.17, lng: 37.54, featured: true,
  },
  {
    name: "Forty Springs",
    area: "Arba Minch",
    category: "Lakes & rivers",
    image: "/images/destinations/forest-pool-crop.jpg",
    imageNote: "Cropped pool photo from Arba Minch forest; not the full Forty Springs site",
    description: "A green, water-rich corner of Arba Minch. The photo shows a natural pool in the city's forest area, not the complete Forty Springs site.",
    lat: 6.03, lng: 37.55, featured: true,
  },
  {
    name: "Arba Minch Natural Forest",
    area: "Arba Minch",
    category: "Nature & wildlife",
    image: "/images/destinations/forest-pool-crop.jpg",
    imageNote: "Cropped pool photo from Arba Minch forest",
    description: "Explore the green natural areas around Arba Minch. This photo shows a natural pool in the city's forest.",
    lat: 6.02, lng: 37.54,
  },
  {
    name: "Dorso Waterfall",
    area: "Gamo Highlands",
    category: "Waterfalls & nature",
    image: "/images/destinations/ethiopia-waterfall-reference.jpg",
    imageNote: "Reference photo: Gur Waterfalls near Debre Libanos, not Dorso",
    description: "A waterfall destination named in the Gamo highlands. The available photo is of Gur Waterfalls near Debre Libanos and is shown only as an Ethiopian waterfall reference, not as Dorso.",
    lat: 6.20, lng: 37.60,
  },
  {
    name: "Gamo Dubusha",
    area: "Gamo Zone",
    category: "Culture & heritage",
    image: "/images/destinations/dorze-highlands.jpg",
    imageNote: "Dorze cultural context photo; not a Dubusha gathering",
    description: "Traditional Gamo communal gathering places are known as Dubusha. This image shows Dorze architecture and is cultural context, not a photograph of a Dubusha.",
    lat: 6.10, lng: 37.55,
  },
  {
    name: "Nech Sar National Park",
    area: "Arba Minch",
    category: "Nature & wildlife",
    image: "/images/destinations/nech-sar.jpg",
    description: "A protected landscape between the lakes, known for open grassland and wildlife.",
    lat: 5.93, lng: 37.57, featured: true,
  },
  {
    name: "Konso Cultural Landscape",
    area: "Konso",
    category: "Culture & heritage",
    image: "/images/destinations/konso-terraces.jpg",
    description: "A UNESCO-listed cultural landscape shaped by generations of terraced farming and settlement.",
    lat: 5.34, lng: 37.44, featured: true,
  },
  {
    name: "Konso New York (Gesergiyo)",
    area: "Konso",
    category: "Mountains & landscapes",
    image: "/images/destinations/konso-new-york.jpg",
    description: "Distinctive eroded rock formations near Konso, locally known as New York.",
    lat: 5.30, lng: 37.40,
  },
  {
    name: "Arba Minch Crocodile Ranch",
    area: "Arba Minch",
    category: "Wildlife",
    image: "/images/destinations/lake-chamo-crocodile.jpg",
    imageNote: "Crocodile photographed at Lake Chamo; not inside the ranch",
    description: "A crocodile-focused stop in Arba Minch. The available image shows a crocodile and pelicans at Lake Chamo, not inside the ranch.",
    lat: 6.03, lng: 37.55,
  },
  {
    name: "Chencha",
    area: "Gamo Zone",
    category: "Mountains & landscapes",
    image: "/images/destinations/chencha.jpg",
    description: "Cool highland air, rolling green slopes, and welcoming village life.",
    lat: 6.25, lng: 37.57,
  },
  {
    name: "Arba Minch",
    area: "Gamo Zone",
    category: "Town & culture",
    image: "/images/destinations/arba-minch.jpg",
    description: "A lively lakeside town and a natural starting point for exploring the region.",
    lat: 6.03, lng: 37.55,
  },
];

const packages: Package[] = [
  {
    id: 1,
    name: "Dorze Culture & Highlands",
    type: "Culture",
    days: 2,
    priceEtb: 29436,
    priceUsd: 180,
    image: "/images/destinations/dorze-highlands.jpg",
    rating: "4.9",
    description: "Meet the highlands through local stories, weaving traditions, and beautiful trails.",
    destinations: ["Dorze Village", "Chencha"],
  },
  {
    id: 2,
    name: "Lake Chamo by Boat",
    type: "Nature",
    days: 1,
    priceEtb: 15535,
    priceUsd: 95,
    image: "/images/destinations/lake-chamo.jpg",
    rating: "4.8",
    description: "Spend a day beside the water and take in the scale of the Rift Valley lakes.",
    destinations: ["Lake Chamo", "Arba Minch"],
  },
  {
    id: 3,
    name: "Omo Nature & Heritage",
    type: "Discovery",
    days: 4,
    priceEtb: 68683,
    priceUsd: 420,
    image: "/images/destinations/nech-sar.jpg",
    rating: "5.0",
    description: "A considered journey through the region's lakes, highlands, and living culture.",
    destinations: ["Nech Sar National Park", "Dorze Village", "Lake Chamo"],
  },
];

const imageUrl = (path: string, _width?: number) => path;

const markerIcon = new L.DivIcon({
  className: "map-pin",
  html: '<span class="map-pin-dot"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function App() {
  const [page, setPage] = useState("Home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All places");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [toast, setToast] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState<{ full_name: string; email: string; role: string } | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [testimonialsError, setTestimonialsError] = useState("");

  const refreshTestimonials = async () => {
    try {
      const result = await apiRequest<{ testimonials: Testimonial[] }>("/api/testimonials");
      setTestimonials(result.testimonials);
      setTestimonialsError("");
    } catch (error) {
      setTestimonialsError(error instanceof Error ? error.message : "Could not load testimonials.");
    }
  };

  useEffect(() => {
    void refreshTestimonials();
  }, []);

  const filteredDestinations = useMemo(() => destinations.filter((item) => {
    const matchesQuery = `${item.name} ${item.area} ${item.category}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "All places" || item.category === category;
    return matchesQuery && matchesCategory;
  }), [category, query]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const goTo = (nextPage: string) => {
    setPage(nextPage);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleFavorite = (name: string) => {
    setFavorites((current) => current.includes(name)
      ? current.filter((item) => item !== name)
      : [...current, name]);
    notify(favorites.includes(name) ? "Removed from your saved places" : "Saved to your favorites");
  };

  const nav = ["Home", "Destinations", "Experiences", "Explore map", "Our story", "Contact"];

  return (
    <div className="app-shell">
      <header className="site-header">
        <button className="brand" onClick={() => goTo("Home")} aria-label="Omo Tour home">
          <img className="brand-logo" src="/images/omo-logo.png" alt="" />
          <span className="brand-copy"><strong>Omo Tour</strong><small>SOUTHERN ETHIOPIA</small></span>
        </button>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          {nav.map((item) => (
            <button key={item} className={page === item ? "nav-link active" : "nav-link"} onClick={() => goTo(item)}>
              {item}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-btn search-action" onClick={() => { goTo("Destinations"); window.setTimeout(() => document.getElementById("destination-search")?.focus(), 0); }} aria-label="Search">
            <Search size={18} />
          </button>
          <button className="login-link" onClick={() => setShowLogin(true)}>{user ? user.full_name.split(" ")[0] : "Log in"}</button>
          <button className="button button-dark header-cta" onClick={() => setSelectedPackage(packages[0])}>
            Plan your trip <ArrowUpRight size={16} />
          </button>
        </div>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      <main>
        {page === "Home" && (
          <>
            <section className="hero">
              <img className="hero-image" src={imageUrl("/images/hero/arba-minch-green-lake-panorama.jpg")} alt="Green hills and Lake Chamo viewed from Arba Minch" />
              <div className="hero-wash" />
              <div className="hero-content">
                <div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> A DIFFERENT SIDE OF SOUTHERN ETHIOPIA</div>
                <h1>Find your way<br />to <em>wonder.</em></h1>
                <p>Where highland mornings meet the stillness of the lakes.<br className="desktop-break" /> Discover the landscapes and cultures of the Omo region.</p>
                <div className="hero-actions">
                  <button className="button button-gold" onClick={() => goTo("Destinations")}>Explore destinations <ArrowRight size={17} /></button>
                  <button className="button button-outline-light" onClick={() => goTo("Experiences")}><span className="play-icon">▶</span> Discover experiences</button>
                </div>
              </div>
              <div className="hero-note"><span className="note-rule" /><span>THE SOUTHERN HIGHLANDS<br /><b>6° N &nbsp; 37° E</b></span></div>
              <div className="hero-bottom">
                <button className="scroll-cue" onClick={() => document.getElementById("intro")?.scrollIntoView({ behavior: "smooth" })}>SCROLL TO EXPLORE <ArrowDown size={14} /></button>
              </div>
            </section>

            <section className="intro-section section-wrap" id="intro">
              <div className="intro-kicker"><span className="eyebrow-line dark-line" /> A PLACE THAT STAYS WITH YOU</div>
              <div className="intro-grid">
                <h2>Some places are<br />more than a <em>destination.</em></h2>
                <div className="intro-copy">
                  <p>In Gamo, the landscape tells a story. High above the lakes, communities have shaped a way of life that feels both timeless and warmly present.</p>
                  <button className="text-link" onClick={() => goTo("Our story")}>A little about Gamo <ArrowUpRight size={16} /></button>
                </div>
              </div>
              <div className="trust-row">
                <div className="trust-item"><span className="trust-icon"><Leaf size={17} /></span><span><b>Travel thoughtfully</b><small>Local-first, always</small></span></div>
                <div className="trust-item"><span className="trust-icon"><Compass size={17} /></span><span><b>Go beyond the usual</b><small>Places with a point of view</small></span></div>
                <div className="trust-item"><span className="trust-icon"><ShieldCheck size={17} /></span><span><b>Feel in good hands</b><small>People who know the way</small></span></div>
              </div>
            </section>

            <section className="destination-section">
              <div className="section-wrap">
                <SectionHeading eyebrow="OMO TOUR DESTINATIONS" title={<>A little <em>wilder.</em><br />A lot more wonderful.</>} action="All destinations" onAction={() => goTo("Destinations")} />
                <div className="destination-grid">
                  {destinations.slice(0, 3).map((destination, index) => (
                    <DestinationCard key={destination.name} item={destination} index={index} saved={favorites.includes(destination.name)} onSave={() => toggleFavorite(destination.name)} onOpen={() => setSelectedDestination(destination)} />
                  ))}
                </div>
              </div>
            </section>

            <section className="experience-section section-wrap">
              <SectionHeading eyebrow="MADE FOR THE MOMENT" title={<>Go at your own <em>pace.</em></>} action="See all experiences" onAction={() => goTo("Experiences")} />
              <div className="package-grid">
                {packages.map((item) => <PackageCard key={item.name} item={item} onBook={() => setSelectedPackage(item)} />)}
              </div>
              <p className="pricing-note">Birr prices are indicative conversions at ETB 163.53 per US dollar (Xe mid-market rate, Dec 17, 2026); exchange rates may change.</p>
            </section>

            <section className="quote-band">
              <img src={imageUrl("/images/destinations/chencha.jpg")} alt="Village of Chencha in Ethiopia" />
              <div className="quote-overlay" />
              <div className="quote-content"><span className="quote-mark">“</span><p>The best journeys don't just show you somewhere new.<br />They help you see the world a little differently.</p><span className="quote-byline">THE GAMO WAY</span></div>
              <button className="quote-button" onClick={() => goTo("Our story")}>Our story <ArrowUpRight size={16} /></button>
            </section>

            <section className="map-preview section-wrap">
              <div className="map-copy">
                <div className="eyebrow"><span className="eyebrow-line dark-line" /> YOUR NEXT PIN ON THE MAP</div>
                <h2>Closer than<br />you <em>think.</em></h2>
                <p>Follow the road from the lakes to the highlands. Find the places, then find your own way between them.</p>
                <button className="button button-dark" onClick={() => goTo("Explore map")}>Explore the map <ArrowRight size={16} /></button>
              </div>
              <div className="map-window"><TourismMap markers={destinations.slice(0, 4)} /><span className="map-tag"><span /> SOUTHERN ETHIOPIA</span></div>
            </section>

            <section className="closing-cta">
              <div className="cta-inner">
                <div><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> YOUR KIND OF JOURNEY</div><h2>There's a place<br />here <em>for you.</em></h2></div>
                <div className="cta-side"><p>A quiet escape, a cultural deep dive, or a little of both. Let's make it yours.</p><button className="button button-gold" onClick={() => setSelectedPackage(packages[2])}>Start planning <ArrowRight size={16} /></button></div>
              </div>
            </section>
          </>
        )}

        {page === "Destinations" && (
          <section className="listing-page section-wrap">
            <div className="page-heading"><div className="eyebrow"><span className="eyebrow-line dark-line" /> OMO TOUR DESTINATIONS</div><h1>Places to <em>get lost.</em></h1><p>Explore the lakes, highlands, forests, waterfalls, and cultural heritage of Arba Minch, Gamo, and Konso.</p></div>
            <div className="filter-bar">
              <label className="search-field"><Search size={18} /><input id="destination-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search places or areas" /><kbd>⌘ K</kbd></label>
              <div className="category-select"><Compass size={16} /><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category"><option>All places</option>{Array.from(new Set(destinations.map((item) => item.category))).map((value) => <option key={value}>{value}</option>)}</select><ChevronDown size={15} /></div>
              <span className="result-count">{filteredDestinations.length} places</span>
            </div>
            <div className="destination-grid listing-grid">{filteredDestinations.map((destination, index) => <DestinationCard key={destination.name} item={destination} index={index} saved={favorites.includes(destination.name)} onSave={() => toggleFavorite(destination.name)} onOpen={() => setSelectedDestination(destination)} />)}</div>
            {filteredDestinations.length === 0 && <div className="empty-state"><Search size={24} /><h3>No places found</h3><p>Try a different search or category.</p><button className="text-link" onClick={() => { setQuery(""); setCategory("All places"); }}>Clear filters <X size={15} /></button></div>}
            <p className="data-note">Destination information is a starting point for exploration. Please confirm local access and travel details before your visit.</p>
          </section>
        )}

        {page === "Experiences" && (
          <section className="listing-page section-wrap">
            <div className="page-heading"><div className="eyebrow"><span className="eyebrow-line dark-line" /> EXPERIENCES WITH MEANING</div><h1>Find your <em>kind of journey.</em></h1><p>Thoughtful ways to see the region, each with room to make it your own.</p></div>
            <div className="package-grid listing-packages">{packages.map((item) => <PackageCard key={item.name} item={item} onBook={() => setSelectedPackage(item)} />)}</div>
            <p className="pricing-note">Birr prices are indicative conversions at ETB 163.53 per US dollar (Xe mid-market rate, Dec 17, 2026); exchange rates may change.</p>
          </section>
        )}

        {page === "Explore map" && (
          <section className="map-page section-wrap">
            <div className="page-heading"><div className="eyebrow"><span className="eyebrow-line dark-line" /> TAKE THE SCENIC ROUTE</div><h1>Southern Ethiopia, at a <em>glance.</em></h1><p>Get a feel for the landscapes, landmarks, and communities we feature.</p></div>
            <div className="large-map"><TourismMap markers={destinations} /></div>
            <div className="map-legend">{destinations.map((item) => <button key={item.name} onClick={() => { setQuery(item.name); goTo("Destinations"); }}><span className="legend-dot" />{item.name}<ArrowUpRight size={14} /></button>)}</div>
                  <p className="data-note">Map pins are approximate regional markers. Confirm exact locations, routes, and access conditions with local contacts before travel.</p>
          </section>
        )}

        {page === "Our story" && <StoryPage testimonials={testimonials} testimonialsError={testimonialsError} onRetry={() => void refreshTestimonials()} onExplore={() => goTo("Destinations")} />}

        {page === "Contact" && <ContactPage onSubmit={async (message) => {
          await apiRequest("/api/contact", "POST", message);
          notify("Your message has been sent. Thank you for getting in touch.");
        }} />}

        {page === "Admin" && <AdminConsole user={user} onNavigate={goTo} onRequireLogin={() => setShowLogin(true)} onUserUpdated={setUser} onTestimonialsChanged={() => void refreshTestimonials()} />}
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand"><button className="brand brand-light" onClick={() => goTo("Home")}><img className="brand-logo" src="/images/omo-logo.png" alt="" /><span className="brand-copy"><strong>Omo Tour</strong><small>SOUTHERN ETHIOPIA</small></span></button><p>Find your way to wonder.<br />Travel with a little more meaning.</p></div>
          <div className="footer-links"><span>FIND YOUR WAY</span>{["Destinations", "Experiences", "Explore map", "Our story"].map((item) => <button key={item} onClick={() => goTo(item)}>{item}</button>)}</div>
          <div className="footer-links"><span>GET IN TOUCH</span><button onClick={() => goTo("Contact")}>Contact us</button><button onClick={() => setShowLogin(true)}>Your account</button><button onClick={() => goTo("Admin")}>Admin preview</button></div>
          <div className="footer-news"><span>A NOTE FROM GAMO</span><p>Small stories, thoughtful journeys, and a reason to take the long way.</p><button onClick={() => notify("Thanks for your interest. Newsletter sign-up is coming soon.")}>Stay in the know <ArrowRight size={15} /></button></div>
        </div>
        <div className="footer-bottom"><span>© 2026 OMO TOUR</span><button onClick={() => notify("Privacy information will be added before launch.")}>Privacy & terms</button></div>
      </footer>

      {selectedPackage && <BookingModal item={selectedPackage} onClose={() => setSelectedPackage(null)} onSubmit={async (date, people) => {
        if (!user) {
          setSelectedPackage(null);
          notify("Sign in to send a booking request.");
          setShowLogin(true);
          return;
        }
        try {
          await apiRequest("/api/bookings", "POST", { packageId: selectedPackage.id, tourDate: date, visitorCount: people });
          setSelectedPackage(null);
          notify("Your booking request has been sent.");
        } catch (error) {
          notify(error instanceof Error ? error.message : "Could not submit the booking request.");
        }
      }} />}
      {selectedDestination && <DestinationModal item={selectedDestination} saved={favorites.includes(selectedDestination.name)} onClose={() => setSelectedDestination(null)} onSave={() => toggleFavorite(selectedDestination.name)} onMap={() => { setSelectedDestination(null); goTo("Explore map"); }} onShare={() => {
        const url = `${window.location.origin}/?place=${encodeURIComponent(selectedDestination.name)}`;
        if (navigator.share) {
          void navigator.share({ title: `${selectedDestination.name} · Omo Tour`, text: selectedDestination.description, url })
            .then(() => notify("Destination shared."))
            .catch((error: unknown) => { if (error instanceof Error && error.name !== "AbortError") notify("Could not share this destination."); });
        } else if (navigator.clipboard) {
          void navigator.clipboard.writeText(url).then(() => notify("Link copied to clipboard."))
            .catch(() => notify("Could not copy the destination link."));
        } else {
          notify("Sharing is not available in this browser.");
        }
      }} />}
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} onSubmit={async (credentials) => {
        try {
          const result = await apiRequest<{ user: { full_name: string; email: string; role: string } }>("/api/auth/login", "POST", credentials);
          setUser(result.user);
          setShowLogin(false);
          notify(`Welcome back, ${result.user.full_name.split(" ")[0]}.`);
        } catch (error) {
          throw error;
        }
      }} onRegister={async (details) => {
        const result = await apiRequest<{ user: { full_name: string; email: string; role: string } }>("/api/auth/register", "POST", details);
        setUser(result.user);
        setShowLogin(false);
        notify("Your visitor account is ready.");
      }} />}
      {toast && <div className="toast"><span className="toast-check"><Check size={14} /></span>{toast}</div>}
      <button className="admin-shortcut" onClick={() => goTo("Admin")} title="Admin dashboard preview"><ShieldCheck size={16} /></button>
    </div>
  );
}

function SectionHeading({ eyebrow, title, action, onAction }: { eyebrow: string; title: ReactNode; action: string; onAction: () => void }) {
  return <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line dark-line" /> {eyebrow}</div><h2>{title}</h2></div><button className="text-link heading-link" onClick={onAction}>{action} <ArrowRight size={16} /></button></div>;
}

function DestinationCard({ item, index, saved, onSave, onOpen }: { item: Destination; index: number; saved: boolean; onSave: () => void; onOpen: () => void }) {
  return (
    <article className={`destination-card destination-card-${index}`}>
      <button className="card-image-button" onClick={onOpen} aria-label={`Explore ${item.name}`}><img src={imageUrl(item.image)} alt={`${item.name}, ${item.area}, Ethiopia`} loading="lazy" /><span className="image-category">{item.category}</span><span className="card-arrow"><ArrowUpRight size={17} /></span></button>
      <button className={`save-button ${saved ? "saved" : ""}`} onClick={onSave} aria-label={saved ? `Remove ${item.name} from favorites` : `Save ${item.name}`}><Heart size={17} fill={saved ? "currentColor" : "none"} /></button>
      <div className="card-body"><div className="card-location"><MapPin size={13} /> {item.area}</div><button className="card-title" onClick={onOpen}>{item.name}</button>{item.imageNote && <span className="image-note">{item.imageNote}</span>}<p>{item.description}</p><button className="card-more" onClick={onOpen}>Discover this place <ArrowRight size={14} /></button></div>
    </article>
  );
}

function PackageCard({ item, onBook }: { item: Package; onBook: () => void }) {
  return (
    <article className="package-card">
      <div className="package-image"><img src={imageUrl(item.image)} alt={`Photograph from ${item.destinations[0]}, Ethiopia`} loading="lazy" /><span className="package-tag">{item.type}</span><span className="package-rating"><Star size={13} fill="currentColor" /> {item.rating}</span></div>
      <div className="package-body"><div className="package-meta"><span><CalendarDays size={14} /> {item.days} {item.days === 1 ? "day" : "days"}</span><span><Users size={14} /> Small group</span></div><h3>{item.name}</h3><p>{item.description}</p><div className="package-destinations">{item.destinations.map((destination) => <span key={destination}>{destination}</span>)}</div><div className="package-footer"><div><small>FROM</small><strong>ETB {item.priceEtb.toLocaleString("en-US")} <small>(${item.priceUsd}) / person</small></strong></div><button className="round-arrow" onClick={onBook} aria-label={`Plan ${item.name}`}><ArrowUpRight size={18} /></button></div></div>
    </article>
  );
}

function TourismMap({ markers }: { markers: Destination[] }) {
  return (
    <MapContainer center={[6.09, 37.56]} zoom={9} scrollWheelZoom={false} zoomControl={true} className="leaflet-map">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {markers.map((item) => <Marker key={item.name} position={[item.lat, item.lng]} icon={markerIcon}><Popup><div className="map-popup"><b>{item.name}</b><span>{item.area}</span></div></Popup></Marker>)}
    </MapContainer>
  );
}

function StoryPage({ testimonials, testimonialsError, onRetry, onExplore }: {
  testimonials: Testimonial[];
  testimonialsError: string;
  onRetry: () => void;
  onExplore: () => void;
}) {
  return (
    <section className="story-page">
      <div className="story-hero"><img src={imageUrl("/images/hero/arba-minch-lake-view.jpg")} alt="Lake Chamo and Arba Minch viewed from the Paradise Lodge" /><div className="story-hero-overlay" /><div className="story-hero-copy"><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> A PLACE WITH A PULSE</div><h1>Rooted here.<br /><em>Open to you.</em></h1></div></div>
      <div className="story-copy section-wrap">
        <div><span className="eyebrow"><span className="eyebrow-line dark-line" /> OUR POINT OF VIEW</span><h2>Travel can bring us<br />a little <em>closer.</em></h2></div>
        <div><p>Gamo is a place of beautiful contrasts: lakes and highlands, quiet paths and generous welcomes. We want to help visitors experience it with care, curiosity, and respect for the people who call it home.</p><p>Our journeys are a starting point, shaped with local knowledge and a belief that the best travel leaves a good feeling on both sides.</p><button className="button button-dark" onClick={onExplore}>Explore the places <ArrowRight size={16} /></button></div>
      </div>
      <section className="story-testimonials">
        <div className="section-wrap">
          <div className="testimonial-heading">
            <div><span className="eyebrow"><span className="eyebrow-line dark-line" /> GUEST STORIES</span><h2>Journeys worth<br /><em>remembering.</em></h2></div>
            <p>Stories shared by travelers about the places and experiences that stayed with them.</p>
          </div>
          {testimonialsError ? (
            <div className="testimonial-empty" role="alert"><p>Guest stories could not be loaded: {testimonialsError}</p><button className="button button-dark" onClick={onRetry}>Try again</button></div>
          ) : testimonials.length ? (
            <div className="testimonial-grid">
              {testimonials.map((testimonial) => (
                <figure className="testimonial-card" key={testimonial.id}>
                  <span className="testimonial-quote-mark" aria-hidden="true">“</span>
                  <blockquote>{testimonial.testimonialText}</blockquote>
                  <figcaption>
                    <img src={testimonial.travelerImage} alt={`${testimonial.travelerName}`} loading="lazy" />
                    <span><cite>{testimonial.travelerName}</cite><small>{testimonial.experienceName}</small></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : <p className="testimonial-empty">Traveler stories will appear here once they are added by the Omo Tour team.</p>}
        </div>
      </section>
    </section>
  );
}

function ContactPage({ onSubmit }: { onSubmit: (message: { fullName: string; email: string; subject: string; message: string }) => Promise<void> }) {
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  return <section className="contact-page section-wrap"><div className="page-heading"><div className="eyebrow"><span className="eyebrow-line dark-line" /> LET'S TALK ABOUT YOUR TRIP</div><h1>A good journey<br />starts with <em>a hello.</em></h1><p>Tell us what you have in mind. We’ll help you find a thoughtful way to experience Gamo.</p></div><div className="contact-layout"><div className="contact-aside"><div className="contact-note"><span className="contact-note-icon"><Compass size={18} /></span><h3>Local knowledge.<br />A personal touch.</h3><p>Share your travel dates, interests, or questions. We’ll get back to you with the details we can confirm.</p></div><div className="contact-meta"><span>BEFORE YOU WRITE</span><p>Our team is building trusted local connections. Tour details and access can change, so we’ll confirm specifics with you directly.</p></div></div><form className="contact-form" onSubmit={async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await onSubmit({ fullName: String(form.get("fullName")), email: String(form.get("email")), subject: String(form.get("subject")), message: String(form.get("message")) });
      setSent(true);
      formElement.reset();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not send your message. Please try again.");
    } finally {
      setBusy(false);
    }
  }}><div className="contact-form-heading"><h2>Send us a note</h2><span>WE’LL BE IN TOUCH</span></div><div className="contact-field-row"><label className="form-label">Your name<input name="fullName" minLength={2} maxLength={120} required /></label><label className="form-label">Email address<input name="email" type="email" maxLength={190} required /></label></div><label className="form-label">What can we help with?<input name="subject" minLength={3} maxLength={180} required /></label><label className="form-label">Your message<textarea name="message" rows={5} minLength={10} maxLength={5000} required placeholder="A little about what you’re looking for…" /></label>{error && <p className="form-error" role="alert">{error}</p>}{sent && <p className="form-success" role="status">Thanks for reaching out. Your message is on its way.</p>}<button className="button button-dark" type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"} <ArrowRight size={16} /></button></form></div></section>;
}

function DestinationModal({ item, saved, onClose, onSave, onMap, onShare }: { item: Destination; saved: boolean; onClose: () => void; onSave: () => void; onMap: () => void; onShare: () => void }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="destination-modal"><button className="modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button><div className="destination-modal-image"><img src={imageUrl(item.image)} alt={`${item.name}, ${item.area}, Ethiopia`} /><span className="package-tag">PHOTOGRAPH</span></div>  <div className="destination-modal-content"><div className="eyebrow"><span className="eyebrow-line dark-line" /> {item.category.toUpperCase()}</div><h2>{item.name}</h2><div className="destination-modal-location"><MapPin size={14} /> {item.area}, Southern Ethiopia</div>{item.imageNote && <span className="image-note">{item.imageNote}</span>}<p>{item.description}</p><p className="destination-modal-note">Local access, facilities, and travel conditions can change. Confirm details before planning your visit.</p><div className="destination-modal-actions"><button className="button button-dark" onClick={onMap}>Explore on map <ArrowRight size={15} /></button><button className={`save-detail ${saved ? "saved" : ""}`} onClick={onSave}><Heart size={16} fill={saved ? "currentColor" : "none"} /> {saved ? "Saved" : "Save place"}</button><button className="share-detail" onClick={onShare} aria-label="Share destination"><ArrowUpRight size={16} /></button></div></div></div></div>;
}

function AdminConsole({ user, onNavigate, onRequireLogin, onUserUpdated, onTestimonialsChanged }: {
  user: { full_name: string; email: string; role: string } | null;
  onNavigate: (page: string) => void;
  onRequireLogin: () => void;
  onUserUpdated: (user: { full_name: string; email: string; role: string }) => void;
  onTestimonialsChanged: () => void;
}) {
  const [activeSection, setActiveSection] = useState("Testimonials");

  if (!user || user.role !== "admin") {
    return (
      <section className="admin-access section-wrap">
        <div className="eyebrow"><span className="eyebrow-line dark-line" /> ADMIN WORKSPACE</div>
        <h1>Administrator <em>sign-in required.</em></h1>
        <p>Sign in with an administrator account to manage guest stories.</p>
        <button className="button button-dark" onClick={onRequireLogin}>Sign in as admin <ArrowRight size={16} /></button>
      </section>
    );
  }

  return (
    <section className="admin-console">
      <header className="admin-console-header">
        <div><span className="admin-date">OMO TOUR · ADMIN WORKSPACE</span><h1>{activeSection === "Testimonials" ? "Guest testimonials" : activeSection === "Account settings" ? "Account settings" : "Dashboard preview"}</h1></div>
        <div className="admin-console-actions">
          <span>{user.full_name}</span>
          <button className={`button ${activeSection === "Testimonials" ? "button-dark" : "admin-console-back"}`} onClick={() => setActiveSection("Testimonials")}>Testimonials</button>
          <button className={`button ${activeSection === "Account settings" ? "button-dark" : "admin-console-back"}`} onClick={() => setActiveSection("Account settings")}>Account settings</button>
          <button className={`button ${activeSection === "Dashboard" ? "button-dark" : "admin-console-back"}`} onClick={() => setActiveSection("Dashboard")}>Dashboard preview</button>
          <button className="button admin-console-back" onClick={() => onNavigate("Home")}>Back to website</button>
        </div>
      </header>
      {activeSection === "Testimonials"
        ? <TestimonialsAdmin onTestimonialsChanged={onTestimonialsChanged} />
        : activeSection === "Account settings"
          ? <AdminAccountSettings user={user} onUserUpdated={onUserUpdated} />
          : <AdminPage onNavigate={onNavigate} />}
    </section>
  );
}

function AdminAccountSettings({ user, onUserUpdated }: {
  user: { full_name: string; email: string; role: string };
  onUserUpdated: (user: { full_name: string; email: string; role: string }) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const result = await apiRequest<{ user: { full_name: string; email: string; role: string } }>(
        "/api/auth/profile",
        "PATCH",
        {
          fullName: String(form.get("fullName")),
          email: String(form.get("email")),
          currentPassword: String(form.get("currentPassword")),
          newPassword: String(form.get("newPassword")),
        },
      );
      onUserUpdated(result.user);
      formElement.reset();
      setMessage("Your account details have been updated.");
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update your account.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-account-settings">
      <form key={`${user.email}-${user.full_name}`} className="testimonial-editor" onSubmit={updateAccount}>
        <h2>Change your admin details</h2>
        <p>Your current password is required to save changes. Leave the new password blank if you only want to change your name or login email.</p>
        <div className="testimonial-form-grid">
          <label className="form-label">Name<input name="fullName" required minLength={2} maxLength={120} defaultValue={user.full_name} /></label>
          <label className="form-label">Login email<input name="email" type="email" required maxLength={190} defaultValue={user.email} /></label>
        </div>
        <div className="testimonial-form-grid">
          <label className="form-label">Current password<input name="currentPassword" type="password" autoComplete="current-password" required /></label>
          <label className="form-label">New password (optional, 10+ characters)<input name="newPassword" type="password" autoComplete="new-password" minLength={10} maxLength={128} /></label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-success" role="status">{message}</p>}
        <div className="testimonial-editor-actions"><button className="button button-dark" type="submit" disabled={saving}>{saving ? "Saving…" : "Save account changes"}</button></div>
      </form>
    </div>
  );
}

function TestimonialsAdmin({ onTestimonialsChanged }: { onTestimonialsChanged: () => void }) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void apiRequest<{ testimonials: Testimonial[] }>("/api/admin/testimonials")
      .then((result) => setTestimonials(result.testimonials.map((item) => ({
        ...item,
        isPublished: Boolean(item.isPublished),
      }))))
      .catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : "Could not load guest stories."))
      .finally(() => setLoading(false));
  }, []);

  const saveTestimonial = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("isPublished", formData.get("isPublished") === "on" ? "true" : "false");
    try {
      const path = editing ? `/api/admin/testimonials/${editing.id}` : "/api/admin/testimonials";
      const result = await apiUpload<{ testimonial: Testimonial }>(path, editing ? "PUT" : "POST", formData);
      const saved = { ...result.testimonial, isPublished: Boolean(result.testimonial.isPublished) };
      setTestimonials((current) => editing
        ? current.map((item) => item.id === saved.id ? saved : item)
        : [saved, ...current]);
      setEditing(null);
      form.reset();
      onTestimonialsChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this guest story.");
    } finally {
      setSaving(false);
    }
  };

  const deleteTestimonial = async (testimonial: Testimonial) => {
    if (!window.confirm(`Delete the testimonial from ${testimonial.travelerName}?`)) return;
    setError("");
    try {
      await apiRequest(`/api/admin/testimonials/${testimonial.id}`, "DELETE");
      setTestimonials((current) => current.filter((item) => item.id !== testimonial.id));
      if (editing?.id === testimonial.id) setEditing(null);
      onTestimonialsChanged();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this guest story.");
    }
  };

  return (
    <div className="testimonials-admin">
      <div className="testimonials-admin-intro">
        <div><h2>Manage guest stories</h2><p>Only published stories appear on the Our Story page. Add real, permission-approved traveler quotes and photos.</p></div>
        <button className="button button-dark" onClick={() => setEditing(null)}><Plus size={16} /> Add testimonial</button>
      </div>
      {error && <p className="form-error admin-form-error" role="alert">{error}</p>}
      <form key={`testimonial-editor-${editing?.id ?? "new"}`} className="testimonial-editor" onSubmit={saveTestimonial}>
        <h3>{editing ? "Edit testimonial" : "New testimonial"}</h3>
        <div className="testimonial-form-grid">
          <label className="form-label">Traveler name<input name="travelerName" required minLength={2} maxLength={120} defaultValue={editing?.travelerName ?? ""} /></label>
          <label className="form-label">Destination or package<input name="experienceName" required minLength={2} maxLength={180} defaultValue={editing?.experienceName ?? ""} placeholder="e.g. Lake Chamo by Boat" /></label>
        </div>
        <label className="form-label">Testimonial<textarea name="testimonialText" required minLength={10} maxLength={1500} rows={4} defaultValue={editing?.testimonialText ?? ""} /></label>
        <label className="form-label testimonial-photo-field">Traveler photo (JPG, PNG, or WebP; max 3 MB)
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required={!editing} />
        </label>
        {editing?.travelerImage && <div className="testimonial-current-photo"><img src={editing.travelerImage} alt={`Current photo of ${editing.travelerName}`} /><span>Current photo (upload a new image to replace it)</span></div>}
        <label className="testimonial-publish"><input name="isPublished" type="checkbox" defaultChecked={editing?.isPublished ?? false} /> Publish on the Our Story page</label>
        <div className="testimonial-editor-actions">
          {editing && <button className="button admin-console-back" type="button" onClick={() => setEditing(null)}>Cancel edit</button>}
          <button className="button button-dark" type="submit" disabled={saving}><Upload size={15} />{saving ? "Saving…" : editing ? "Save changes" : "Add testimonial"}</button>
        </div>
      </form>

      <div className="testimonial-admin-list">
        <h3>Saved testimonials <span>{testimonials.length}</span></h3>
        {loading ? <p>Loading testimonials…</p> : testimonials.length === 0 ? <p>No guest stories yet. Add the first testimonial above.</p> : testimonials.map((testimonial) => (
          <article className="testimonial-admin-row" key={testimonial.id}>
            <img src={testimonial.travelerImage} alt="" />
            <div className="testimonial-admin-copy"><b>{testimonial.travelerName}</b><span>{testimonial.experienceName}</span><p>{testimonial.testimonialText}</p></div>
            <span className={`testimonial-admin-status ${testimonial.isPublished ? "published" : ""}`}>{testimonial.isPublished ? "Published" : "Draft"}</span>
            <div className="testimonial-admin-actions">
              <button type="button" onClick={() => setEditing(testimonial)} aria-label={`Edit ${testimonial.travelerName}'s testimonial`}><Pencil size={15} /></button>
              <button type="button" onClick={() => void deleteTestimonial(testimonial)} aria-label={`Delete ${testimonial.travelerName}'s testimonial`}><Trash2 size={15} /></button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function AdminPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [active, setActive] = useState("Dashboard");
  const items = ["Dashboard", "Visitors", "Destinations", "Tour Packages", "Bookings", "Reviews & Feedback", "Settings"];
  return <section className="admin-page"><aside className="admin-sidebar"><div className="admin-brand"><img className="admin-brand-mark" src="/images/omo-logo.png" alt="" /><span><b>Omo Tour</b><small>TOURISM ADMIN</small></span></div><span className="admin-nav-label">WORKSPACE</span>{items.map((item, index) => <button key={item} className={`admin-nav-item ${active === item ? "selected" : ""}`} onClick={() => setActive(item)}><span className="admin-nav-icon">{["◫", "♙", "⌖", "◇", "▤", "☆", "⚙"][index]}</span>{item}{item === "Bookings" && <i>4</i>}</button>)}<button className="admin-back" onClick={() => onNavigate("Home")}><ArrowLeft size={15} /> Back to website</button></aside><div className="admin-main"><div className="admin-topbar"><div><span className="admin-breadcrumb">Workspace / </span><b>{active}</b></div><div className="admin-profile"><span className="admin-avatar">A</span><span><b>Admin</b><small>Administrator</small></span><ChevronDown size={14} /></div></div><div className="admin-content"><div className="admin-welcome"><div><span className="admin-date">SAMPLE DASHBOARD DATA · DEMO PREVIEW</span><h1>{active === "Dashboard" ? "Good morning, Admin" : active}</h1><p>Here's what's happening across Omo Tour today.</p></div><button className="button button-dark" onClick={() => setActive("Bookings")}>View pending bookings <ArrowRight size={15} /></button></div><div className="admin-stats">{[{ icon: <Users />, label: "Total visitors", value: "1,284", delta: "+12.8%" }, { icon: <MapPin />, label: "Destinations", value: "24", delta: "Published" }, { icon: <Compass />, label: "Tour packages", value: "18", delta: "Active" }, { icon: <CalendarDays />, label: "Total bookings", value: "346", delta: "+8.4%" }].map((stat) => <div className="admin-stat" key={stat.label}><div className="stat-top"><span>{stat.icon}</span><i>{stat.delta}</i></div><strong>{stat.value}</strong><small>{stat.label}</small></div>)}</div><div className="admin-columns"><div className="admin-panel"><div className="panel-heading"><div><h3>Recent bookings</h3><span>Latest visitor requests</span></div><button onClick={() => setActive("Bookings")}>View all <ArrowRight size={14} /></button></div><table><thead><tr><th>VISITOR</th><th>EXPERIENCE</th><th>DATE</th><th>STATUS</th></tr></thead><tbody>{[["Marta Bekele", "Dorze Culture & Highlands", "Dec 22, 2026", "Pending"], ["Daniel Tesfaye", "Lake Chamo by Boat", "Dec 24, 2026", "Confirmed"], ["Sara Alemu", "Gamo Nature & Heritage", "Dec 28, 2026", "Pending"], ["Jonas Miller", "Dorze Culture & Highlands", "Jan 03, 2027", "Confirmed"]].map((row) => <tr key={row[0]}><td><span className="visitor-initial">{row[0].charAt(0)}</span>{row[0]}</td><td>{row[1]}</td><td>{row[2]}</td><td><span className={`status-pill ${row[3].toLowerCase()}`}>{row[3]}</span></td></tr>)}</tbody></table></div><div className="admin-panel popular-panel"><div className="panel-heading"><div><h3>Popular places</h3><span>Most saved this month</span></div><button onClick={() => setActive("Destinations")}>Manage <ArrowRight size={14} /></button></div>{destinations.slice(0, 4).map((item, index) => <div className="popular-row" key={item.name}><span className="popular-num">0{index + 1}</span><img src={imageUrl(item.image, 100)} alt="" /><span><b>{item.name}</b><small>{item.area}</small></span><span className="popular-saves"><Heart size={13} /> {128 - index * 19}</span></div>)}</div></div><div className="admin-footnote"><BadgeCheck size={15} /> Payments are recorded and verified inside each visitor's profile.</div></div></div></section>;
}

function BookingModal({ item, onClose, onSubmit }: { item: Package; onClose: () => void; onSubmit: (date: string, people: number) => void }) {
  const [people, setPeople] = useState(2);
  const [date, setDate] = useState("");
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="booking-modal"><button className="modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button><div className="modal-photo"><img src={imageUrl(item.image, 700)} alt="" /><span className="package-tag">{item.type} journey</span></div><div className="modal-content"><div className="eyebrow"><span className="eyebrow-line dark-line" /> MAKE IT YOURS</div><h2>{item.name}</h2><p>{item.description}</p><div className="modal-facts"><span><CalendarDays size={15} /> {item.days} days</span><span><Users size={15} /> Up to 8 travelers</span></div><label className="form-label">Preferred start date<input type="date" min={new Date().toISOString().split("T")[0]} value={date} onChange={(event) => setDate(event.target.value)} required /></label><label className="form-label">Number of travelers<div className="counter"><button onClick={() => setPeople(Math.max(1, people - 1))} aria-label="Reduce travelers">−</button><span>{people}</span><button onClick={() => setPeople(Math.min(8, people + 1))} aria-label="Add travelers">+</button></div></label>  <div className="modal-total"><span>Estimated total <small> · {people} travelers at ETB {item.priceEtb.toLocaleString("en-US")} (${item.priceUsd}) each</small></span><strong>ETB {(item.priceEtb * people).toLocaleString("en-US")} <small>(${item.priceUsd * people})</small></strong></div><button className="button button-dark modal-submit" disabled={!date} onClick={() => onSubmit(date, people)}>Continue to request <ArrowRight size={16} /></button><small className="modal-disclaimer">No payment is taken at this stage. Your request will be reviewed before confirmation.</small></div></div></div>;
}

function LoginModal({ onClose, onSubmit, onRegister }: { onClose: () => void; onSubmit: (credentials: { email: string; password: string }) => Promise<void>; onRegister: (details: { fullName: string; email: string; password: string }) => Promise<void> }) {
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><form className="login-modal" onSubmit={async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
  if (registering) {
    await onRegister({ fullName: String(form.get("fullName")), email: String(form.get("email")), password: String(form.get("password")) });
  } else {
    await onSubmit({ email: String(form.get("email")), password: String(form.get("password")) });
  }
    } catch (submitError) {
  setError(submitError instanceof Error ? submitError.message : "Could not connect to the account service.");
    } finally {
  setBusy(false);
    }
  }}><button type="button" className="modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button><div className="login-symbol"><Sparkles size={20} /></div><div className="eyebrow"><span className="eyebrow-line dark-line" /> YOUR OMO TOUR JOURNEY</div><h2>{registering ? <>Make it <em>yours.</em></> : <>Welcome <em>back.</em></>}</h2><p>{registering ? "Create your visitor account to save places and manage your bookings." : "Sign in to keep your plans, bookings, and favorite places together."}</p>{registering && <label className="form-label">Full name<input name="fullName" type="text" autoComplete="name" minLength={2} maxLength={120} required /></label>}<label className="form-label">Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label><label className="form-label">Password<input name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} placeholder="At least 10 characters" minLength={registering ? 10 : 8} maxLength={128} required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-dark modal-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : registering ? "Create account" : "Continue"} <ArrowRight size={16} /></button><div className="login-bottom">{registering ? "Already have an account?" : "New to Omo Tour?"} <button type="button" onClick={() => { setRegistering(!registering); setError(""); }}>{registering ? "Sign in" : "Create an account"}</button></div></form></div>;
}

export default App;
