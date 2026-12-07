import { useEffect, useRef, useState } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    Check,
    ChevronLeft,
    ChevronRight,
    Clock,
    Cog,
    Gauge,
    Pickaxe,
    Mail,
    MapPin,
    Maximize2,
    Menu,
    MessageCircle,
    Moon,
    Phone,
    ShieldCheck,
    Siren,
    Sun,
    Users,
    Wrench,
    X,
} from 'lucide-react';
// Every image in public/gallery (built by the plugin in vite.config.js)
import galleryPhotos from 'virtual:gallery';

const services = [
    {
        slug: 'adhoc',
        n: '01',
        title: 'Adhoc services',
        Icon: Siren,
        text: 'On-call mining and drilling assistance for urgent technical support, maintenance, supervision and operational guidance.',
    },
    {
        slug: 'maintenance',
        n: '02',
        title: 'Equipment maintenance',
        Icon: Cog,
        text: 'Planned and corrective maintenance focused on availability, reliability and equipment life.',
    },
    {
        slug: 'drilling',
        n: '03',
        title: 'Drilling assistance',
        Icon: Pickaxe,
        text: 'Troubleshooting, maintenance, deployment and field supervision for surface drilling equipment.',
    },
];

const serviceDetails = {
    adhoc: {
        title: 'Adhoc Services',
        intro: 'Mineswell Services provides on-call mining and drilling assistance for clients requiring immediate technical support, maintenance, supervision, or operational guidance at mining locations.',
        cards: [
            [
                Clock,
                'On-Demand Support',
                'Flexible support services whenever required, helping reduce downtime and accelerate operational recovery.',
            ],
            [
                Wrench,
                'Drilling assistance',
                'Technical assistance for troubleshooting, maintenance, deployment and supervision of drilling equipment, especially surface drills.',
            ],
            [
                Users,
                'Experienced Team',
                'Practical field support backed by mining-equipment and drilling experience.',
            ],
        ],
        detail: 'Our non-contract service model is designed for mining sites that need quick and efficient technical assistance without a long-term commitment.',
    },
    maintenance: {
        title: 'Equipment Maintenance',
        intro: 'Structured preventive and corrective maintenance support for mining equipment, with a focus on safe execution, uptime and dependable field performance.',
        cards: [
            [
                Wrench,
                'Preventive Maintenance',
                'Planned inspections and maintenance activities intended to reduce unplanned downtime.',
            ],
            [
                Clock,
                'Breakdown Support',
                'Responsive troubleshooting and repair assistance for equipment failures in the field.',
            ],
            [
                Users,
                'Site Coordination',
                'Practical coordination with site teams to execute maintenance safely and efficiently.',
            ],
        ],
        detail: 'Mineswell combines field-oriented troubleshooting with disciplined maintenance execution to support equipment availability.',
    },
    drilling: {
        title: 'Drilling assistance',
        intro: 'Specialist field support for surface drilling equipment covering troubleshooting, maintenance, deployment, supervision and operational guidance.',
        cards: [
            [
                Wrench,
                'Technical Troubleshooting',
                'Systematic fault finding and technical support for drill systems and components.',
            ],
            [
                Clock,
                'Deployment Support',
                'Assistance during commissioning, deployment and field-service activities.',
            ],
            [
                Users,
                'Operational Guidance',
                'Practical technical guidance for site teams working with drilling equipment.',
            ],
        ],
        detail: 'The service is designed around the realities of mine-site drilling, from urgent fault support to planned technical assistance.',
    },
};

// Projects page: contract types under the work scope (list supplied by the user).
// [short name, full name]. The acronym expansions are the standard industry terms;
// confirm them with the user if in doubt.
const contracts = [
    ['AMC', 'Annual Maintenance Contract'],
    ['FMC', 'Full Maintenance Contract'],
    ['On call', 'Daily chargeable basis'],
    ['Supervisory', 'Supervisory services contract'],
    ['Major repairs', 'Major component repair tasks'],
    ['CPM', 'Cost Per Meter contract'],
    ['CPH', 'Cost Per Hour contract'],
    ['Per meter drilling', 'Drill machine deployment under per meter drilling contracts'],
];

const capabilities = [
    'Preventive maintenance',
    'Breakdown support',
    'Mechanical repairs',
    'Equipment inspection',
    'Shutdown support',
    'Site coordination',
];
// Main nav. Entries are home-page section ids, except those in `pages`, which open a sub-page.
const sections = ['home', 'about', 'services', 'projects', 'gallery', 'clients', 'contact'];
const pages = ['about', 'projects', 'gallery'];

