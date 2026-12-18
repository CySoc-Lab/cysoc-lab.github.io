export const site = {
  name: 'CYSOC LAB',
  longName: 'CYSOC — Cybersecurity and Social Systems Lab',
  url: 'https://cysoc-lab.github.io',
  description:
    'CYSOC is an interdisciplinary cybersecurity and social systems research lab at Deakin University, GIFT City, India. We study cybercrime, AI, quantum-resilient security, trust and online safety, and information dynamics.',
  institution: 'Deakin University',
  location: 'GIFT City, India',
  office: 'Site Office, Gift Aspire-3, Gujarat International Finance Tec-City, Gujarat 382355',
  emails: ['lab.cysoc@gmail.com', 'lab.cysoc@protonmail.com'],
  github: 'https://github.com/cysoc-lab',
  githubLabel: 'CySocLab',
  ogImage: '/og.png',
} as const;

export type Link = { label: string; href: string };

export type Publication = {
  title: string;
  authors: string;
  venue: string;
  year: number;
  type: 'conference' | 'journal' | 'preprint';
  badge: string;
  href?: string;
  note?: string;
};

export type Funding = {
  title: string;
  amount: string;
  funder: string;
  years: string;
};

export type Tool = {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
};

export type NewsItem = {
  date: string;
  details: string;
};

export type Person = {
  slug: string;
  name: string;
  role: string;
  position: 'pi' | 'gradstudent' | 'intern' | 'alumni';
  group: 'Principal Investigators' | 'Graduate / HDR Students' | 'Research Interns' | 'Alumni';
  avatar?: string;
  photo?: string;
  linkedin?: string;
  website?: string;
  email?: string;
  github?: string;
  bio: string[];
  shortBio: string;
};

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'People', href: '/people/' },
  { label: 'Publications', href: '/publications/' },
  { label: 'Funding', href: '/funding/' },
  { label: 'Tools', href: '/tools/' },
] as const;

export const researchAreas = [
  {
    index: '01',
    title: 'Cybercrime & Quantum-Resilient Security',
    description:
      'We investigate emerging threats in cyberspace and develop quantum-secure frameworks to detect, prevent, and mitigate cybercrime.',
  },
  {
    index: '02',
    title: 'Trust and Online Safety',
    description:
      'Our team models digital trust, analysing how confidence, reputation, and authenticity are formed and manipulated across online environments.',
  },
  {
    index: '03',
    title: 'AI & Quantum Techniques for Cyber Defense',
    description:
      'We leverage deep learning, graph-based intelligence, and quantum-inspired optimisation to enhance threat prediction and automate defensive mechanisms.',
  },
  {
    index: '04',
    title: 'Social Network & Information Dynamics',
    description:
      'We study how influence, misinformation, and malicious content spread across digital networks, identifying patterns that affect collective trust and security.',
  },
  {
    index: '05',
    title: 'Digital Forensics & Quantum Data Analysis',
    description:
      'Our researchers design next-generation tools for evidence collection and analysis, preparing for the challenges posed by quantum-era data systems.',
  },
] as const;

