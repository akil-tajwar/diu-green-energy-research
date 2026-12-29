// ============================================================================
//  ALL SITE CONTENT LIVES HERE.  Edit this file — no need to touch components.
//  Anything in [square brackets] is a placeholder from the client's demo page
//  that still needs real content.
// ============================================================================
import drAasim from "../assets/dr-aasim-ullah.jpg";
import sarishabari from "../assets/projects/sarishabari.jpg";
import nawab from "../assets/projects/nawab.jpg";
import bera from "../assets/projects/bera.jpg";
import ulterior from "../assets/partners/ulterior.png";
import ngx from "../assets/partners/ngx.jpeg";
import ueControl from "../assets/partners/ue-control.jpeg";
import pgcb from "../assets/partners/pgcb.png";
import cpgcbl from "../assets/partners/cpgcbl.png";
import nwpgcl from "../assets/partners/nwpgcl.png";
import bsrea from "../assets/partners/bsrea.png";

export const NAV = [
  { label: "About", href: "#about" },
  { label: "Leadership", href: "#leadership" },
  { label: "Team", href: "#people" },
  { label: "Research", href: "#research" },
  { label: "Projects", href: "#projects" },
  { label: "Publications", href: "#publications" },
  { label: "Partners", href: "#partners" },
  { label: "Gallery", href: "#gallery" },
  { label: "Media", href: "#media" },
  { label: "Contact", href: "#contact" },
];

export const HERO = {
  eyebrow: "Dhaka International University",
  title: "Powering a Cleaner Bangladesh",
  text: "Research, innovation and training in renewable and sustainable energy.",
  primary: { label: "Explore our research", href: "#research" },
  secondary: { label: "Partner with us", href: "#contact" },
};

// The energy-flow band under the hero (sun -> panel -> homes -> EVs)
export const FLOW_LABELS = ["Sunlight", "Solar panel", "Homes", "Electric vehicles"];

// DEMO VALUES — replace with the centre's real numbers (the demo page had [00]).
export const STATS = [
  { value: 12, suffix: "", label: "Researchers" },
  { value: 40, suffix: "+", label: "Student members" },
  { value: 8, suffix: "", label: "Projects" },
  { value: 15, suffix: "", label: "Publications" },
];

export const ABOUT = {
  title: "Research that powers real communities",
  text:
    "The Green Energy Research Centre brings researchers, students, industry and public agencies together to study and deploy clean energy that works in Bangladesh's heat, dust, humidity and river-and-coastal geography.",
  pillars: [
    { title: "Research", text: "Field-focused studies on solar, wind, hydro and bioenergy under local conditions." },
    { title: "Innovation", text: "Practical solutions in storage, solar charging, smart grids and energy efficiency." },
    { title: "Training", text: "Hands-on learning for students and professionals entering the clean-energy sector." },
  ],
};

// key = which 3D icon is shown (solar | wind | bio | storage | grid | efficiency)
export const RESEARCH = [
  { key: "solar", title: "Solar energy", text: "Rooftop solar, solar irrigation and performance in heat, dust and humidity." },
  { key: "wind", title: "Wind and hydro", text: "Small-scale potential in coastal, river and hill areas." },
  { key: "bio", title: "Bioenergy", text: "Biogas and energy recovery from farm and city waste." },
  { key: "storage", title: "Storage and e-vehicles", text: "Batteries, charging systems and solar charging for three-wheelers." },
  { key: "grid", title: "Smart grids", text: "Reliable integration of renewables, monitoring and control." },
  { key: "efficiency", title: "Efficiency and policy", text: "Energy audits, green buildings and evidence for decisions." },
];

// Third-party solar plants in Bangladesh (2-4 MW). Verify status before publishing.
export const PROJECTS = [
  { title: "Engreen Sarishabari Solar Power Plant", image: sarishabari, status: "Running", place: "Jamalpur",
    capacity: "3 MW AC / 3.3 MWp DC", note: "Commercial operation: 2018", owner: "Owner: Engreen Sarishabari Solar Plant Ltd." },
  { title: "Nawab Floating Solar Power Plant", image: nawab, status: "Verify current operation", place: "Chapainawabganj",
    capacity: "Approx. 2 MW floating and rooftop PV", owner: "Associated with Joules Power Ltd." },
  { title: "Bera Solar Power Plant", image: bera, status: "Not yet verified running", place: "Pabna",
    capacity: "3.77 MW AC", note: "Listed as under construction in FY2024–25", owner: "Developer: Soudia Agro Solar PV Power Plant Ltd." },
];

export const LEADERSHIP = [
  { role: "Chairman, Board of Trustees", name: "Barrister Shameem Haider Patwary", title: "Dhaka International University",
    photo: "/people/chairman.jpg", link: { label: "View profile", href: "https://diu.ac/authority/chairman" } },
  { role: "Founding Director", name: "Dr. Mohammad Aasim Ullah", title: "Associate Professor & Chairman, Dept. of EEE",
    photo: drAasim, featured: true, cv: "/cv/tek-lie.pdf",
    link: { label: "Google Scholar", href: "https://scholar.google.com/citations?hl=en&user=zV4WnWoAAAAJ" } },
];

const abid = { name: "Hasibul Hasan Bhuiyan Abid", role: "Lecturer", photo: "/people/abid.jpg", href: "https://profile.diu.ac/hasibulhasanbhuiyanabid" };
const fahid = { name: "Md. Fahid Hasan Mojumder", role: "Lecturer", photo: "/people/fahid.jpg", href: "https://profile.diu.ac/md.fahidhasanmojumder" };
const avishek = { name: "Avishek Das", role: "Lecturer", photo: "/people/avishek.jpg", href: "https://profile.diu.ac/avishekdas" };