// Projects page: sites shown in the list and on the map.
// Names and locations as supplied by the user. `coords` are [lat, lng] and APPROXIMATE
// (nearest town/area); refine them with exact site coordinates when available.
const projects = [
    {
        name: 'Sirajuddin',
        site: 'Bamebari, Joda',
        district: 'Keonjhar',
        state: 'Odisha',
        coords: [21.99, 85.41],
    },
    {
        name: 'Gandhamardan',
        site: 'Sukati',
        district: 'Keonjhar',
        state: 'Odisha',
        coords: [21.77, 85.5],
    },
    {
        name: 'Dalmia Cement (Bharat)',
        site: 'Lanjiberna',
        district: 'Sundargarh',
        state: 'Odisha',
        coords: [22.16, 84.55],
    },
    {
        name: 'MP Birla',
        site: 'Chanderia',
        district: 'Chittorgarh',
        state: 'Rajasthan',
        coords: [24.86, 74.66],
    },
    // Closed project. The district and coords are approximate (Rowghat iron ore area).
    {
        name: 'KCCL',
        site: 'Rowghat',
        district: 'Narayanpur',
        state: 'Chhattisgarh',
        type: 'Iron ore',
        status: 'completed',
        coords: [20.05, 81.3],
    },
];
// Base marker on the map (approximate: Jalda, Rourkela)
const hq = {
    name: 'Mineswell Services',
    site: 'Jalda, Rourkela',
    state: 'Odisha',
    coords: [22.23, 84.83],
};
const projectStates = [...new Set(projects.map(p => p.state))];
const isCompleted = p => p.status === 'completed';
const currentProjects = projects.filter(p => !isCompleted(p));
const completedProjects = projects.filter(isCompleted);
// 'A', 'A and B', 'A, B and C'
const listJoin = xs =>
    xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;
const statesOf = ps => listJoin([...new Set(ps.map(p => p.state))]);

// About page
const values = [
    [
        ShieldCheck,
        'Work safely',
        'Safe execution comes first on every site, for our team and for the customer’s people and equipment.',
    ],
    [
        Wrench,
        'Solve problems efficiently',
        'Systematic troubleshooting and practical engineering that get to the root cause without wasted time.',
    ],
    [
        Gauge,
        'Keep equipment moving',
        'Everything we do is measured by availability: less downtime and more productive hours on site.',
    ],
];

// Leadership profiles, shown side by side on the About page.
// `photo` is optional: without it, the profile shows initials.
const leaders = [
    {
        id: 'sumeet',
        name: 'Sumeet Kumar',
        focus: 'Sales & Business Development',
        photo: '/sumeet-kumar.jpeg',
        highlights: [
            ['~24', 'Years of experience'],
            ['Sales', 'Business development'],
            ['Service', 'Team leadership'],
        ],
        bio: [
            'Sumeet Kumar brings close to 24 years of experience in the maintenance and service of surface drilling equipment. He began his career in a technical support role, building a sound, hands-on understanding of drill systems in the field.',
            'He went on to hold management roles at Sandvik and Revathi Equipment India Limited, leading service teams and working alongside sales teams on business development. At Mineswell he leads the sales side, connecting customer needs with the right service solutions.',
        ],
        career: [
            [
                'Technical support',
                'Started in a hands-on technical support role, building a practical understanding of surface drilling equipment in the field.',
            ],
            [
                'Service management',
                'Held management roles at Sandvik and Revathi Equipment India Limited, leading service teams responsible for drilling equipment maintenance and support.',
            ],
            [
                'Business development',
                'Worked closely with sales teams on business development, connecting customer needs with the right service and equipment solutions.',
            ],
            [
                'Sales, Mineswell Services',
                'Leads sales and business development at Mineswell, building long-term relationships with customers and sites.',
            ],
        ],
    },
    {
        id: 'dasmat',
        name: 'Dasmat Majhi',
        focus: 'Service & Field Operations',
        photo: '/dasmat-majhi.jpeg',
        highlights: [
            ['~22', 'Years of experience'],
            ['Sandvik', 'Career background'],
            ['Service', 'Field operations'],
        ],
        bio: [
            'Dasmat Majhi brings almost 22 years of experience in the service of surface drill rigs, all of it with Sandvik before joining Mineswell, working on both Down the Hole (DTH) and Top Hammer rigs.',
            'At Sandvik, Dasmat progressed from service engineer to specialist, and went on to lead the technical team at site level. That depth of hands-on experience now drives the service side of Mineswell: maintenance, field support and the technical work carried out on customer sites.',
        ],
        career: [
            [
                'Service engineer',
                'Began at Sandvik as a service engineer on surface drill rigs, working hands-on with both Down the Hole (DTH) and Top Hammer equipment.',
            ],
            [
                'Specialist',
                'Moved into a specialist role, building deep technical knowledge of drill rig systems, troubleshooting and repair.',
            ],
            [
                'Site technical lead',
                "Led Sandvik's technical team at site level, keeping customer drill fleets maintained and productive.",
            ],
            [
                'Service, Mineswell Services',
                'Leads service at Mineswell, keeping customer equipment maintained, supported and running.',
            ],
        ],
    },
];