export const publications: Publication[] = [
  {
    title: 'GONets: A First-Look Into GitHub Organisation Networks',
    authors: 'Hridoy Sankar Dutta, Biswadeep Khan and Amit Nanavati',
    venue: "49th International ACM SIGIR Conference on Research and Development in Information Retrieval (SIGIR '26), July 20–24, 2026",
    year: 2026,
    type: 'conference',
    badge: "SIGIR '26",
  },
  {
    title: 'Rethinking Targeted Data Poisoning in Voice Authentication: A Critique and Defense Mechanism',
    authors: 'Kamel Mohammed, Keshav Sood, Hridoy Sankar Dutta and Sunil Aryal',
    venue: 'IEEE Internet of Things Journal',
    year: 2026,
    type: 'journal',
    badge: 'IEEE IoT Journal',
    note: 'Published in IEEE Internet of Things Journal. Link to be added.',
  },
  {
    title: 'iOSZoo: A Large-Scale Study of Third-Party iOS App Markets',
    authors: 'Luis Adán Saavedra del Toro, Hridoy Sankar Dutta, Alastair Beresford and Alice Hutchings',
    venue: "ACM Conference on Security and Privacy in Wireless and Mobile Networks (WiSec '26), Saarbrücken, Germany, June 30 – July 3, 2026",
    year: 2026,
    type: 'conference',
    badge: "WiSec '26",
  },
  {
    title: 'Next-Gen IoT Security using Polar Codes-based Cryptography for malware defence through quantum self-attention neural network',
    authors: 'Swati Kumari',
    venue: 'Elsevier Knowledge-Based Systems, 321, 113716',
    year: 2025,
    type: 'journal',
    badge: 'KBS',
    href: 'https://www.sciencedirect.com/science/article/pii/S0950705125007622',
  },
  {
    title: 'Securing User Identity in Web3 Social Platforms: A Post-Quantum Biometric Approach',
    authors: 'Swati Kumari, Hridoy Sankar Dutta and Hitesh Tiwari',
    venue: "6th Workshop on Secure IoT, Edge and Cloud systems (SIoTEC @ CIKM '25), The 34th ACM International Conference on Information and Knowledge Management, Seoul, Korea, November 10–15, 2025",
    year: 2025,
    type: 'conference',
    badge: "SIoTEC@CIKM '25",
    href: 'https://siotec.netsons.org/2025/index.html',
  },
  {
    title: 'YTCommentVerse: A Multi-Category Multi-Lingual YouTube Comment Corpus',
    authors: 'Hridoy Sankar Dutta and Biswadeep Khan',
    venue: "The 34th ACM International Conference on Information and Knowledge Management (CIKM '25), Seoul, Korea, November 10–15, 2025",
    year: 2025,
    type: 'conference',
    badge: "CIKM '25",
    href: 'https://arxiv.org/abs/2509.11057',
  },
  {
    title: 'Implementation of Privacy-Preserving Identifiers for the Secure Storage of Electronic Health Records on the Ethereum Blockchain',
    authors: 'Swati Kumari, Hitesh Tewari',
    venue: 'ACM Distributed Ledger Technologies: Research and Practice, 2025',
    year: 2025,
    type: 'journal',
    badge: 'DLT',
    href: 'https://www.sciencedirect.com/science/article/pii/S0950705125007622',
    note: 'Link currently points to the KBS article in the source site; verify the correct DLT DOI.',
  },
  {
    title: 'Backlinks for Sale: A First Look into Marketplaces Selling Wikipedia Backlinks',
    authors: 'Hridoy Sankar Dutta and Yanna Papadodimitraki',
    venue: "12th Annual Wiki Workshop (WikiWorkshop '25), Online, May 21–22, 2025",
    year: 2025,
    type: 'conference',
    badge: "WikiWorkshop '25",
    href: 'https://wikiworkshop.org/2025/paper/wikiworkshop_2025_paper_19.pdf',
  },
  {
    title: 'App-solutely Modded: The Rift Between Modded App Market Operators and Original Developers',
    authors: 'Luis A. Saavedra del Toro, Hridoy Sankar Dutta, Alastair Beresford, and Alice Hutchings',
    venue: "ACM ASIA Conference on Computer and Communications Security (AsiaCCS '25), Hanoi, Vietnam, August 25–29, 2025",
    year: 2025,
    type: 'conference',
    badge: "AsiaCCS '25",
    href: 'https://dl.acm.org/doi/abs/10.1145/3708821.3733883',
  },
  {
    title: 'Half-life of YouTube News Videos: Diffusion Dynamics and Predictive Factors',
    authors: 'Anahit Sargsyan, Hridoy Sankar Dutta, and Juergen Pfeffer',
    venue: '11th International Conference on Machine Learning, Optimization, and Data Science (LOD 2025), Tuscany, Italy, September 21–24, 2025',
    year: 2025,
    type: 'conference',
    badge: "LOD '25",
    href: 'https://arxiv.org/abs/2507.21187',
  },
  {
    title: 'ModZoo: A Large-Scale Study of Modded Android Apps and their Markets',
    authors: 'Luis A. Saavedra, Hridoy Sankar Dutta, Alastair Beresford, and Alice Hutchings',
    venue: "APWG Symposium on Electronic Crime Research (eCrime '24), Boston, USA, September 24–26, 2024",
    year: 2024,
    type: 'conference',
    badge: "eCrime '24",
    href: 'https://ieeexplore.ieee.org/abstract/document/10896092/',
  },
];