export const RESEARCHERS = [abid, fahid, avishek];

export const ADVISORS = [
  { name: "Prof. Tek Tjing Lie", role: "Auckland University of Technology", photo: "/people/tek-lie.jpg", href: "https://academics.aut.ac.nz/tek.lie" },
  { name: "Prof. Nirmal Nair", role: "University of Auckland", photo: "/people/nirmal-nair.jpg", href: "https://profiles.auckland.ac.nz/n-nair" },
  { name: "Prof. Robert Nilssen", role: "Norwegian University of Science and Technology", photo: "/people/robert-nilssen.jpg", href: "https://www.ntnu.edu/employees/robert.nilssen" },
  { name: "Prof. Luigi Vanfretti", role: "Rensselaer Polytechnic Institute (RPI)", photo: "/people/luigi.jpg", href: "https://faculty.rpi.edu/luigi-vanfretti" },
];

export const SUPERVISORS = [abid, fahid, avishek];
export const STUDENTS = []; // add { name, role: "Student Researcher", photo: "/people/x.jpg" }

export const PUBLICATIONS = [
  { authors: "Mojumder, M. F. H.", year: 2026, title: "Multi-criteria sustainability assessment of renewable-based electric vehicle charging and hydrogen refueling stations in Bangladesh", journal: "Results in Engineering, Elsevier", quartile: "Q1", impact: "9.4" },
  { authors: "Mojumder, M. F. H.", year: 2026, title: "Towards sustainable transportation: Optimizing hybrid renewable energy systems for EV charging in Bangladesh", journal: "Energy Strategy Reviews, Elsevier", quartile: "Q1", impact: "12.1" },
  { authors: "Mojumder, M. F. H.", year: 2025, title: "Enhanced hybrid energy generation solutions for sustainable rural electrification in Bangladesh: A system optimization and performance evaluation approach using HOMER Pro and MATLAB/Simulink", journal: "Journal of Energy Storage, Elsevier", quartile: "Q1", impact: "10.7" },
  { authors: "Mojumder, M. F. H.", year: 2024, title: "Techno-economic and environmental analysis of hybrid energy systems for remote areas: A sustainable case study in Bangladesh", journal: "Energy Conversion and Management: X, Elsevier", quartile: "Q1", impact: "8.8" },
  { authors: "Mojumder, M. F. H.", year: 2026, title: "Carbon nanotube-integrated triple-junction perovskite-based tandem solar cell for enhanced photovoltaic performance", journal: "Energy Reports, Elsevier", quartile: "Q1", impact: "6.6" },
  { authors: "Sobhan, S., Mojumder, M. F. H., & Das, B. K.", year: 2026, title: "Feasibility study of renewable energy solutions for sustainable airport infrastructure in Bangladesh: A case study of Sylhet Osmani International Airport", journal: "Energy Reports, Elsevier, 16, 109828", quartile: "Q1", impact: "6.6" },
  { authors: "", year: 2026, title: "Integrated design, optimization, and grid-reliability assessment of floating PV-based hybrid microgrids in Bangladesh", journal: "Energy Conversion and Management: X, Elsevier", quartile: "Q1", impact: "8.8" },
];

// 13 photos: put gallary-1.jpg ... gallary-13.jpg in public/gallery/
export const GALLERY = Array.from({ length: 7 }, (_, i) => `gallary-${i + 1}`);

export const MEDIA = [
  { source: "Facebook · Ulterior Engineering", title: "View the post",
    href: "https://www.facebook.com/UlteriorEngineeringIntl/posts/pfbid02KGnxaNRzCGHCnrkQBcuYk7rqfBtAf5LovB62UFneFtHm56SXRiiVYA86JLwSMqgcl" },
];

export const PARTNERS = [
  // { group: "Academic Partners", items: [] },
  // { group: "International Partners", items: [] },
  { group: "Industry Partners", items: [
    { name: "Ulterior Engineering", logo: ulterior, url: "https://ulteriorengineering.com/" },
    { name: "NeuralGridX (NGX)", logo: ngx, url: "https://neuralgridx.com/" },
    { name: "UE Energy & Control Ltd.", logo: ueControl, url: "https://ueenergycontrol.com/" },
    { name: "Power Grid Company of Bangladesh", logo: pgcb, url: "https://powergrid.teletalk.com.bd/" },
    { name: "Coal Power Generation Company Bangladesh Ltd.", logo: cpgcbl, url: "http://cpgcbl.teletalk.com.bd/" },
    { name: "North-West Power Generation Company Ltd.", logo: nwpgcl, url: "https://nwpgcl.gov.bd/" },
    { name: "Bangladesh Sustainable and Renewable Energy Association", logo: bsrea, url: "https://bsreabd.org/" },
  ] },
];

export const CONTACT_EMAIL = "Aasim.eee@diu.ac";
export const CONTACT_TOPICS = ["Consultancy or project design", "Research collaboration", "Training", "Joining as a student", "Other"];

export const COLLAB = {
  title: "Join or collaborate with the centre",
  text: "Students, researchers, industry and public agencies are welcome.",
  cta: { label: "Get involved", href: "#contact" },
};

export const FOOTER = {
  name: "Green Energy Research Centre",
  address: "Dhaka International University, Satarkul, Badda, Dhaka-1212",
  contacts: [{ label: "Aasim.eee@diu.ac", href: "mailto:Aasim.eee@diu.ac" }],
};