// TEMPLATE DATA: replace with real clients before going live.
// `logo` is optional: put files in public/clients/ and use e.g. '/clients/acme.svg'.
// Without a logo, the card shows the client's initials.
const clients = [
    {
        name: 'Apeksha Mining Engineers',
        sector: 'Mining',
        location: 'Odisha, India',
        logo: 'clients/apeksha-logo-updated.jpg',
    },
    {
        name: 'Kalinga Commercial Corporation Limited',
        sector: 'Iron ore mining',
        location: 'Odisha, India',
        logo: 'clients/kcc.png',
    },
    {
        name: 'TMC',
        sector: 'Iron ore mining',
        location: 'Chhattisgarh, India',
        logo: 'clients/tmc.png',
    },
    // { name: '', sector: '', location: '', logo: null },
    // { name: 'Client Name', sector: 'Infrastructure & tunnelling', location: 'India', logo: null },
];
// Contact details
const email = 'sumeet.kumar@mineswell.co.in';
const phone = '+91 91992 62531';
const tel = 'tel:+91 91992 62531';

// WhatsApp chat links with a pre-filled first message
const waLink = message => `https://wa.me/919199262531?text=${encodeURIComponent(message)}`;
const whatsapp = waLink('Hello Mineswell Services, I would like to request support.');
const talkToUs = waLink('Hello Mineswell Services, I would like to discuss a project.');