export const preprints: Publication[] = [
  {
    title: 'Spectral Masking and Interpolation Attack (SMIA): A Black-box Adversarial Attack against Voice Authentication and Anti-Spoofing Systems',
    authors: 'Kamel Mohammed, Hridoy Sankar Dutta, Keshav Sood, Sunil Aryal',
    venue: 'arXiv preprint',
    year: 2025,
    type: 'preprint',
    badge: 'arXiv',
    href: 'https://arxiv.org/abs/2509.07677',
  },
  {
    title: 'OpenCoderRank: AI-Driven Technical Assessments Made Easy',
    authors: 'Hridoy Sankar Dutta, Sana Ansari, Swati Kumari, Shounak Ravi Bhalerao',
    venue: 'arXiv preprint',
    year: 2025,
    type: 'preprint',
    badge: 'arXiv',
    href: 'https://arxiv.org/abs/2509.06774',
  },
  {
    title: 'A Survey of Threats Against Voice Authentication and Anti-Spoofing Systems',
    authors: 'Kamel Mohammed, Keshav Sood, Hridoy Sankar Dutta, Sunil Aryal',
    venue: 'arXiv preprint',
    year: 2025,
    type: 'preprint',
    badge: 'arXiv',
    href: 'https://arxiv.org/abs/2508.16843',
  },
];

export const funding: Funding[] = [
  {
    title: 'Faculty startup grant',
    amount: 'AUD 20,000',
    funder: 'Deakin University (AUD 10,000 per faculty)',
    years: '2024–2026',
  },
  {
    title: 'Quantum-Enhanced Network Intelligence: QSVM-Based Traffic Analysis Using Wavelets',
    amount: 'AUD 5,000',
    funder: 'Deakin Cyber Research and Innovation Centre, Deakin University',
    years: '2024–2025',
  },
  {
    title: 'Researcher Access Program',
    amount: 'USD 1,000',
    funder: 'OpenAI',
    years: '2025',
  },
  {
    title: 'Minor Equipment & Expenses Scheme to attend CIKM 2025 (Core A) Conference',
    amount: 'AUD 3,500',
    funder: 'School of Information Technology, Deakin University',
    years: '2025',
  },
  {
    title: 'Cohere Labs Catalyst Grant',
    amount: 'USD 500',
    funder: 'Cohere Labs',
    years: '2026',
  },
  {
    title: 'Peer-review ECR Support Scheme (PRESS)',
    amount: 'AUD 4,250',
    funder: 'Deakin University',
    years: '2026',
  },
];

export const tools: Tool[] = [
  {
    title: 'Cyber Jobs India',
    description:
      'A community list of cybersecurity jobs in India, collected with job descriptions for the Indian cybersecurity market.',
    href: 'https://tinyurl.com/cysoc-cyberjobsindia',
    linkLabel: 'tinyurl.com/cysoc-cyberjobsindia',
  },
  {
    title: 'Cybersecurity Interview Scenarios',
    description: 'Practice cybersecurity scenarios with responses for your interviews.',
    href: 'https://tinyurl.com/cysoc-cyberscenarios',
    linkLabel: 'tinyurl.com/cysoc-cyberscenarios',
  },
  {
    title: 'YTCommentVerse',
    description: 'A multi-category, multi-lingual YouTube comment corpus.',
    href: 'https://zenodo.org/records/15678816',
    linkLabel: 'zenodo.org/records/15678816',
  },
];

