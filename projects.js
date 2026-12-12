// Full project catalogue. Commit counts and periods come from my own commits in each repository.
const PLAY = 'https://play.google.com/store/apps/details?id=';

const PROJECTS = [
    // Fintech
    {
        name: 'Krybon mobile app', cat: 'fintech', icon: 'krybon', org: 'Krybon Exchange LLC',
        period: 'Jan 2026 – now', commits: '620+', installs: '10K+',
        role: 'Main Flutter developer',
        text: 'Crypto exchange app: wallets with deposit and withdrawal, spot trading, real-time candle charts, convert, KYC, notifications and token-based sign-in with silent renewal.',
        tags: ['Flutter', 'Clean Architecture', 'Real-time charts'], links: [['play', PLAY + 'com.krybon'], ['web', 'https://krybon.com/']]
    },
    {
        name: 'Krybon backend and web', cat: 'fintech', icon: 'krybon', org: 'Krybon Exchange LLC',
        period: 'Aug 2026 – now', commits: '1,100+', installs: null,
        role: 'Backend and web engineer',
        text: 'Go backend (convert, wallet history, live feeds over SSE, revenue dashboard), the custody node for EVM deposits and withdrawals, the market price service, the React admin and the Next.js customer site.',
        tags: ['Go', 'Next.js', 'React', 'SSE', 'Docker'], links: [['web', 'https://krybon.com/']]
    },
    {
        name: 'Sheba Pay SDK', cat: 'fintech', icon: null, org: 'Sheba Fintech Ltd',
        period: 'Dec 2024 – Jan 2026', commits: '1,100+', installs: null,
        role: 'Main Flutter engineer on the SDK',
        text: 'E-money SDK that runs inside sManager, Sheba.xyz and DigiGO: send money, add money, bank linking, bill payment, recharge, OTP and PIN flows, KYC and the prepaid-card journey.',
        tags: ['Flutter SDK', 'Payments', 'KYC', 'Riverpod'], links: []
    },
    {
        name: 'sManager', cat: 'fintech', icon: 'smanager', org: 'Sheba Platform Ltd',
        period: 'May 2025 – Nov 2026', commits: '200+', installs: '1M+',
        role: 'Sheba Pay features inside the app',
        text: 'Business app for small merchants. I built the Sheba Pay home screen, bill-payment services, transaction history with date and type filters, supplier payment with OTP, and wrote the KYC and user-journey documentation.',
        tags: ['Flutter', 'Bill payment', 'Transactions'], links: [['play', PLAY + 'xyz.sheba.managerapp'], ['apple', 'https://apps.apple.com/vn/app/sheba-manager/id6738626092']]
    },
    {
        name: 'Sheba.xyz', cat: 'fintech', icon: 'shebaxyz', org: 'Sheba Platform Ltd',
        period: 'Jan 2025 – Dec 2026', commits: '210+', installs: '1M+',
        role: 'Wallet integration and releases',
        text: 'Service marketplace for households. I integrated the Sheba Pay wallet and KYC submission, reworked the checkout coupon card, added a VPN connection gate, moved the app to Android SDK 35 and shipped the releases.',
        tags: ['Flutter', 'Wallet', 'Release'], links: [['play', PLAY + 'xyz.sheba.customersapp'], ['apple', 'https://apps.apple.com/vn/app/sheba-xyz-service-platform/id1399019504']]
    },
    {
        name: 'Sheba Partner', cat: 'fintech', icon: 'spartner', org: 'Sheba.xyz (consulting)',
        period: 'Apr 2025 – Nov 2026', commits: '90+', installs: '1K+',
        role: 'Legacy app migration to Flutter',
        text: 'Moved the legacy partner app to Flutter in phases: accounting and due tracker, withdrawals, recharge and payment links, NID-based KYC, service orders, growth reports and a Bluetooth ESC/POS receipt printer.',
        tags: ['Flutter', 'Migration', 'Bluetooth printing'], links: [['play', PLAY + 'xyz.sheba.partner']]
    },
    {
        name: 'REMITnGO', cat: 'fintech', icon: 'remitngo', org: 'BRAC Saajan',
        period: 'May 2024 – Oct 2024', commits: '160+', installs: '5K+',
        role: 'Flutter developer',
        text: 'Cross-border money transfer app. I built the face liveness check, registration and OTP screens, the three payment pages, beneficiary bank checks and fixed iOS foreground push notifications.',
        tags: ['Flutter', 'Liveness', 'Remittance'], links: [['play', PLAY + 'com.remitngo.bsel'], ['apple', 'https://apps.apple.com/us/app/remitngo/id1494279671']]
    },
    {
        name: 'sPay Merchant SDK', cat: 'fintech', icon: null, org: 'Sheba Fintech Ltd',
        period: 'Jun 2025', commits: '35+', installs: null,
        role: 'Flutter engineer',
        text: 'Merchant-side payment SDK: transfer money, add money, mobile recharge, contact search, and a KYC flow with face scan and agreement acceptance.',
        tags: ['Flutter SDK', 'KYC face scan'], links: []
    },
    {
        name: 'DigiGO', cat: 'fintech', icon: 'digigo', org: 'Sheba Platform Ltd',
        period: 'Apr 2025 – Oct 2026', commits: '60+', installs: '10K+',
        role: 'Stability and release work',
        text: 'HR and payroll app for companies. I added Firebase Crashlytics, fixed notification and pagination handling, cleaned up the API layer and prepared release builds.',
        tags: ['Flutter', 'Crashlytics', 'Refactoring'], links: [['play', PLAY + 'xyz.sheba.emanager'], ['apple', 'https://apps.apple.com/vn/app/digigo-hr-management-app/id1491939278']]
    },
    {
        name: 'Sheba Pay reporting service', cat: 'fintech', icon: null, org: 'Sheba Fintech Ltd',
        period: 'Nov – Dec 2025', commits: '40', installs: null,
        role: 'Backend contribution (Node.js, TypeScript)',
        text: 'Added the daily transaction summary endpoints the apps use, including per-merchant summaries, date ranges and category filters, and optimised the query behind them.',
        tags: ['Node.js', 'TypeScript', 'REST API'], links: []
    },

    // Health
    {
        name: 'Daktar-e', cat: 'health', icon: 'daktare', org: 'Healthcare Information System Ltd',
        period: 'Apr 2026 – now', commits: '900+', installs: '100K+',
        role: 'Flutter developer (contract)',
        text: 'Patient telemedicine app. I work on instant consultation calls, pathology sample collection and tracking, insurance payments and claims, subscriptions, family health records and the appointment booking flow.',
        tags: ['Flutter', 'Riverpod', 'Video calls', 'Payments'], links: [['play', PLAY + 'com.hislbd.daktarbhai'], ['apple', 'https://apps.apple.com/us/app/daktar-e/id1489638121']]
    },
    {
        name: 'MDaktar', cat: 'health', icon: 'mdaktar', org: 'Healthcare Information System Ltd',
        period: 'Mar 2026 – now', commits: '470+', installs: '1K+',
        role: 'Flutter developer (contract)',
        text: 'Doctor and pharmacist app. I built Voice Rx (dictate a prescription by voice), the prescription editor, pharmacist flow, practitioner schedule, session handling, and the automated Play Store and App Store release setup.',
        tags: ['Flutter', 'Voice Rx', 'CI/CD'], links: [['play', PLAY + 'hislbd.mdaktar'], ['apple', 'https://apps.apple.com/us/app/mdaktar/id6761079835']]
    },

    // EdTech
    {
        name: 'LivQuiz', cat: 'edtech', icon: null, org: 'Liv Quiz Inc. (via Upwork)',
        period: 'Nov 2023 – Oct 2025', commits: '2,100+', installs: null,
        role: 'Lead Flutter developer',
        text: 'Live classroom quiz app. I built real-time game rooms over WebSocket, quiz creation (multiple choice, open-ended, photo choice, flashcards), QR join, the quiz library, tablet layouts, offline detection and in-app updates.',
        tags: ['Flutter', 'WebSocket', 'Real-time'], links: []
    },
    {
        name: 'Softmax Online School', cat: 'edtech', icon: 'softmax', org: 'Softmax Ltd',
        period: 'Mar 2024 – Jan 2025', commits: '1,200+', installs: '100K+',
        role: 'Senior Software Engineer',
        text: 'Learning app for engineering students. I built HLS video playback with quality selection, video download and offline viewing, OTP autofill, e-books, audio, events and push notifications.',
        tags: ['Flutter', 'HLS', 'Offline video'], links: [['play', PLAY + 'com.soslearning.softmax']]
    },
    {
        name: 'BTEB Student App', cat: 'edtech', icon: null, org: 'Freelance',
        period: 'May – Jun 2023', commits: '20+', installs: null,
        role: 'Flutter developer',
        text: 'Student app for polytechnic students with notices, regulations and study tools, built with GetX.',
        tags: ['Flutter', 'GetX'], links: []
    },

    // Mobility
    {
        name: 'Shuttle', cat: 'mobility', icon: 'shuttle', org: 'Shuttle',
        period: 'May 2022 – Jan 2024', commits: '120+', installs: '50K+',
        role: 'Software Engineer',
        text: 'Pick and drop, car rental and travel packages. I built the rental booking flow, pickup and drop-off with maps, booking summary, partial payment, payment status and the My Trips screens.',
        tags: ['Flutter', 'Google Maps', 'Payments'], links: [['play', PLAY + 'com.easytransport.shuttle'], ['apple', 'https://apps.apple.com/us/app/shuttle-pick-drop-service/id1459741215']]
    },
    {
        name: 'Partner App by Shuttle', cat: 'mobility', icon: 'shuttle-partner', org: 'Shuttle',
        period: '2022 – 2023', commits: null, installs: '1K+',
        role: 'Software Engineer',
        text: 'Driver app for daily routes, trip details and transit operations.',
        tags: ['Flutter', 'Maps'], links: [['play', PLAY + 'com.easytransport.shuttle.driver'], ['apple', 'https://apps.apple.com/us/app/partner-app-by-shuttle/id1619924316']]
    },

    // Commerce & social
    {
        name: 'Walima', cat: 'commerce', icon: 'walima', org: 'Walima LLC',
        period: 'Jan 2026 – Nov 2026', commits: '390+', installs: null,
        role: 'Flutter developer',
        text: 'Muslim marriage app. I built OTP and Google sign-in, multi-step profile onboarding, photo upload with cropping, match discovery and connection requests, real-time chat, premium upgrade and localisation.',
        tags: ['Flutter', 'Riverpod', 'Socket.IO'], links: [['play', PLAY + 'com.walima.matrimony']]
    },
    {
        name: 'B-Haat platform', cat: 'commerce', icon: null, org: 'B-Haat (SaaS) · live shop: Bhaishops',
        period: 'Oct 2026 – now', commits: '230+', installs: null,
        role: 'Full-stack developer',
        text: 'Online shop SaaS. Go backend for catalogue, checkout, orders, stock, delivery and promotions; Next.js storefront with Meta Pixel, Google Analytics, Clarity and Sentry; React merchant dashboard with a sales and marketing view.',
        tags: ['Go', 'Next.js', 'React', 'Sentry', 'Clarity'], links: [['web', 'https://bhaishops.com']]
    },
    {
        name: 'B-Haat Merchant', cat: 'commerce', icon: null, org: 'B-Haat',
        period: 'Oct 2026 – now', commits: '30+', installs: null,
        role: 'Flutter developer',
        text: 'Merchant and staff app for an online shop platform: orders and every order action, products and stock, customers and payments, delivery zones, promotions, staff roles, storefront design and sales reports, in Bangla and English.',
        tags: ['Flutter', 'E-commerce', 'Bangla'], links: []
    },
    {
        name: 'Sendify', cat: 'commerce', icon: 'sendify', org: 'Client project',
        period: 'Sep 2025 – Nov 2026', commits: '110+', installs: null,
        role: 'Flutter developer',
        text: 'Fax, scan, PDF and resume app. I built Google and Apple sign-in, OTP verification, premium plans with coupons, and payments through Apple Pay, PayPal and Stripe.',
        tags: ['Flutter', 'Apple Pay', 'Stripe'], links: [['play', PLAY + 'com.adbiyas.sendify']]
    },

    // Own products & open source
    {
        name: 'BDIX Network Tester', cat: 'own', icon: 'bdix', org: 'My own app',
        period: 'Sep 2026 – now', commits: '40', installs: '1K+',
        role: 'Sole developer and publisher',
        text: 'Finds which BDIX servers work on your connection. Server scanning and ISP detection, live TV and video playback with subtitles, background downloads, remote-configured server list, community feedback, analytics and in-app updates.',
        tags: ['Flutter', 'MediaKit', 'Firebase'], links: [['play', PLAY + 'bdix.tester']]
    },
    {
        name: 'ns_player', cat: 'own', icon: null, org: 'Open source',
        period: '2024 – 2025', commits: null, installs: null,
        role: 'Author and maintainer',
        text: 'HLS (.m3u8) video player package for Flutter with quality selection, playback controls and fullscreen on Android and iOS. Published on pub.dev under the MIT licence.',
        tags: ['Dart package', 'HLS', 'MIT'], links: [['pub', 'https://pub.dev/packages/ns_player'], ['github', 'https://github.com/Nurullah-Sadekin/ns_player']]
    }
];

const CATEGORIES = [
    ['all', 'All'],
    ['fintech', 'Fintech & crypto'],
    ['health', 'HealthTech'],
    ['edtech', 'EdTech'],
    ['mobility', 'Mobility'],
    ['commerce', 'Commerce & social'],
    ['own', 'Own & open source']
];