// Sub-pages use hash routes so the browser Back button and shared links work:
// #/services/<slug> → service detail, #/about, #/projects → sub-pages. Anything else → home.
const routeFromHash = () => {
    const h = window.location.hash;
    const p = h.match(/^#\/(\w+)\/?$/);
    if (p && pages.includes(p[1])) return p[1];
    const m = h.match(/^#\/services\/([\w-]+)/);
    return m && serviceDetails[m[1]] ? `service:${m[1]}` : null;
};

const initials = name =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(w => w[0].toUpperCase())
        .join('');

const initialDark = () => {
    try {
        if (localStorage.theme) return localStorage.theme !== 'light';
    } catch {
        /* storage unavailable */
    }
    return !window.matchMedia?.('(prefers-color-scheme: light)').matches;
};

function App() {
    const [route, setRoute] = useState(routeFromHash);
    const [dark, setDark] = useState(initialDark);
    const [open, setOpen] = useState(false);
    const servicePage = route?.startsWith('service:') ? route.slice(8) : null;

    // Scroll reveal: elements marked data-reveal get the `in` class
    // the first time they enter the viewport.
    useEffect(() => {
        const els = document.querySelectorAll('[data-reveal]:not(.in)');
        if (!('IntersectionObserver' in window)) {
            els.forEach(el => el.classList.add('in'));
            return;
        }
        const io = new IntersectionObserver(
            entries =>
                entries.forEach(e => {
                    if (e.isIntersecting) {
                        e.target.classList.add('in');
                        io.unobserve(e.target);
                    }
                }),
            { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
        );
        els.forEach(el => io.observe(el));
        return () => io.disconnect();
    }, [route]);

    useEffect(() => {
        const theme = dark ? 'dark' : 'light';
        document.documentElement.dataset.theme = theme;
        document
            .querySelector('meta[name=theme-color]')
            ?.setAttribute('content', dark ? '#090b10' : '#f6f7f9');
        try {
            localStorage.theme = theme;
        } catch {
            /* storage unavailable */
        }
    }, [dark]);

    useEffect(() => {
        const onHash = () => setRoute(routeFromHash());
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);

    useEffect(() => {
        const title =
            { about: 'About Us', projects: 'Projects', gallery: 'Gallery' }[route] ||
            (servicePage && serviceDetails[servicePage].title);
        document.title = title
            ? `${title} | Mineswell Services`
            : 'Mineswell Services | Engineering that keeps mining moving';
        if (route) window.scrollTo({ top: 0, behavior: 'instant' });
    }, [route]);

    const go = id => {
        setOpen(false);
        if (pages.includes(id)) {
            window.location.hash = `#/${id}`;
            return;
        }
        if (route) {
            history.pushState(null, '', window.location.pathname);
            setRoute(null);
        }
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 0);
    };
    const openService = slug => {
        window.location.hash = `#/services/${slug}`;
    };

    // Decorative corner graphic, fixed above all content on every page.
    const cornerArt = (
        <img src="/web.png" alt="" aria-hidden="true" className="fixed-bottom-left" />
    );

    const header = (
        <header className="nav">
            <a
                className="brand"
                href="#home"
                onClick={e => {
                    e.preventDefault();
                    go('home');
                }}
                aria-label="Mineswell Services – home"
            >
                <img src="/logo.svg" alt="" width="54" height="54" />
                <span>
                    <b>MINESWELL</b>
                    <small>SERVICES</small>
                </span>
            </a>
            {!route && (
                <nav id="site-nav" className={open ? 'links open' : 'links'} aria-label="Main">
                    {sections.map(x => (
                        <button key={x} onClick={() => go(x)}>
                            {x}
                        </button>
                    ))}
                </nav>
            )}
            <div className="navActions">
                <button
                    className="theme"
                    onClick={() => setDark(!dark)}
                    aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
                >
                    {dark ? <Sun /> : <Moon />}
                </button>
                <a className="quote" href={whatsapp} target="_blank" rel="noreferrer">
                    Request support <ArrowUpRight />
                </a>
                {!route && (
                    <button
                        className="hamb"
                        onClick={() => setOpen(!open)}
                        aria-label={open ? 'Close menu' : 'Open menu'}
                        aria-expanded={open}
                        aria-controls="site-nav"
                    >
                        {open ? <X /> : <Menu />}
                    </button>
                )}
            </div>
        </header>
    );

    if (servicePage) {
        const data = serviceDetails[servicePage];
        return (
            <div className="site">
                {header}
                <main className="servicePage">
                    <button className="back" onClick={() => go('services')}>
                        <ArrowLeft /> All services
                    </button>
                    <span className="kicker">Mineswell field services</span>
                    <h1>{data.title}</h1>
                    <p className="serviceIntro">{data.intro}</p>
                    <div className="detailCards" data-reveal="stagger">
                        {data.cards.map(([Icon, t, d]) => (
                            <article key={t}>
                                <Icon aria-hidden="true" />
                                <h3>{t}</h3>
                                <p>{d}</p>
                            </article>
                        ))}
                    </div>
                    <section className="serviceDetail" data-reveal="up">
                        <h2>Reliable mining support.</h2>
                        <p>{data.detail}</p>
                        <a className="primary" href={whatsapp} target="_blank" rel="noreferrer">
                            Discuss your requirement <ArrowUpRight />
                        </a>
                    </section>
                    <nav className="otherServices" aria-label="Other services" data-reveal="up">
                        {services
                            .filter(s => s.slug !== servicePage)
                            .map(s => (
                                <a key={s.slug} href={`#/services/${s.slug}`}>
                                    <span>{s.n}</span>
                                    {s.title}
                                    <ArrowUpRight />
                                </a>
                            ))}
                    </nav>
                </main>
                <Footer />
                {cornerArt}
            </div>
        );
    }

    if (route === 'about') {
        return (
            <div className="site">
                {header}
                <main className="servicePage aboutPage">
                    <button className="back" onClick={() => go('home')}>
                        <ArrowLeft /> Home
                    </button>
                    <span className="kicker">Who we are</span>
                    <h1>About Us</h1>
                    <p className="serviceIntro">
                        Mineswell Services supports mining operations with dependable equipment
                        maintenance, responsive technical support and practical engineering
                        capability.
                    </p>

                    <section className="aboutLead" data-reveal="up">
                        <h2>
                            ENGINEERING FOR
                            <br />
                            <span>DEMANDING OPERATIONS.</span>
                        </h2>
                        <p>
                            Our focus is simple: work safely, solve problems efficiently and help
                            customers keep critical equipment moving.
                        </p>
                    </section>

                    <div className="detailCards" data-reveal="stagger">
                        {values.map(([Icon, t, d]) => (
                            <article key={t}>
                                <Icon aria-hidden="true" />
                                <h3>{t}</h3>
                                <p>{d}</p>
                            </article>
                        ))}
                    </div>

                    <section className="mdProfile" aria-labelledby="leadership-title">
                        <div className="leadersHead" data-reveal="up">
                            <span className="kicker">Leadership</span>
                            <h2 id="leadership-title">Sales and service, led from the field.</h2>
                        </div>
                        <div className="leaders">
                            {leaders.map(p => (
                                <article
                                    key={p.id}
                                    className="leader"
                                    aria-labelledby={`${p.id}-name`}
                                >
                                    <div data-reveal="up">
                                        <div className="mdPhoto">
                                            {p.photo ? (
                                                <img src={p.photo} alt={p.name} />
                                            ) : (
                                                <span aria-hidden="true">{initials(p.name)}</span>
                                            )}
                                        </div>
                                        <div className="mdStats">
                                            {p.highlights.map(([v, l]) => (
                                                <div key={l}>
                                                    <strong>{v}</strong>
                                                    <span>{l}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="mdBody" data-reveal="up">
                                        <h3 id={`${p.id}-name`}>{p.name}</h3>
                                        <p className="mdRole">{p.focus}</p>
                                        {p.bio.map(b => (
                                            <p key={b}>{b}</p>
                                        ))}
                                    </div>
                                    <ol className="timeline" data-reveal="stagger">
                                        {p.career.map(([t, d]) => (
                                            <li key={t}>
                                                <h4>{t}</h4>
                                                <p>{d}</p>
                                            </li>
                                        ))}
                                    </ol>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section className="serviceDetail" data-reveal="up">
                        <h2>Work with us.</h2>
                        <p>
                            Tell us about your equipment, site or service requirement. We will
                            respond with a practical next step.
                        </p>
                        <a className="primary" href={talkToUs} target="_blank" rel="noreferrer">
                            Talk to us <ArrowUpRight />
                        </a>
                    </section>
                </main>
                <Footer />
                {cornerArt}
            </div>
        );
    }

    if (route === 'gallery') {
        return (
            <div className="site">
                {header}
                <main className="servicePage galleryPage">
                    <button className="back" onClick={() => go('home')}>
                        <ArrowLeft /> Home
                    </button>
                    <span className="kicker">On site</span>
                    <h1>Gallery</h1>
                    <p className="serviceIntro">
                        Equipment, crews and mine sites from our field work. Select a photo to view
                        it full size.
                    </p>
                    <Gallery photos={galleryPhotos} />
                    <section className="serviceDetail" data-reveal="up">
                        <h2>Need support on your site?</h2>
                        <p>
                            Tell us about your equipment, site or service requirement. We will
                            respond with a practical next step.
                        </p>
                        <a className="primary" href={talkToUs} target="_blank" rel="noreferrer">
                            Talk to us <ArrowUpRight />
                        </a>
                    </section>
                </main>
                <Footer />
                {cornerArt}
            </div>
        );
    }

    if (route === 'projects') {
        return (
            <div className="site">
                {header}
                <main className="servicePage projectsPage">
                    <button className="back" onClick={() => go('home')}>
                        <ArrowLeft /> Home
                    </button>
                    <span className="kicker">Where we work</span>
                    <h1>Projects</h1>
                    <p className="serviceIntro">
                        Mineswell teams support mining and cement operations at{' '}
                        {currentProjects.length} sites across {statesOf(currentProjects)}, with our
                        base in Rourkela.
                        {completedProjects.length > 0 &&
                            ` Completed projects include work in ${statesOf(completedProjects)}.`}
                    </p>

                    <ProjectMap />

                    <section className="contracts" aria-labelledby="contracts-title">
                        <div className="sectionHead" data-reveal="up">
                            <div>
                                <span className="kicker">How we engage</span>
                                <h2 id="contracts-title">
                                    CONTRACT <span>TYPES.</span>
                                </h2>
                            </div>
                            <p>
                                Our work scope covers the following contract types, from long-term
                                maintenance agreements to on-call support and drilling deployment.
                            </p>
                        </div>
                        <ol className="contractGrid" data-reveal="stagger">
                            {contracts.map(([t, d], i) => (
                                <li key={t}>
                                    <span className="contractNum">
                                        {String(i + 1).padStart(2, '0')}
                                    </span>
                                    <h3>{t}</h3>
                                    <p>{d}</p>
                                </li>
                            ))}
                        </ol>
                    </section>

                    <section className="serviceDetail projectCaps" data-reveal="up">
                        <span className="kicker">Field capability</span>
                        <h2>
                            EXPERTISE THAT KEEPS MINING <span>MOVING.</span>
                        </h2>
                        <p>
                            From scheduled maintenance to urgent site support, our teams bring
                            disciplined execution and a practical understanding of heavy equipment.
                        </p>
                        <div className="checks" data-reveal="stagger">
                            {capabilities.map(x => (
                                <span key={x}>
                                    <Check aria-hidden="true" />
                                    {x}
                                </span>
                            ))}
                        </div>
                        <a className="primary" href={talkToUs} target="_blank" rel="noreferrer">
                            Discuss your site <ArrowUpRight />
                        </a>
                    </section>
                </main>
                <Footer />
                {cornerArt}
            </div>
        );
    }

    return (
        <div className="site">
            <a className="skip" href="#services">
                Skip to content
            </a>
            {header}
            <main>
                <section id="home" className="hero">
                    <div className="heroMedia" />
                    <div className="heroShade" />
                    <div className="heroGrid" />
                    <div className="heroContent">
                        <div className="eyebrow">
                            <i /> Mining & engineering support
                        </div>
                        <h1>
                            RELIABLE
                            <br />
                            ENGINEERING.
                            <br />
                            <em>BUILT FOR MINING.</em>
                        </h1>
                        <p>
                            Maintenance, repair and field support for drilling equipment operating
                            in demanding mining environments.
                        </p>
                        <div className="heroCtas">
                            <button className="primary" onClick={() => go('services')}>
                                Explore services <ArrowUpRight />
                            </button>
                            <button className="textBtn" onClick={() => go('about')}>
                                Discover Mineswell <ArrowRight />
                            </button>
                        </div>
                    </div>
                    <div className="heroFoot">
                        <span>Rourkela, India</span>
                        <span className="scroll">
                            Scroll to explore <i />
                        </span>
                    </div>
                </section>
                <section id="services" className="section services">
                    <div className="sectionHead" data-reveal="up">
                        <div>
                            <span className="kicker">What we do</span>
                            <h2>OUR SERVICES.</h2>
                        </div>
                        <p>
                            Practical expertise delivered where performance, safety and uptime
                            matter most.
                        </p>
                    </div>
                    <div className="serviceGrid" data-reveal="group">
                        {services.map((s, i) => (
                            <article
                                className="card"
                                key={s.slug}
                                style={{ '--i': i }}
                                onClick={() => openService(s.slug)}
                            >
                                <div className="cardTop">
                                    {/* <span className="cardNum">{s.n}</span> */}
                                    <s.Icon className="cardIcon" aria-hidden="true" />
                                </div>
                                <div className="cardBody">
                                    <h3>{s.title}</h3>
                                    <div className="cardReveal">
                                        <div>
                                            <p>{s.text}</p>
                                            <a
                                                className="cardLink"
                                                href={`#/services/${s.slug}`}
                                                onClick={e => e.stopPropagation()}
                                            >
                                                View service
                                                <span className="sr"> – {s.title}</span>{' '}
                                                <ArrowUpRight />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
                <section className="stats" aria-label="Our commitments" data-reveal="stagger">
                    <div>
                        <strong>24/7</strong>
                        <span>Support mindset</span>
                    </div>
                    <div>
                        <strong>100%</strong>
                        <span>Safety focused</span>
                    </div>
                    <div>
                        <strong>360°</strong>
                        <span>Service approach</span>
                    </div>
                    <div>
                        <strong>1</strong>
                        <span>Accountable partner</span>
                    </div>
                </section>
                <section id="clients" className="section clients">
                    <div className="sectionHead" data-reveal="up">
                        <div>
                            <span className="kicker">Who we work with</span>
                            <h2>OUR CLIENTS.</h2>
                        </div>
                        <p>
                            Mining operators, quarries and drilling contractors who trust Mineswell
                            on site.
                        </p>
                    </div>
                    {/*
                        Auto-scrolling strip: the list is rendered twice so the loop is
                        seamless; the second copy is hidden from screen readers.
                    */}
                    <div className="marquee" data-reveal="up">
                        <div className="marqueeTrack">
                            {[0, 1].map(copy => (
                                <ul
                                    className="marqueeGroup"
                                    key={copy}
                                    aria-hidden={copy === 1 || undefined}
                                >
                                    {clients.map((c, i) => (
                                        <li className="clientCard" key={i}>
                                            <div className="clientLogo">
                                                {c.logo ? (
                                                    <img
                                                        src={c.logo}
                                                        alt={copy ? '' : `${c.name} logo`}
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <span aria-hidden="true">
                                                        {initials(c.name)}
                                                    </span>
                                                )}
                                            </div>
                                            <h3>{c.name}</h3>
                                            <p>{c.sector}</p>
                                            <span className="clientLoc">
                                                <MapPin aria-hidden="true" />
                                                {c.location}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ))}
                        </div>
                    </div>
                </section>
                <section id="contact" className="contact">
                    <div className="contactBg" aria-hidden="true" />
                    <div className="contactMain">
                        <div data-reveal="up">
                            <span className="kicker">Start a conversation</span>
                            <h2>
                                HAVE A PROJECT
                                <br />
                                IN MIND?
                            </h2>
                            <p>
                                Tell us about your equipment, site or service requirement. We will
                                respond with a practical next step.
                            </p>
                        </div>
                        <div className="contactMethods" data-reveal="stagger">
                            <a href={talkToUs} target="_blank" rel="noreferrer">
                                <MessageCircle aria-hidden="true" />
                                <span>
                                    <small>WhatsApp</small>
                                    {phone}
                                </span>
                            </a>
                            <a href={tel}>
                                <Phone aria-hidden="true" />
                                <span>
                                    <small>Call us</small>
                                    {phone}
                                </span>
                            </a>
                            <a href={`mailto:${email}`}>
                                <Mail aria-hidden="true" />
                                <span>
                                    <small>Email</small>
                                    {email}
                                </span>
                            </a>
                            <div>
                                <MapPin aria-hidden="true" />
                                <span>
                                    <small>Visit</small>Jalda, Rourkela, Odisha
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="contactCta" data-reveal="up">
                        <svg className="contactRing" viewBox="0 0 200 200" aria-hidden="true">
                            <defs>
                                <path
                                    id="ringPath"
                                    d="M100,100 m-86,0 a86,86 0 1,1 172,0 a86,86 0 1,1 -172,0"
                                />
                            </defs>
                            <text>
                                <textPath href="#ringPath" textLength="535" lengthAdjust="spacing">
                                    TALK TO US • FIELD SUPPORT • QUICK RESPONSE •
                                </textPath>
                            </text>
                        </svg>
                        <a
                            className="contactCircle"
                            href={talkToUs}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <span>Talk to us</span>
                            <ArrowUpRight />
                        </a>
                    </div>
                </section>
            </main>
            <Footer />
            {cornerArt}
        </div>
    );
}

// Interactive map of project sites (Leaflet + OpenStreetMap tiles).
// Leaflet is loaded on demand so it isn't part of the home-page bundle.
// The site list next to the map is the accessible equivalent of the markers.
function ProjectMap() {
    const el = useRef(null);
    const mapRef = useRef(null); // { map, L, markers }
    const [active, setActive] = useState(null); // index into `projects`
    const [view, setView] = useState('all'); // 'all' or a state name
    const [failed, setFailed] = useState(false);

    const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const boundsFor = (L, v) => {
        const pts = projects.filter(p => v === 'all' || p.state === v).map(p => p.coords);
        if (v === 'all' || v === hq.state || pts.length === 0) pts.push(hq.coords);
        return L.latLngBounds(pts);
    };

    useEffect(() => {
        let cancelled = false;
        let map;
        Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')])
            .then(([{ default: L }]) => {
                if (cancelled || !el.current) return;
                map = L.map(el.current, {
                    scrollWheelZoom: false, // don't hijack page scrolling
                    dragging: !L.Browser.mobile, // one-finger swipe scrolls the page
                    zoomAnimation: !reduced(),
                    attributionControl: true,
                });
                L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    maxZoom: 18,
                    attribution:
                        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                }).addTo(map);

                const pin = (label, cls) =>
                    L.divIcon({
                        className: `mapPin ${cls}`,
                        html: `<span>${label}</span>`,
                        iconSize: [34, 34],
                        iconAnchor: [17, 17],
                    });

                const markers = projects.map((p, i) =>
                    L.marker(p.coords, {
                        icon: pin(
                            String(i + 1).padStart(2, '0'),
                            isCompleted(p) ? 'site completed' : 'site'
                        ),
                        title: p.name,
                        keyboard: false, // the site list handles keyboard access
                    })
                        .bindTooltip(
                            `<b>${p.name}</b>${isCompleted(p) ? ' · Completed' : ''}<br>${
                                p.type ? `${p.type} · ` : ''
                            }${p.site}, ${p.state}`,
                            {
                                direction: 'top',
                                offset: [0, -16],
                                className: 'mapTip',
                            }
                        )
                        .on('click', () => setActive(i))
                        .addTo(map)
                );
                L.marker(hq.coords, {
                    icon: pin('', 'hq'),
                    title: `${hq.name} base`,
                    keyboard: false,
                })
                    .bindTooltip(`<b>${hq.name}</b><br>Base: ${hq.site}`, {
                        direction: 'top',
                        offset: [0, -14],
                        className: 'mapTip',
                    })
                    .addTo(map);

                map.fitBounds(boundsFor(L, 'all'), { padding: [50, 50] });
                mapRef.current = { map, L, markers };
            })
            .catch(() => !cancelled && setFailed(true));
        return () => {
            cancelled = true;
            map?.remove();
            mapRef.current = null;
        };
    }, []);

    // Highlight and zoom to the selected site
    useEffect(() => {
        const m = mapRef.current;
        if (!m) return;
        m.markers.forEach((mk, i) => mk.getElement()?.classList.toggle('active', i === active));
        if (active === null) return;
        const mk = m.markers[active];
        const target = [mk.getLatLng(), 11];
        reduced() ? m.map.setView(...target) : m.map.flyTo(...target, { duration: 1.2 });
        mk.openTooltip();
    }, [active]);

    const showView = v => {
        setView(v);
        setActive(null);
        const m = mapRef.current;
        if (!m) return;
        m.markers.forEach(mk => mk.closeTooltip());
        const b = boundsFor(m.L, v);
        const opts = { padding: [50, 50], maxZoom: 10 };
        reduced() ? m.map.fitBounds(b, opts) : m.map.flyToBounds(b, { ...opts, duration: 1.2 });
    };

    return (
        <section className="projectMap" aria-labelledby="sites-title" data-reveal="up">
            <div className="mapFrame">
                <div className="mapViews" role="group" aria-label="Map view">
                    {['all', ...projectStates].map(v => (
                        <button key={v} aria-pressed={view === v} onClick={() => showView(v)}>
                            {v === 'all' ? 'All sites' : v}
                        </button>
                    ))}
                </div>
                <div
                    ref={el}
                    className="mapCanvas"
                    role="region"
                    aria-label="Map of Mineswell project sites in India"
                />
                {failed && (
                    <p className="mapFallback">
                        The map could not be loaded. All project sites are listed alongside.
                    </p>
                )}
            </div>
            <div className="siteList">
                <h2 id="sites-title" className="kicker">
                    Project sites
                </h2>
                <ol>
                    {projects.map((p, i) => (
                        <li key={p.name}>
                            <button
                                className={active === i ? 'siteBtn active' : 'siteBtn'}
                                aria-pressed={active === i}
                                onClick={() => setActive(active === i ? null : i)}
                            >
                                <span className="siteNum">{String(i + 1).padStart(2, '0')}</span>
                                <span className="siteText">
                                    <b>
                                        {p.name}
                                        {isCompleted(p) && <em className="siteTag">Completed</em>}
                                    </b>
                                    <span>
                                        <MapPin aria-hidden="true" />
                                        {p.site}, {p.district}, {p.state}
                                        {p.type && ` · ${p.type}`}
                                    </span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ol>
                <p className="siteHq">
                    <i aria-hidden="true" /> Mineswell base: {hq.site}, {hq.state}
                </p>
            </div>
        </section>
    );
}

// Gallery page: masonry grid of `photos` plus a full-screen viewer (native <dialog>,
// so Esc, focus trapping and focus return come for free). Arrow keys and swipe navigate.
function Gallery({ photos }) {
    const dialog = useRef(null);
    const touchX = useRef(null);
    const [index, setIndex] = useState(null); // open photo, or null
    const n = photos.length;
    const alt = i => `Mineswell site photo ${i + 1} of ${n}`;
    const step = d => setIndex(i => (i + d + n) % n);

    useEffect(() => {
        const d = dialog.current;
        if (!d) return;
        if (index !== null && !d.open) d.showModal();
        if (index === null && d.open) d.close();
    }, [index]);

    // Preload the neighbours so prev/next feel instant
    useEffect(() => {
        if (index === null || n < 2) return;
        [1, -1].forEach(d => {
            new Image().src = photos[(index + d + n) % n];
        });
    }, [index, photos, n]);

    const onKey = e => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
    };

    if (n === 0) {
        return (
            <p className="galleryEmpty" data-reveal="up">
                Photos are on their way. Check back soon.
            </p>
        );
    }

    return (
        <>
            <p className="galleryCount" aria-live="polite">
                {n} {n === 1 ? 'photo' : 'photos'}
            </p>
            <ul className="galleryGrid">
                {photos.map((src, i) => (
                    <li key={src}>
                        <button
                            className="galleryItem"
                            onClick={() => setIndex(i)}
                            aria-label={`Open ${alt(i)}`}
                        >
                            <img
                                src={src}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                onLoad={e => e.currentTarget.classList.add('loaded')}
                            />
                            <span className="galleryZoom" aria-hidden="true">
                                <Maximize2 />
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            <dialog
                ref={dialog}
                className="lightbox"
                aria-label="Photo viewer"
                onClose={() => setIndex(null)}
                onKeyDown={onKey}
                onClick={e => e.target === e.currentTarget && setIndex(null)}
                onTouchStart={e => (touchX.current = e.touches[0].clientX)}
                onTouchEnd={e => {
                    if (touchX.current === null) return;
                    const dx = e.changedTouches[0].clientX - touchX.current;
                    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
                    touchX.current = null;
                }}
            >
                {index !== null && (
                    <>
                        <figure>
                            <img key={photos[index]} src={photos[index]} alt={alt(index)} />
                        </figure>
                        <div className="lightboxBar">
                            <span>
                                {String(index + 1).padStart(2, '0')}
                                <i> / {String(n).padStart(2, '0')}</i>
                            </span>
                            <button
                                className="lightboxClose"
                                onClick={() => setIndex(null)}
                                aria-label="Close viewer"
                                autoFocus
                            >
                                <X />
                            </button>
                        </div>
                        {n > 1 && (
                            <>
                                <button
                                    className="lightboxNav prev"
                                    onClick={() => step(-1)}
                                    aria-label="Previous photo"
                                >
                                    <ChevronLeft />
                                </button>
                                <button
                                    className="lightboxNav next"
                                    onClick={() => step(1)}
                                    aria-label="Next photo"
                                >
                                    <ChevronRight />
                                </button>
                            </>
                        )}
                    </>
                )}
            </dialog>
        </>
    );
}

function Footer() {
    return (
        <footer>
            <div className="footerBrand">
                <img src="/logo.svg" alt="" width="64" height="64" />
                <div>
                    <b>MINESWELL SERVICES</b>
                    <p>Engineering that keeps mining moving.</p>
                </div>
            </div>
            {/*
            <div>
                <h4>Contact</h4>
                <a href={tel}>
                    <Phone aria-hidden="true" />
                    {phone}
                </a>
                <a href={`mailto:${email}`}>
                    <Mail aria-hidden="true" />
                    {email}
                </a>
                <span>
                    <MapPin aria-hidden="true" />
                    1st Floor, Plot No. 379/3698, Partatoli, Jalda, Rourkela, Odisha 769043
                </span>
            </div>
            */}
            <div className="legal">
                © {new Date().getFullYear()} Mineswell Services
                <br />
                All rights reserved.
            </div>
        </footer>
    );
}

export default App;