export const news: NewsItem[] = [
  { date: '2025-11-17', details: 'Please reach out if you are interested in joining our research group at any level — Postdoc, PhD or interns.' },
  { date: '2025-11-16', details: 'Our lab website is now up and live!' },
];

export const people: Person[] = [
  {
    slug: 'hridoy_dutta',
    name: 'Dr. Hridoy Sankar Dutta',
    role: 'Lecturer in Cybersecurity',
    position: 'pi',
    group: 'Principal Investigators',
    photo: '/images/people/hridoy-dutta.webp',
    website: 'https://hridaydutta123.github.io/',
    email: 'hridoy.dutta@deakin.edu.au',
    github: 'https://github.com/hridaydutta123',
    linkedin: 'https://www.linkedin.com/in/hridoy-sankar-dutta-18448a63/?ppe=1',
    shortBio: 'Lecturer in Cybersecurity, Deakin University GIFT City. Former Research Associate, University of Cambridge.',
    bio: [
      'Lecturer in Cybersecurity, Deakin University, GIFT City, India',
      'Former Research Associate at the University of Cambridge, UK',
      'Hridoy Sankar Dutta is a Lecturer (Assistant Professor) in Cyber Security at Deakin University, GIFT City, India (since July 2024). Previously, he was a Postdoctoral Research Associate in the Department of Computer Science and Technology, University of Cambridge, affiliated with the Cambridge Cybercrime Centre, where he worked with Prof. Alice Hutchings and Prof. Ross Anderson.',
      'He obtained his Ph.D. (2021) in Computer Science from Indraprastha Institute of Information Technology, Delhi, advised by Prof. Tanmoy Chakraborty. He holds an M.Tech (2017) in Computer Science and Engineering from National Institute of Technology, Durgapur, working with the Mobile Computing and Networking Research Group, and a B.Tech (2013) in Computer Science and Engineering from the Institute of Science and Technology, Gauhati University.',
      'His current research lies in data-driven cybersecurity, social network analysis and web mining.',
    ],
  },
  {
    slug: 'swati_kumari',
    name: 'Dr. Swati Kumari',
    role: 'Senior Lecturer in Cybersecurity',
    position: 'pi',
    group: 'Principal Investigators',
    photo: '/images/people/swati-kumari.webp',
    website: 'https://experts.deakin.edu.au/67171-swati-kumari',
    email: 'swati.kumari@deakin.edu.au',
    shortBio: 'Senior Lecturer in Cybersecurity, Deakin University GIFT City. Former Research Fellow, Trinity College Dublin.',
    bio: [
      'Senior Lecturer in Cybersecurity, Deakin University, GIFT City, India',
      'Former Research Associate at Trinity College, Dublin, Ireland',
      'Dr. Swati Kumari is a Senior Lecturer in Cybersecurity at Deakin University, GIFT City, India (since June 2024). Before joining Deakin, she was a Postdoctoral Research Fellow at Trinity College Dublin, Ireland, in the School of Computer Science and Statistics. Her research expertise spans IoT Security, Post-Quantum Cryptography, Federated Learning, and Blockchain Technology.',
      'With over 14 years of experience across industry, research, and academia — including her tenure at the Thapar Institute of Engineering & Technology — Dr. Swati brings extensive multidisciplinary knowledge to her academic role. She earned her Ph.D. in Computer Science from Thapar Institute of Engineering & Technology, Patiala, India.',
      "Dr. Swati's scholarly contributions include multiple publications in reputed SCI-indexed journals and international conferences. Her current research focuses on NIST-standardized post-quantum algorithms, with recent projects exploring IoT security using lattice-based cryptography, blockchain consensus mechanisms employing FALCON, and enhancing TLS security with CRYSTALS-Kyber.",
    ],
  },
  {
    slug: 'jessie_wang',
    name: 'Jessie Wang',
    role: 'Graduate / HDR Student',
    position: 'gradstudent',
    group: 'Graduate / HDR Students',
    website: 'https://experts.deakin.edu.au/67867-jessie-wang',
    shortBio: 'Graduate Researcher, Deakin University, School of Information Technology.',
    bio: ['Graduate Researcher, Deakin University, Faculty of Science Engineering and Built Environment / School of Information Technology.'],
  },
  {
    slug: 'kamel',
    name: 'Kamel Mohammed',
    role: 'Graduate / HDR Student',
    position: 'gradstudent',
    group: 'Graduate / HDR Students',
    shortBio: 'Deakin University, School of Information Technology.',
    bio: ['Deakin University, Faculty of Science Engineering and Built Environment / School of Information Technology.'],
  },
  {
    slug: 'megha_aggarwal',
    name: 'Megha Aggarwal',
    role: 'Graduate / HDR Student',
    position: 'gradstudent',
    group: 'Graduate / HDR Students',
    shortBio: 'Research Fellow, O.P. Jindal Global University.',
    bio: ['Research Fellow, O.P. Jindal Global University.'],
  },
  {
    slug: 'salem',
    name: 'Salem Mohammed A Alshahrani',
    role: 'Graduate / HDR Student',
    position: 'gradstudent',
    group: 'Graduate / HDR Students',
    shortBio: 'Graduate Researcher, Deakin University, School of Information Technology.',
    bio: ['Graduate Researcher, Deakin University, Faculty of Science Engineering and Built Environment / School of Information Technology.'],
  },
  {
    slug: 'abhijit_baruah',
    name: 'Abhijit Baruah',
    role: 'Research Intern',
    position: 'intern',
    group: 'Research Interns',
    photo: '/images/people/abhijit-baruah.webp',
    shortBio: 'Masters in Cybersecurity, Pandit Deendayal Energy University.',
    bio: ['Masters in Cybersecurity, Pandit Deendayal Energy University.'],
  },
  {
    slug: 'bidyasagar_hazarika',
    name: 'Bidyasagar Hazarika',
    role: 'Research Intern',
    position: 'intern',
    group: 'Research Interns',
    photo: '/images/people/bidyasagar-hazarika.webp',
    shortBio: 'B.E. Electronics and Communication Engineering, Assam Engineering College.',
    bio: ['Bachelors in Electronics and Communication Engineering, Assam Engineering College.'],
  },
  {
    slug: 'purnima_roy',
    name: 'Purnima Roy',
    role: 'Research Intern',
    position: 'intern',
    group: 'Research Interns',
    photo: '/images/people/purnima-roy.webp',
    shortBio: 'M.Tech CSE, Central Institute of Technology, Kokrajhar.',
    bio: ['Masters in Computer Science and Engineering, Central Institute of Technology, Kokrajhar.'],
  },
  {
    slug: 'shounak',
    name: 'Shounak Ravi Bhalerao',
    role: 'Alumni',
    position: 'alumni',
    group: 'Alumni',
    photo: '/images/people/shounak-bhalerao.webp',
    linkedin: 'https://www.linkedin.com/in/shounak-bhalerao/',
    shortBio: 'Masters in Cybersecurity (Professional), Deakin University.',
    bio: ['Masters in Cybersecurity (Professional), Deakin University, Faculty of Science Engineering and Built Environment / School of Information Technology.'],
  },
];

export const personBySlug = Object.fromEntries(people.map((p) => [p.slug, p]));
export const peopleByGroup = (group: Person['group']) => people.filter((p) => p.group === group);
export const piPeople = () => people.filter((p) => p.position === 'pi');
export const initials = (name: string) =>
  name
    .replace(/^Dr\.\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
