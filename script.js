// ================= CAMPUS WHISPER APP LOGIC =================

// ----- Mock Seed Data -----
const INITIAL_WHISPERS = [
    {
        id: "w-1",
        content: "I accidentally submitted my biology lab report with the file title 'Useless Lab Report Final Draft 2'. The TA graded it and just wrote 'Agree. 9/10.' in the feedback comments. Absolute legend.",
        tag: "Confessions",
        bgGradient: 5,
        alias: "BioSurvivor",
        upvotes: 145,
        comments: [
            { author: "Anon22", text: "TAs are either the most chill people or pure evil, no in-between.", timestamp: Date.now() - 1000 * 60 * 45 },
            { author: "StressedSenior", text: "You got lucky! My prof would have given me a zero for 'academic disrespect' haha.", timestamp: Date.now() - 1000 * 60 * 20 }
        ],
        timestamp: Date.now() - 1000 * 60 * 60 * 2, // 2h ago
        flagged: false
    },
    {
        id: "w-2",
        content: "To the girl with the emerald green headphones in the engineering block canteen... you dropped your student ID card on Tuesday. I turned it into the reception desk. Hope you got it back!",
        tag: "Crushes",
        bgGradient: 1,
        alias: "LibraryLurker",
        upvotes: 84,
        comments: [
            { author: "HelpfulSoul", text: "This is so wholesome! Hopefully she reads this.", timestamp: Date.now() - 1000 * 60 * 90 }
        ],
        timestamp: Date.now() - 1000 * 60 * 60 * 5, // 5h ago
        flagged: false
    },
    {
        id: "w-3",
        content: "Our campus cafeteria coffee is basically warm puddle water mixed with absolute disappointment. And yet, here I am, standing in line buying my third cup of the day. Please help.",
        tag: "General",
        bgGradient: 3,
        alias: "CaffeineFiend",
        upvotes: 56,
        comments: [
            { author: "EspressoShot", text: "Try the bakery coffee in the basement of building B. It is 10x better and cheaper!", timestamp: Date.now() - 1000 * 60 * 120 },
            { author: "TiredTA", text: "Honestly same. I think they put something addictive in it.", timestamp: Date.now() - 1000 * 60 * 60 }
        ],
        timestamp: Date.now() - 1000 * 60 * 60 * 8, // 8h ago
        flagged: false
    },
    {
        id: "w-4",
        content: "Professor Henderson's lecture slides are literally just copy-pasted screenshots of Wikipedia paragraphs. But then he forbids us from citing Wikipedia in our research papers. The irony is killing me.",
        tag: "Professors",
        bgGradient: 2,
        alias: "AnonEng",
        upvotes: 92,
        comments: [
            { author: "CuriousCat", text: "Is this for Advanced Mechanics? Because he does the exact same thing there.", timestamp: Date.now() - 1000 * 60 * 180 }
        ],
        timestamp: Date.now() - 1000 * 60 * 60 * 12, // 12h ago
        flagged: false
    },
    {
        id: "w-5",
        content: "Honestly, how does anyone pass Calculus II? I have read the textbook chapter summaries three times and it still looks like alien hieroglyphics. Anyone want to form an emergency study group?",
        tag: "Academic",
        bgGradient: 0,
        alias: "MathIsPain",
        upvotes: 39,
        comments: [
            { author: "GradStudent", text: "Count me in! I am struggling with integration by parts.", timestamp: Date.now() - 1000 * 60 * 200 },
            { author: "TutoringCenter", text: "Free peer tutoring is available on Tuesdays in Room 204!", timestamp: Date.now() - 1000 * 60 * 150 }
        ],
        timestamp: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
        flagged: false
    },
    {
        id: "w-6",
        content: "Just finished the physics midterm exam. Pretty sure the class average is going to be in the single digits. Who is ready to cry together in the courtyard under the clocktower?",
        tag: "Exams",
        bgGradient: 4,
        alias: "FutureDropout",
        upvotes: 73,
        comments: [
            { author: "PhysicsMajor", text: "That question 4 was completely unhinged. We never covered that in class.", timestamp: Date.now() - 1000 * 60 * 300 }
        ],
        timestamp: Date.now() - 1000 * 60 * 60 * 28, // 1.2 days ago
        flagged: false
    }
];

// ----- App State -----
let whispers = [];
let userUpvotes = []; // Track upvoted IDs to prevent spam voting
let currentUser = null;
let userReactions = {}; // Track user reactions per post: { postId: emoji }
let pollVotes = {}; // Track user votes per poll: { postId: optionIndex }
let userBookmarks = []; // Track bookmarked post IDs
let notifications = []; // Notifications array: { id, text, time, read }
let bannedKeywords = [];
let deletedCount = 0;
let auditLogs = [];
let simulationTypingTimer = null;
let simulationCommentTimer = null;

// Seed datasets for the 5 new sections
const INITIAL_EXAM_RESOURCES = [
    {
        id: 'er-1',
        title: 'Data Structures & Algorithms - Midterm 2025',
        subject: 'Data Structures',
        code: 'CSE201',
        branch: 'CSE',
        sem: '3',
        cat: 'PYQ',
        desc: 'DSA Midterm question paper from last semester. Covers AVL trees, hashing collisions, and graph traversal algorithms.',
        file: 'DSA_Midterm_2025.pdf',
        size: '1.4 MB',
        timestamp: Date.now() - 1000 * 3600 * 24 * 5,
        flagged: false
    },
    {
        id: 'er-2',
        title: 'Database Management Systems - Normalization Cheat Sheet',
        subject: 'DBMS',
        code: 'CSE302',
        branch: 'CSE',
        sem: '5',
        cat: 'Notes',
        desc: 'Complete revision notes explaining 1NF, 2NF, 3NF, and BCNF. Highly detailed with step-by-step table decomposition examples.',
        file: 'DBMS_Normalization_CheatSheet.pdf',
        size: '2.1 MB',
        timestamp: Date.now() - 1000 * 3600 * 24 * 3,
        flagged: false
    },
    {
        id: 'er-3',
        title: 'Basic Electronics Lab Syllabus & Practical Exam Guides',
        subject: 'Basic Electronics',
        code: 'ECE101',
        branch: 'ECE',
        sem: '1',
        cat: 'Syllabus',
        desc: 'Official lab manual syllabus and tips on circuit breadboard troubleshooting for electrical freshman labs.',
        file: 'ECE101_Lab_Manual.pdf',
        size: '950 KB',
        timestamp: Date.now() - 1000 * 3600 * 24 * 10,
        flagged: false
    },
    {
        id: 'er-4',
        title: 'Thermodynamics Formulas & Efficiency Cycles Summary',
        subject: 'Thermodynamics',
        code: 'ME202',
        branch: 'ME',
        sem: '4',
        cat: 'Tips',
        desc: 'Must-know formulas for solving Carnot, Otto, and Diesel cycle calculations. Hand-written sheet with tips.',
        file: 'Thermodynamics_CheatSheet.pdf',
        size: '1.1 MB',
        timestamp: Date.now() - 1000 * 3600 * 24 * 2,
        flagged: false
    }
];

const INITIAL_PROFESSORS = [
    {
        id: 'prof-1',
        name: 'Dr. Alan Turing',
        dept: 'CSE',
        subject: 'Theory of Computation',
        tags: ['Theoretical', 'Organized', 'Fair Grader'],
        helpfulRating: 4.8,
        doubtRating: 4.6,
        reviews: [
            {
                id: 'pr-1',
                helpfulRating: 5,
                doubtRating: 5,
                tags: ['Theoretical', 'Organized'],
                comment: 'Incredible lectures! Explains state machines and automata with great clarity. Exams are challenging but very fair.',
                timestamp: Date.now() - 1000 * 3600 * 48,
                flagged: false
            }
        ]
    },
    {
        id: 'prof-2',
        name: 'Dr. Grace Hopper',
        dept: 'CSE',
        subject: 'Compiler Design',
        tags: ['Practical', 'Chill', 'Industry Focused'],
        helpfulRating: 4.9,
        doubtRating: 4.7,
        reviews: [
            {
                id: 'pr-2',
                helpfulRating: 5,
                doubtRating: 5,
                tags: ['Practical', 'Chill'],
                comment: 'Amazing guidance. Super approachable for project discussions and code reviews. You will enjoy her assignments.',
                timestamp: Date.now() - 1000 * 3600 * 24,
                flagged: false
            }
        ]
    },
    {
        id: 'prof-3',
        name: 'Prof. Nikola Tesla',
        dept: 'ECE',
        subject: 'Electromagnetic Fields',
        tags: ['Fast Paced', 'Genius', 'Hard Exams'],
        helpfulRating: 3.8,
        doubtRating: 4.0,
        reviews: [
            {
                id: 'pr-3',
                helpfulRating: 4,
                doubtRating: 4,
                tags: ['Genius', 'Fast Paced'],
                comment: 'Brilliant teacher but moves extremely fast. Make sure to read textbooks ahead of class. Office hours are a lifesaver.',
                timestamp: Date.now() - 1000 * 3600 * 72,
                flagged: false
            }
        ]
    },
    {
        id: 'prof-4',
        name: 'Dr. James Watt',
        dept: 'ME',
        subject: 'Applied Mechanics',
        tags: ['Hands-on', 'Strict Attendance', 'Helpful'],
        helpfulRating: 4.2,
        doubtRating: 4.4,
        reviews: [
            {
                id: 'pr-4',
                helpfulRating: 4,
                doubtRating: 4,
                tags: ['Hands-on', 'Helpful'],
                comment: 'Enforces strict lab rules and attendance, but handles mechanics doubt solving with extreme patience.',
                timestamp: Date.now() - 1000 * 3600 * 120,
                flagged: false
            }
        ]
    }
];

const INITIAL_CANTEEN_ITEMS = [
    {
        id: 'food-1',
        name: 'Special Veg Thali 🍱',
        price: 'Rs. 80',
        rating: 4.5,
        category: 'Meals',
        votes: 45
    },
    {
        id: 'food-2',
        name: 'Double Cheese Pizza 🍕',
        price: 'Rs. 120',
        rating: 4.8,
        category: 'Snacks',
        votes: 85
    },
    {
        id: 'food-3',
        name: 'Crispy Samosa (2 pcs) 🥟',
        price: 'Rs. 25',
        rating: 4.2,
        category: 'Snacks',
        votes: 60
    },
    {
        id: 'food-4',
        name: 'Chilled Mango Lassi 🥤',
        price: 'Rs. 40',
        rating: 4.6,
        category: 'Drinks',
        votes: 40
    }
];

const INITIAL_CANTEEN_REVIEWS = [
    {
        id: 'cr-1',
        foodId: 'food-2',
        foodName: 'Double Cheese Pizza 🍕',
        rating: 5,
        comment: 'Absolutely amazing pizza! Tons of cheese and crust was super crisp today. Best snack on campus.',
        timestamp: Date.now() - 1000 * 3600 * 3,
        flagged: false
    },
    {
        id: 'cr-2',
        foodId: 'food-1',
        foodName: 'Special Veg Thali 🍱',
        rating: 4,
        comment: 'Good portions for the price. The paneer butter masala was really flavorful. Recommended for lunch.',
        timestamp: Date.now() - 1000 * 3600 * 8,
        flagged: false
    }
];

const INITIAL_CAMPUS_UPDATES = [
    {
        id: 'cu-1',
        title: 'Annual Coding Hackathon registration open! 💻',
        cat: 'Events',
        contact: 'ACM Student Chapter',
        desc: 'Sign up for a 24-hour dev sprint. Prizes worth Rs. 50k up for grabs. Teams of up to 4 allowed. Register at link in bio.',
        timestamp: Date.now() - 1000 * 3600 * 5,
        flagged: false
    },
    {
        id: 'cu-2',
        title: 'IEEE Club General Body Meeting next Tuesday 📢',
        cat: 'Announcements',
        contact: 'IEEE Secretary',
        desc: 'Discussing projects for next semester and core committee selections. High tea will be provided after the session.',
        timestamp: Date.now() - 1000 * 3600 * 18,
        flagged: false
    },
    {
        id: 'cu-3',
        title: 'Fee Payment Deadline Reminder ⏰',
        cat: 'Reminders',
        contact: 'Finance Office',
        desc: 'Please pay your semester fees by May 30th to avoid late registration charges or library clearance holds.',
        timestamp: Date.now() - 1000 * 3600 * 36,
        flagged: false
    },
    {
        id: 'cu-4',
        title: 'Lost keys with a blue guitar keychain 🔍',
        cat: 'LostAndFound',
        contact: 'A. Patel (Block B)',
        desc: 'Lost them near the library or cafeteria courtyard. If found, please drop them at the main reception desk.',
        timestamp: Date.now() - 1000 * 3600 * 12,
        flagged: false
    }
];

const INITIAL_RESOURCES_LIBRARY = [
    {
        id: 'rl-1',
        name: 'CGPA & SGPA Excel Calculator Template',
        cat: 'Others',
        link: 'https://docs.google.com/spreadsheets/mock',
        desc: 'A simple Google spreadsheet tool to calculate target GPAs based on current grade point averages and credit counts.',
        timestamp: Date.now() - 1000 * 3600 * 24 * 8,
        flagged: false
    },
    {
        id: 'rl-2',
        name: 'Full Interactive Campus Vector Map',
        cat: 'Guides',
        link: 'https://campusmap.example.com',
        desc: 'High resolution digital vector map showing classroom numbers, shortcuts, student common rooms, and parking zones.',
        timestamp: Date.now() - 1000 * 3600 * 24 * 12,
        flagged: false
    },
    {
        id: 'rl-3',
        name: 'Math II Laplace & Fourier Transform Sheet',
        cat: 'Formulas',
        link: 'https://drive.google.com/laplace_fourier',
        desc: 'Two-page quick reference PDF sheet containing all standard Laplace transforms, Fourier series coefficients, and properties.',
        timestamp: Date.now() - 1000 * 3600 * 24 * 2,
        flagged: false
    },
    {
        id: 'rl-4',
        name: 'Competitive Programming C++ Template Code',
        cat: 'Codes',
        link: 'https://github.com/cptemplate',
        desc: 'CP code template containing fast I/O setup, pre-written GCD, modular inverse, BFS/DFS traversal structures, and macro shortcuts.',
        timestamp: Date.now() - 1000 * 3600 * 24 * 1,
        flagged: false
    }
];

// State arrays loaded from localStorage or initialized with seed data
let examResources = [];
let professors = [];
let canteenItems = [];
let canteenReviews = [];
let campusUpdates = [];
let resourcesLibrary = [];

// Filter & search states
let currentExamSearch = '';
let currentExamBranch = 'all';
let currentExamSem = 'all';
let currentExamCat = 'all';
let examTimeout = null;

let currentProfSearch = '';
let currentProfDept = 'all';
let profTimeout = null;

let currentCanteenFilter = 'all';
let canteenTimeout = null;

let currentUpdatesFilter = 'all';
let updatesTimeout = null;

let currentResourcesSearch = '';
let currentResourcesFolder = 'all';
let resourcesTimeout = null;

// Global Modal Opening/Closing Helper Functions
window.openModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
};

window.closeModal = function(modalId) {
    if (modalId && typeof modalId === 'string') {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    } else {
        // Fallback for comments modal or standard click
        const overlay = document.getElementById('comment-modal');
        if (overlay) {
            overlay.classList.remove('active');
            overlay.classList.add('hidden');
            document.body.style.overflow = '';
        }
        activeCommentWhisperId = null;
        const commentInput = document.getElementById('modal-comment-input');
        if (commentInput) commentInput.value = '';

        if (simulationTypingTimer) clearTimeout(simulationTypingTimer);
        if (simulationCommentTimer) clearTimeout(simulationCommentTimer);
        simulationTypingTimer = null;
        simulationCommentTimer = null;
    }
};

// ----- Dom Elements -----
const sections = document.querySelectorAll('.view-section');
const navLinks = document.querySelectorAll('.nav-link');
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');
const fabCreateBtn = document.getElementById('fab-create-btn');

// Preset avatars list
const PRESET_AVATARS = [
    { id: 'av-1', emoji: '🦊' },
    { id: 'av-2', emoji: '🐱' },
    { id: 'av-3', emoji: '🐼' },
    { id: 'av-4', emoji: '🐸' },
    { id: 'av-5', emoji: '🐨' },
    { id: 'av-6', emoji: '🦁' },
    { id: 'av-7', emoji: '🦄' },
    { id: 'av-8', emoji: '🦉' }
];

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initData();
    initApp();
    setupNavigation();
    setupCreateForm();
    setupFiltersAndSorts();
    setupSearch();
    setupSettings();
    setupAboutFAQ();
    setupCommentsModal();
    setupAuth();
    setupNotifications();
    setupActivitySimulation();
    setupReportReasonsModal();
    setupAdminDashboard();
    
    // Premium sections setup
    setupExamHub();
    setupProfInfo();
    setupCanteen();
    setupUpdates();
    setupResourcesLibrary();
});

// Seed data or load from localStorage
function initData() {
    const storedWhispers = localStorage.getItem('cw_whispers');
    if (!storedWhispers) {
        // Build initial seed whispers with reactions map and views count
        const seedWhispers = INITIAL_WHISPERS.map(w => ({
            ...w,
            type: 'text',
            views: Math.floor(Math.random() * (1420 - 124 + 1)) + 124,
            reactions: { '🔥': 0, '💖': 0, '😂': 0, '😢': 0, '😮': 0, '🤫': 0 }
        }));
        localStorage.setItem('cw_whispers', JSON.stringify(seedWhispers));
        whispers = seedWhispers;
    } else {
        whispers = JSON.parse(storedWhispers);
        // Ensure structure matches
        whispers.forEach(w => {
            if (!w.reactions) {
                w.reactions = { '🔥': 0, '💖': 0, '😂': 0, '😢': 0, '😮': 0, '🤫': 0 };
            }
            if (!w.type) {
                w.type = 'text';
            }
            if (w.views === undefined) {
                w.views = Math.floor(Math.random() * (1420 - 124 + 1)) + 124;
            }
        });
    }

    const storedUpvotes = localStorage.getItem('cw_user_upvotes');
    userUpvotes = storedUpvotes ? JSON.parse(storedUpvotes) : [];

    const storedUser = localStorage.getItem('cw_current_user');
    currentUser = storedUser ? JSON.parse(storedUser) : null;

    const storedReactions = localStorage.getItem('cw_user_reactions');
    userReactions = storedReactions ? JSON.parse(storedReactions) : {};

    const storedPollVotes = localStorage.getItem('cw_poll_votes');
    pollVotes = storedPollVotes ? JSON.parse(storedPollVotes) : {};

    const storedBookmarks = localStorage.getItem('cw_user_bookmarks');
    userBookmarks = storedBookmarks ? JSON.parse(storedBookmarks) : [];

    // Seed data or load from localStorage
    const storedNotifications = localStorage.getItem('cw_notifications');
    if (storedNotifications) {
        notifications = JSON.parse(storedNotifications);
    } else {
        notifications = [
            {
                id: 'n-1',
                text: 'Welcome to Campus Whisper! Speak freely, stay anonymous. 🤫',
                timestamp: Date.now() - 1000 * 60 * 10,
                read: false
            },
            {
                id: 'n-2',
                text: 'Trend alert: #Crushes is hot right now. View trending confessions! 🔥',
                timestamp: Date.now() - 1000 * 60 * 30,
                read: false
            }
        ];
        localStorage.setItem('cw_notifications', JSON.stringify(notifications));
    }

    const storedKeywords = localStorage.getItem('cw_banned_keywords');
    if (storedKeywords) {
        bannedKeywords = JSON.parse(storedKeywords);
    } else {
        bannedKeywords = ['examleak', 'hack', 'cheat', 'doxx', 'leak'];
        localStorage.setItem('cw_banned_keywords', JSON.stringify(bannedKeywords));
    }

    const storedDeleted = localStorage.getItem('cw_deleted_count');
    deletedCount = storedDeleted ? parseInt(storedDeleted, 10) : 0;

    const storedAudit = localStorage.getItem('cw_audit_logs');
    if (storedAudit) {
        auditLogs = JSON.parse(storedAudit);
    } else {
        auditLogs = [
            {
                timestamp: Date.now() - 1000 * 60 * 60,
                type: 'system',
                text: 'Moderation system initialized.'
            }
        ];
        localStorage.setItem('cw_audit_logs', JSON.stringify(auditLogs));
    }

    // Initialize/sync premium sections
    const storedExam = localStorage.getItem('cw_exam_resources');
    if (storedExam) {
        examResources = JSON.parse(storedExam);
    } else {
        examResources = INITIAL_EXAM_RESOURCES;
        localStorage.setItem('cw_exam_resources', JSON.stringify(examResources));
    }

    const storedProfs = localStorage.getItem('cw_professors');
    if (storedProfs) {
        professors = JSON.parse(storedProfs);
    } else {
        professors = INITIAL_PROFESSORS;
        localStorage.setItem('cw_professors', JSON.stringify(professors));
    }

    const storedCanteenItems = localStorage.getItem('cw_canteen_items');
    if (storedCanteenItems) {
        canteenItems = JSON.parse(storedCanteenItems);
    } else {
        canteenItems = INITIAL_CANTEEN_ITEMS;
        localStorage.setItem('cw_canteen_items', JSON.stringify(canteenItems));
    }

    const storedCanteenReviews = localStorage.getItem('cw_canteen_reviews');
    if (storedCanteenReviews) {
        canteenReviews = JSON.parse(storedCanteenReviews);
    } else {
        canteenReviews = INITIAL_CANTEEN_REVIEWS;
        localStorage.setItem('cw_canteen_reviews', JSON.stringify(canteenReviews));
    }

    const storedUpdates = localStorage.getItem('cw_campus_updates');
    if (storedUpdates) {
        campusUpdates = JSON.parse(storedUpdates);
    } else {
        campusUpdates = INITIAL_CAMPUS_UPDATES;
        localStorage.setItem('cw_campus_updates', JSON.stringify(campusUpdates));
    }

    const storedResourcesLib = localStorage.getItem('cw_resources_library');
    if (storedResourcesLib) {
        resourcesLibrary = JSON.parse(storedResourcesLib);
    } else {
        resourcesLibrary = INITIAL_RESOURCES_LIBRARY;
        localStorage.setItem('cw_resources_library', JSON.stringify(resourcesLibrary));
    }

    const storedCrowd = localStorage.getItem('cw_canteen_crowd_status') || 'Low';
    localStorage.setItem('cw_canteen_crowd_status', storedCrowd);
}

// Initial configs (Themes, Text scale, online counts)
function initApp() {
    // Initialize particles background canvas
    initParticlesBg();

    // Theme load
    const savedTheme = localStorage.getItem('cw_theme') || 'theme-indigo';
    document.body.className = savedTheme;
    
    const themeBtns = document.querySelectorAll('.theme-select-btn');
    themeBtns.forEach(btn => {
        if (btn.getAttribute('data-theme') === savedTheme) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Font size load
    const savedFontSize = localStorage.getItem('cw_font_size') || '16';
    document.documentElement.style.setProperty('--base-font-size', savedFontSize + 'px');
    const fontSlider = document.getElementById('settings-font-slider');
    const fontPreview = document.getElementById('font-size-preview-val');
    if (fontSlider && fontPreview) {
        fontSlider.value = savedFontSize;
        fontPreview.textContent = savedFontSize + 'px';
    }

    // Initialize stats updates
    updateLiveOnlineCounter();
    setInterval(updateLiveOnlineCounter, 8000); // randomize online counter periodically

    updateHeaderProfile();
    updateNotificationsUI();

    // Initial render of sections content
    renderHome();
    renderFeed();
    renderTrending();
    renderCategories();
    renderStats();

    // Premium sections render
    renderExamHub();
    renderProfInfo();
    renderCanteen();
    renderUpdates();
    renderResourcesLibrary();
}

// ----- SPA Navigation Router -----
function setupNavigation() {
    // Nav links click event
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            navigateTo(target);
        });
    });

    // Mobile Nav links click event
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            navigateTo(target);
        });
    });

    // Logo click goes home
    document.getElementById('nav-logo').addEventListener('click', () => {
        navigateTo('home');
    });

    // Hamburger Mobile Menu Drawer Toggle
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Floating action button goes to create screen
    fabCreateBtn.addEventListener('click', () => {
        navigateTo('create');
    });

    // URL Hash Routing Support
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.substring(1);
        if (hash) {
            if (hash.startsWith('feed?')) {
                const params = new URLSearchParams(hash.split('?')[1]);
                const category = params.get('category');
                if (category) {
                    setFeedFilter(category);
                }
                navigateTo('feed');
            } else {
                navigateTo(hash);
            }
        }
    });

    // Handle initial hash load if present
    const initialHash = window.location.hash.substring(1);
    if (initialHash) {
        if (initialHash.startsWith('feed?')) {
            const params = new URLSearchParams(initialHash.split('?')[1]);
            const category = params.get('category');
            if (category) setFeedFilter(category);
            navigateTo('feed');
        } else {
            navigateTo(initialHash);
        }
    }
}

// Global Nav Router Function
window.navigateTo = function(targetSection) {
    // Hide all sections
    sections.forEach(sec => sec.classList.remove('active'));
    
    // Show target section
    const targetEl = document.getElementById(`section-${targetSection}`);
    if (targetEl) {
        targetEl.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Update active nav-link classes
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('data-target') === targetSection) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Update active mobile nav-link classes
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
    mobileNavLinks.forEach(link => {
        if (link.getAttribute('data-target') === targetSection) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Update URL hash without causing loop
    history.pushState(null, null, `#${targetSection}`);

    // Hide FAB on create/settings sections to keep layout clean
    if (targetSection === 'create' || targetSection === 'settings') {
        fabCreateBtn.classList.add('hidden');
    } else {
        fabCreateBtn.classList.remove('hidden');
    }

    // Close mobile menu drawer if open
    menuToggle.classList.remove('active');
    navMenu.classList.remove('active');

    // Section specific dynamic updates on route load
    if (targetSection === 'home') {
        renderHome();
    } else if (targetSection === 'feed') {
        renderFeed();
    } else if (targetSection === 'trending') {
        renderTrending();
    } else if (targetSection === 'categories') {
        renderCategories();
    } else if (targetSection === 'stats') {
        renderStats();
    } else if (targetSection === 'admin') {
        renderAdminDashboard();
    } else if (targetSection === 'exam-hub') {
        renderExamHub();
    } else if (targetSection === 'prof-info') {
        renderProfInfo();
    } else if (targetSection === 'canteen') {
        renderCanteen();
    } else if (targetSection === 'updates') {
        renderUpdates();
    } else if (targetSection === 'resources') {
        renderResourcesLibrary();
    }
};

// Helper to filter feed externally (e.g. from categories page)
function setFeedFilter(category) {
    const filterPills = document.querySelectorAll('#feed-category-filter .filter-pill');
    filterPills.forEach(pill => {
        if (pill.getAttribute('data-filter') === category) {
            pill.classList.add('active');
        } else {
            pill.classList.remove('active');
        }
    });
    currentFilter = category;
}

// ----- Home Section Render -----
function renderHome() {
    // Calculate total values
    const visibleWhispers = whispers.filter(w => !w.flagged);
    const totalWhispers = visibleWhispers.length;
    
    // Total Reactions = sum of all upvotes + comments + emoji reactions
    const totalUpvotes = visibleWhispers.reduce((sum, w) => sum + w.upvotes, 0);
    const totalComments = visibleWhispers.reduce((sum, w) => sum + (w.comments ? w.comments.length : 0), 0);
    let totalEmojiReactions = 0;
    visibleWhispers.forEach(w => {
        if (w.reactions) {
            Object.values(w.reactions).forEach(count => totalEmojiReactions += count);
        }
    });
    const totalReactions = totalUpvotes + totalComments + totalEmojiReactions;

    // Trending Whispers = whispers with >= 20 upvotes
    const trendingCount = visibleWhispers.filter(w => w.upvotes >= 20).length;

    // Active Categories = count of categories with at least one whisper
    const uniqueCategories = new Set(visibleWhispers.map(w => w.tag));
    const activeCategoriesCount = uniqueCategories.size;

    // Update HTML values
    const postsEl = document.getElementById('stat-home-posts');
    const reactionsEl = document.getElementById('stat-home-reactions');
    const trendingEl = document.getElementById('stat-home-trending');
    const categoriesEl = document.getElementById('stat-home-categories');

    if (postsEl) postsEl.textContent = totalWhispers;
    if (reactionsEl) reactionsEl.textContent = formatMetricNumber(totalReactions);
    if (trendingEl) trendingEl.textContent = trendingCount;
    if (categoriesEl) categoriesEl.textContent = activeCategoriesCount;
    
    // Top 3 Hot whispers rendered
    const homeTrendingGrid = document.getElementById('home-trending-grid');
    if (homeTrendingGrid) {
        homeTrendingGrid.innerHTML = '';
        
        // Sort by upvotes descending and take top 3
        const sorted = [...visibleWhispers]
            .sort((a, b) => b.upvotes - a.upvotes)
            .slice(0, 3);

        if (sorted.length === 0) {
            homeTrendingGrid.innerHTML = '<p class="text-muted">No whispers to show. Write the first one!</p>';
            return;
        }

        sorted.forEach(w => {
            const card = createWhisperCardHTML(w);
            homeTrendingGrid.appendChild(card);
        });
    }
}

// Live reader simulated count generator
function updateLiveOnlineCounter() {
    const onlineEl = document.getElementById('stat-count-online');
    if (onlineEl) {
        // Mock random range between 420 and 650
        const randomCount = Math.floor(Math.random() * (650 - 420 + 1)) + 420;
        onlineEl.textContent = randomCount;
        
        const metricOnline = document.getElementById('metric-total-online');
        if (metricOnline) metricOnline.textContent = randomCount;
    }
}

// Helper: Calculate Viral Score
function getViralScore(w) {
    const upvotes = w.upvotes || 0;
    const comments = w.comments ? w.comments.length : 0;
    
    let reactionCount = 0;
    if (w.reactions) {
        Object.values(w.reactions).forEach(count => reactionCount += count);
    }
    
    let pollVotesCount = 0;
    if (w.pollVotes) {
        w.pollVotes.forEach(votes => pollVotesCount += votes);
    }
    
    return (upvotes * 2) + (reactionCount * 3) + (comments * 5) + (pollVotesCount * 4);
}

// ----- Whisper Cards Component Factory -----
function createWhisperCardHTML(w) {
    const card = document.createElement('div');
    card.className = `whisper-card card-gradient-${w.bgGradient}`;
    card.setAttribute('data-id', w.id);

    const isUpvoted = userUpvotes.includes(w.id);
    const isBookmarked = userBookmarks.includes(w.id);
    const timeAgoStr = formatTimeAgo(w.timestamp);
    const commentCount = w.comments ? w.comments.length : 0;
    const displayAlias = w.alias ? w.alias : 'Anonymous';
    const displayAvatar = w.avatar ? w.avatar : '👤';

    // Calculate Heat Level
    const viralScore = getViralScore(w);
    let heatLevel = 'cold';
    let heatLabel = '❄️ Cold';
    if (viralScore >= 80) {
        heatLevel = 'viral';
        heatLabel = '🔥 Viral';
    } else if (viralScore >= 35) {
        heatLevel = 'hot';
        heatLabel = '🔸 Hot';
    } else if (viralScore >= 10) {
        heatLevel = 'warm';
        heatLabel = '🍃 Warm';
    }

    // Build Card Content
    let contentHTML = `<p class="card-text">"${escapeHTML(w.content)}"</p>`;
    
    if (w.type === 'poll') {
        const totalPollVotes = w.pollVotes ? w.pollVotes.reduce((sum, v) => sum + v, 0) : 0;
        const hasVoted = pollVotes[w.id] !== undefined;
        let optionsHTML = `<div class="poll-card-container" onclick="event.stopPropagation();">`;

        w.pollOptions.forEach((opt, idx) => {
            const votesCount = w.pollVotes ? w.pollVotes[idx] : 0;
            const pct = totalPollVotes > 0 ? Math.round((votesCount / totalPollVotes) * 100) : 0;
            const isUserChoice = pollVotes[w.id] === idx;

            if (hasVoted) {
                optionsHTML += `
                    <div class="poll-card-option-btn voted ${isUserChoice ? 'user-selected' : ''}">
                        <div class="poll-progress-track" style="width: ${pct}%;"></div>
                        <span class="poll-option-label">${escapeHTML(opt)}</span>
                        <span class="poll-percent-label">${pct}% <span class="poll-vote-count">(${votesCount})</span></span>
                    </div>
                `;
            } else {
                optionsHTML += `
                    <button class="poll-card-option-btn" onclick="votePoll('${w.id}', ${idx})">
                        <span class="poll-option-label">${escapeHTML(opt)}</span>
                    </button>
                `;
            }
        });
        optionsHTML += `</div>`;
        contentHTML = `<p class="card-text" style="font-weight: 600;">📊 ${escapeHTML(w.content)}</p>${optionsHTML}`;
    }

    // Build Emoji Reactions HTML
    let reactionsHTML = `<div class="card-reactions" onclick="event.stopPropagation();">`;
    const emojiChoices = ['🔥', '💖', '😂', '😢', '😮', '🤫'];
    
    emojiChoices.forEach(emoji => {
        const count = w.reactions ? (w.reactions[emoji] || 0) : 0;
        if (count > 0) {
            const isActive = userReactions[w.id] === emoji;
            reactionsHTML += `
                <button class="reaction-badge ${isActive ? 'active' : ''}" onclick="toggleReaction('${w.id}', '${emoji}')">
                    <span>${emoji}</span>
                    <span>${count}</span>
                </button>
            `;
        }
    });

    reactionsHTML += `
        <div class="reaction-picker-btn">
            <span>😊+</span>
            <div class="reactions-picker-overlay">
                ${emojiChoices.map(emoji => `
                    <button class="reaction-picker-icon-btn" onclick="toggleReaction('${w.id}', '${emoji}')">${emoji}</button>
                `).join('')}
            </div>
        </div>
    </div>`;

    const moodClassMap = {
        'Excited 🎉': 'mood-badge-excited',
        'Melancholy 💙': 'mood-badge-melancholy',
        'Ranting 🔥': 'mood-badge-ranting',
        'Stressed 📝': 'mood-badge-stressed',
        'Hopeful/Crush 💖': 'mood-badge-hopeful',
        'Gossipy 🤫': 'mood-badge-gossipy',
        'Peaceful 🍃': 'mood-badge-peaceful'
    };
    const moodClass = moodClassMap[w.mood] || 'mood-badge-peaceful';
    const moodBadgeHTML = w.mood ? `<span class="card-mood-badge ${moodClass}">${escapeHTML(w.mood)}</span>` : '';

    card.innerHTML = `
        <div class="heat-meter-card-header">
            <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 4px;">
                <span class="card-tag">#${w.tag}</span>
                ${moodBadgeHTML}
            </div>
            <div class="heat-meter-container" title="Viral Heat: ${viralScore} points">
                <span class="heat-label">${heatLabel}</span>
                <div class="heat-gauge-outer">
                    <div class="heat-gauge-bar ${heatLevel}"></div>
                </div>
            </div>
        </div>
        <div class="card-header" style="margin-top: 4px;">
            <span class="card-alias" style="display: flex; align-items: center; gap: 6px;">
                <span style="font-size: 1.1rem;">${displayAvatar}</span>
                <span>✍️ ${escapeHTML(displayAlias)}</span>
            </span>
        </div>
        <div class="card-body">
            ${contentHTML}
            ${reactionsHTML}
        </div>
        <div class="card-footer-info" style="margin-top: 10px;">
            <span class="card-time">🤫 ${timeAgoStr} &nbsp;•&nbsp; 👁️ ${w.views || 0}</span>
            <div class="card-actions">
                <button class="action-btn upvote-btn ${isUpvoted ? 'upvoted' : ''}" onclick="event.stopPropagation(); toggleUpvote('${w.id}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
                    <span class="upvote-count">${w.upvotes}</span>
                </button>
                <button class="action-btn comment-btn" onclick="event.stopPropagation(); openCommentsModal('${w.id}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    <span>${commentCount}</span>
                </button>
                <button class="action-btn bookmark-btn ${isBookmarked ? 'bookmarked' : ''}" aria-label="Bookmark whisper" onclick="event.stopPropagation(); toggleBookmark('${w.id}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                </button>
                <button class="action-btn share-btn" aria-label="Share whisper" onclick="event.stopPropagation(); copyWhisperLink('${w.id}', event)">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>
                </button>
                <button class="action-btn flag-btn" aria-label="Report whisper" onclick="event.stopPropagation(); reportWhisper('${w.id}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
                </button>
            </div>
        </div>
    `;

    // Click card opens comments modal
    card.addEventListener('click', () => {
        openCommentsModal(w.id);
    });

    return card;
}

// ----- Upvoting Functionality -----
window.toggleUpvote = function(whisperId) {
    const idx = whispers.findIndex(w => w.id === whisperId);
    if (idx === -1) return;

    const voteIdx = userUpvotes.indexOf(whisperId);
    let change = 0;

    if (voteIdx === -1) {
        // Upvote
        whispers[idx].upvotes += 1;
        userUpvotes.push(whisperId);
        change = 1;
        showToast('Upvoted whisper! 🔥', 'success');

        // Check if author was user, if so don't notify self, else trigger fake notification after 4s
        setTimeout(() => {
            addNotification(`Someone upvoted your confession in #${whispers[idx].tag}! 🔺`);
        }, 4000);
    } else {
        // Downvote/Cancel vote
        whispers[idx].upvotes = Math.max(0, whispers[idx].upvotes - 1);
        userUpvotes.splice(voteIdx, 1);
        change = -1;
        showToast('Vote removed.', 'info');
    }

    // Save to localStorage
    localStorage.setItem('cw_whispers', JSON.stringify(whispers));
    localStorage.setItem('cw_user_upvotes', JSON.stringify(userUpvotes));

    // Update DOM on card if rendered
    const cardEl = document.querySelector(`.whisper-card[data-id="${whisperId}"]`);
    if (cardEl) {
        const btn = cardEl.querySelector('.upvote-btn');
        const count = cardEl.querySelector('.upvote-count');
        if (btn && count) {
            count.textContent = whispers[idx].upvotes;
            if (change === 1) {
                btn.classList.add('upvoted');
            } else {
                btn.classList.remove('upvoted');
            }
        }
    }

    // Update modal card if currently opened
    const modalOverlay = document.getElementById('comment-modal');
    if (modalOverlay && modalOverlay.classList.contains('active')) {
        const modalOriginal = document.getElementById('modal-original-card');
        const modalId = modalOriginal.querySelector('.whisper-card').getAttribute('data-id');
        if (modalId === whisperId) {
            const btn = modalOriginal.querySelector('.upvote-btn');
            const count = modalOriginal.querySelector('.upvote-count');
            if (btn && count) {
                count.textContent = whispers[idx].upvotes;
                if (change === 1) {
                    btn.classList.add('upvoted');
                } else {
                    btn.classList.remove('upvoted');
                }
            }
        }
    }

    // Re-render components to recalculate scores/heat
    renderFeed();
    renderStats();
    renderHome();
};

// ----- Reaction Toggle Handler -----
window.toggleReaction = function(postId, emoji) {
    const idx = whispers.findIndex(w => w.id === postId);
    if (idx === -1) return;

    const post = whispers[idx];
    if (!post.reactions) {
        post.reactions = { '🔥': 0, '💖': 0, '😂': 0, '😢': 0, '😮': 0, '🤫': 0 };
    }

    const previousReaction = userReactions[postId];

    if (previousReaction === emoji) {
        // Toggle off
        post.reactions[emoji] = Math.max(0, post.reactions[emoji] - 1);
        delete userReactions[postId];
        showToast('Reaction removed.', 'info');
    } else {
        // Clear old reaction if present
        if (previousReaction) {
            post.reactions[previousReaction] = Math.max(0, post.reactions[previousReaction] - 1);
        }
        // Set new reaction
        post.reactions[emoji] = (post.reactions[emoji] || 0) + 1;
        userReactions[postId] = emoji;
        showToast(`Reacted with ${emoji}!`, 'success');

        // Trigger notification simulation after 4s
        setTimeout(() => {
            addNotification(`Another student reacted with ${emoji} to your whisper! 💬`);
        }, 4000);
    }

    localStorage.setItem('cw_user_reactions', JSON.stringify(userReactions));
    localStorage.setItem('cw_whispers', JSON.stringify(whispers));

    renderFeed();
    renderStats();
    renderHome();
};

// ----- Bookmarks Toggle Handler -----
window.toggleBookmark = function(postId) {
    const bkIdx = userBookmarks.indexOf(postId);
    if (bkIdx === -1) {
        userBookmarks.push(postId);
        showToast('Confession saved to Bookmarks! 🔖', 'success');
    } else {
        userBookmarks.splice(bkIdx, 1);
        showToast('Removed from Bookmarks.', 'info');
    }
    localStorage.setItem('cw_user_bookmarks', JSON.stringify(userBookmarks));

    renderFeed();
};

// ----- Poll Voting Handler -----
window.votePoll = function(postId, optionIdx) {
    const idx = whispers.findIndex(w => w.id === postId);
    if (idx === -1) return;

    const post = whispers[idx];
    if (!post.pollVotes) {
        post.pollVotes = post.pollOptions.map(() => 0);
    }

    post.pollVotes[optionIdx] += 1;
    pollVotes[postId] = optionIdx;

    localStorage.setItem('cw_poll_votes', JSON.stringify(pollVotes));
    localStorage.setItem('cw_whispers', JSON.stringify(whispers));

    showToast('Vote registered anonymously! 📊', 'success');

    // Trigger fake notification simulation after 3s
    setTimeout(() => {
        addNotification(`A user voted on your poll: "${post.pollOptions[optionIdx]}"! 🗳️`);
    }, 3000);

    renderFeed();
    renderStats();
    renderHome();
};

// ----- Reporting Moderation -----
// ----- Reporting Moderation -----
window.reportWhisper = function(whisperId) {
    const modal = document.getElementById('report-modal');
    const targetIdInput = document.getElementById('report-target-id');
    if (modal && targetIdInput) {
        targetIdInput.value = whisperId;
        modal.classList.remove('hidden');
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
};

// ----- Copy Sharing link -----
let activeShareDropdown = null;

// Global listener to close dropdown on outside clicks
document.addEventListener('click', (e) => {
    if (activeShareDropdown && !activeShareDropdown.contains(e.target)) {
        activeShareDropdown.classList.remove('active');
        const oldDropdown = activeShareDropdown;
        setTimeout(() => oldDropdown.remove(), 200);
        activeShareDropdown = null;
    }
});

window.copyWhisperLink = function(whisperId, event) {
    if (event) {
        event.stopPropagation();
    }
    
    // If there is already an open dropdown, close it first
    if (activeShareDropdown) {
        activeShareDropdown.classList.remove('active');
        activeShareDropdown.remove();
        activeShareDropdown = null;
    }

    const w = whispers.find(item => item.id === whisperId);
    if (!w) return;

    const mockUrl = `${window.location.origin}${window.location.pathname}#feed?id=${whisperId}`;
    
    // Create the dropdown menu
    const dropdown = document.createElement('div');
    dropdown.className = 'share-dropdown-menu';
    
    dropdown.innerHTML = `
        <button class="share-dropdown-item" id="share-opt-copy">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            <span>Copy Link</span>
        </button>
        <button class="share-dropdown-item" id="share-opt-twitter">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path></svg>
            <span>Share to Twitter</span>
        </button>
        <button class="share-dropdown-item" id="share-opt-whatsapp">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
            <span>Share to WhatsApp</span>
        </button>
        <button class="share-dropdown-item" id="share-opt-download">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            <span>Download Card</span>
        </button>
    `;

    document.body.appendChild(dropdown);
    activeShareDropdown = dropdown;

    // Position the dropdown relative to the clicked button
    const btnRect = event.currentTarget.getBoundingClientRect();
    dropdown.style.top = `${btnRect.bottom + window.scrollY + 6}px`;
    dropdown.style.left = `${btnRect.right + window.scrollX - 190}px`;

    // Trigger animation frame to show active state smoothly
    requestAnimationFrame(() => {
        dropdown.classList.add('active');
    });

    // Option: Copy Link
    dropdown.querySelector('#share-opt-copy').addEventListener('click', (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(mockUrl)
            .then(() => {
                showToast('Shareable link copied to clipboard! 🔗', 'success');
            })
            .catch(() => {
                showToast('Failed to copy link. Try manually.', 'error');
            });
        dropdown.classList.remove('active');
        const oldDropdown = dropdown;
        setTimeout(() => oldDropdown.remove(), 200);
        activeShareDropdown = null;
    });

    // Option: Twitter
    dropdown.querySelector('#share-opt-twitter').addEventListener('click', (e) => {
        e.stopPropagation();
        const tweetText = encodeURIComponent(`Check out this whisper on Campus Whisper: "${w.content.substring(0, 100)}..."`);
        const twitterUrl = `https://twitter.com/intent/tweet?text=${tweetText}&url=${encodeURIComponent(mockUrl)}`;
        window.open(twitterUrl, '_blank');
        showToast('Redirecting to Twitter... 🐦', 'success');
        dropdown.classList.remove('active');
        const oldDropdown = dropdown;
        setTimeout(() => oldDropdown.remove(), 200);
        activeShareDropdown = null;
    });

    // Option: WhatsApp
    dropdown.querySelector('#share-opt-whatsapp').addEventListener('click', (e) => {
        e.stopPropagation();
        const waText = encodeURIComponent(`Check out this whisper on Campus Whisper: "${w.content.substring(0, 100)}..." ${mockUrl}`);
        const waUrl = `https://api.whatsapp.com/send?text=${waText}`;
        window.open(waUrl, '_blank');
        showToast('Redirecting to WhatsApp... 💬', 'success');
        dropdown.classList.remove('active');
        const oldDropdown = dropdown;
        setTimeout(() => oldDropdown.remove(), 200);
        activeShareDropdown = null;
    });

    // Option: Download Card Image
    dropdown.querySelector('#share-opt-download').addEventListener('click', (e) => {
        e.stopPropagation();
        showToast('Generating card download... 🎨', 'info');
        setTimeout(() => {
            showToast('Download started! 📥', 'success');
        }, 1200);
        dropdown.classList.remove('active');
        const oldDropdown = dropdown;
        setTimeout(() => oldDropdown.remove(), 200);
        activeShareDropdown = null;
    });
};

// ----- 2. CREATE WHISPER FORM INTERACTION -----
function setupCreateForm() {
    const form = document.getElementById('create-whisper-form');
    const textarea = document.getElementById('whisper-content');
    const charCounter = document.getElementById('char-counter');
    const aliasInput = document.getElementById('whisper-alias');
    const livePreview = document.getElementById('live-card-preview');

    const formTypeTextBtn = document.getElementById('form-type-text-btn');
    const formTypePollBtn = document.getElementById('form-type-poll-btn');
    const pollOptionsBlock = document.getElementById('poll-options-block');
    const contentLabel = document.getElementById('content-field-label');
    
    let activeTab = 'text'; // 'text' or 'poll'
    let selectedGradient = 0;
    let selectedTag = 'Confessions';

    // Tabs switches
    formTypeTextBtn.addEventListener('click', () => {
        activeTab = 'text';
        formTypeTextBtn.classList.add('active');
        formTypePollBtn.classList.remove('active');
        pollOptionsBlock.classList.add('hidden');
        contentLabel.textContent = '4. Write Your Whisper';
        textarea.placeholder = 'Type your anonymous whisper here... (Max 280 characters)';
    });

    formTypePollBtn.addEventListener('click', () => {
        activeTab = 'poll';
        formTypePollBtn.classList.add('active');
        formTypeTextBtn.classList.remove('active');
        pollOptionsBlock.classList.remove('hidden');
        contentLabel.textContent = '4. Enter Your Poll Question';
        textarea.placeholder = 'Type your poll question here... (e.g. Best coffee vendor?)';
    });

    // Real-time Text Preview typing, char count limits & AI Moderation Assist
    textarea.addEventListener('input', (e) => {
        const text = e.target.value;
        const len = text.length;
        charCounter.textContent = `${len} / 280`;

        const previewText = livePreview.querySelector('.preview-text');
        if (len > 0) {
            previewText.textContent = `"${text}"`;
            
            // Run AI analysis
            const aiAnalysis = analyzeSentimentAndMood(text, selectedTag);
            const aiToxicity = evaluateToxicity(text);
            const safeSuggestions = generateSafeSuggestions(text, aiToxicity);

            // Update live card preview mood badge
            const moodPreviewBadge = livePreview.querySelector('.card-mood-badge');
            const moodClassMap = {
                'Excited 🎉': 'mood-badge-excited',
                'Melancholy 💙': 'mood-badge-melancholy',
                'Ranting 🔥': 'mood-badge-ranting',
                'Stressed 📝': 'mood-badge-stressed',
                'Hopeful/Crush 💖': 'mood-badge-hopeful',
                'Gossipy 🤫': 'mood-badge-gossipy',
                'Peaceful 🍃': 'mood-badge-peaceful'
            };
            const moodClass = moodClassMap[aiAnalysis.mood] || 'mood-badge-peaceful';

            if (moodPreviewBadge) {
                moodPreviewBadge.textContent = aiAnalysis.mood;
                moodPreviewBadge.className = `card-mood-badge ${moodClass}`;
            } else {
                const headerPills = livePreview.querySelector('.card-header');
                const badge = document.createElement('span');
                badge.className = `card-mood-badge ${moodClass}`;
                badge.textContent = aiAnalysis.mood;
                
                const tagEl = livePreview.querySelector('.card-tag');
                if (tagEl) {
                    tagEl.after(badge);
                }
            }

            // Update AI Assistant Panel UI
            document.getElementById('ai-detected-mood').textContent = aiAnalysis.mood;
            document.getElementById('ai-sentiment-score').textContent = `${aiAnalysis.sentimentText} (${aiAnalysis.score > 0 ? '+' : ''}${aiAnalysis.score})`;

            // Risk status updates
            const riskStatus = document.getElementById('ai-risk-status');
            const riskBar = document.getElementById('ai-risk-bar-fill');
            riskStatus.textContent = aiToxicity.level;
            
            riskStatus.className = `status-${aiToxicity.level.toLowerCase()}`;
            riskBar.className = `risk-bar-fill ${aiToxicity.level.toLowerCase()}`;
            riskBar.style.width = `${aiToxicity.score}%`;

            // Warnings updates
            const warningsBlock = document.getElementById('ai-warnings-block');
            warningsBlock.innerHTML = '';
            if (aiToxicity.score >= 50) {
                warningsBlock.classList.remove('hidden');
                
                let alertClass = 'ai-alert-item';
                if (aiToxicity.category === 'Self-Harm / Crisis') {
                    alertClass += ' alert-crisis';
                }

                warningsBlock.innerHTML = `
                    <div class="${alertClass}">
                        <span class="icon">⚠️</span>
                        <div>
                            <strong>${aiToxicity.category} Warning:</strong> ${aiToxicity.warning}
                        </div>
                    </div>
                `;
            } else {
                warningsBlock.classList.add('hidden');
            }

            // Suggestions updates
            const suggestionsBlock = document.getElementById('ai-suggestions-block');
            suggestionsBlock.innerHTML = '';
            
            safeSuggestions.forEach(s => {
                const item = document.createElement('div');
                item.className = 'ai-suggestion-item';
                item.innerHTML = `
                    <span class="icon">${s.icon}</span>
                    <p>${s.text}</p>
                `;
                suggestionsBlock.appendChild(item);
            });
            
            if (safeSuggestions.length === 0) {
                suggestionsBlock.innerHTML = `
                    <div class="ai-suggestion-item help-tip">
                        <span class="icon">✅</span>
                        <p>Content matches safety policies. Ready to share!</p>
                    </div>
                `;
            }

        } else {
            previewText.textContent = 'Start typing to see your whisper preview here...';
            // Remove mood badge from preview
            const moodPreviewBadge = livePreview.querySelector('.card-mood-badge');
            if (moodPreviewBadge) moodPreviewBadge.remove();

            // Reset AI Assistant UI
            document.getElementById('ai-detected-mood').textContent = '🍃 Peaceful';
            document.getElementById('ai-sentiment-score').textContent = 'Neutral';
            const riskStatus = document.getElementById('ai-risk-status');
            riskStatus.textContent = 'Safe';
            riskStatus.className = 'status-safe';
            const riskBar = document.getElementById('ai-risk-bar-fill');
            riskBar.className = 'risk-bar-fill safe';
            riskBar.style.width = '5%';
            document.getElementById('ai-warnings-block').innerHTML = '';
            document.getElementById('ai-warnings-block').classList.add('hidden');
            document.getElementById('ai-suggestions-block').innerHTML = `
                <div class="ai-suggestion-item help-tip">
                    <span class="icon">💡</span>
                    <p>Start writing your whisper to analyze mood, check toxicity risk, and get safety recommendations.</p>
                </div>
            `;
        }
    });

    // Real-time Alias Preview
    aliasInput.addEventListener('input', (e) => {
        const aliasPreview = livePreview.querySelector('.card-alias');
        if (e.target.value.trim() !== '') {
            aliasPreview.textContent = `✍️ ${e.target.value.trim()}`;
        } else {
            aliasPreview.textContent = 'Anonymous';
        }
    });

    // Gradient Selector button handler
    const bgBtns = document.querySelectorAll('.bg-btn');
    bgBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            bgBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            selectedGradient = parseInt(btn.getAttribute('data-index'));
            livePreview.className = `whisper-card card-gradient-${selectedGradient}`;
        });
    });

    // Tag pills selection handler
    const tagPills = document.querySelectorAll('#tag-selector .tag-pill');
    tagPills.forEach(pill => {
        pill.addEventListener('click', () => {
            tagPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            
            selectedTag = pill.getAttribute('data-tag');
            const tagPreview = livePreview.querySelector('.card-tag');
            tagPreview.textContent = `#${selectedTag}`;
        });
    });

    // Submit handler
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const content = textarea.value.trim();
        const alias = aliasInput.value.trim();
        const checked = document.getElementById('guidelines-check').checked;

        if (!content || !checked) {
            showToast('Please fill all requirements and check safety rules.', 'error');
            return;
        }

        // Run AI analysis
        const aiAnalysis = analyzeSentimentAndMood(content, selectedTag);
        const aiToxicity = evaluateToxicity(content);

        // Create new whisper object
        const newWhisper = {
            id: 'w-' + Date.now(),
            type: activeTab,
            content: content,
            tag: selectedTag,
            bgGradient: selectedGradient,
            alias: alias || (currentUser ? currentUser.nickname : 'Anonymous'),
            avatar: currentUser ? currentUser.avatar : '👤',
            upvotes: 0,
            views: 1,
            reactions: { '🔥': 0, '💖': 0, '😂': 0, '😢': 0, '😮': 0, '🤫': 0 },
            comments: [],
            timestamp: Date.now(),
            flagged: false,
            mood: aiAnalysis.mood,
            sentiment: aiAnalysis.sentimentText,
            toxicityScore: aiToxicity.score
        };

        if (activeTab === 'poll') {
            const opt1 = document.getElementById('poll-option-1').value.trim();
            const opt2 = document.getElementById('poll-option-2').value.trim();
            const opt3 = document.getElementById('poll-option-3').value.trim();
            const opt4 = document.getElementById('poll-option-4').value.trim();

            if (!opt1 || !opt2) {
                showToast('Poll posts require at least 2 options.', 'error');
                return;
            }

            newWhisper.pollOptions = [opt1, opt2, opt3, opt4].filter(Boolean);
            newWhisper.pollVotes = newWhisper.pollOptions.map(() => 0);
        }

        // Check for banned keywords
        let containsBannedKeyword = false;
        let matchedKeyword = '';
        for (const kw of bannedKeywords) {
            if (content.toLowerCase().includes(kw.toLowerCase())) {
                containsBannedKeyword = true;
                matchedKeyword = kw;
                break;
            }
        }

        if (containsBannedKeyword) {
            newWhisper.flagged = true;
            newWhisper.reportReason = `Auto-mod: Banned Keyword (${matchedKeyword})`;
            addAuditLog('automod', `Whisper ${newWhisper.id} auto-flagged for containing banned keyword: "${matchedKeyword}"`);
        } else if (aiToxicity.score >= 70) {
            newWhisper.flagged = true;
            newWhisper.reportReason = `Auto-mod: High Toxicity (${aiToxicity.category})`;
            addAuditLog('automod', `Whisper ${newWhisper.id} auto-flagged for High Toxicity (Risk: ${aiToxicity.score}%, Category: ${aiToxicity.category})`);
        }

        // Prepend to whispers list
        whispers.unshift(newWhisper);
        localStorage.setItem('cw_whispers', JSON.stringify(whispers));

        // Success Feedback
        if (newWhisper.flagged) {
            showToast('Confession submitted. Held in queue for moderator safety review. ⚠️', 'error');
        } else {
            showToast('Whisper whispered to the void successfully! 📢', 'success');
        }
        
        // Reset form & state
        form.reset();
        charCounter.textContent = '0 / 280';
        livePreview.className = 'whisper-card card-gradient-0';
        livePreview.querySelector('.preview-text').textContent = 'Start typing to see your whisper preview here...';
        livePreview.querySelector('.card-alias').textContent = 'Anonymous';
        livePreview.querySelector('.card-tag').textContent = '#Confessions';
        
        const moodPreviewBadge = livePreview.querySelector('.card-mood-badge');
        if (moodPreviewBadge) moodPreviewBadge.remove();

        bgBtns.forEach(b => b.classList.remove('active'));
        bgBtns[0].classList.add('active');
        tagPills.forEach(p => p.classList.remove('active'));
        tagPills[0].classList.add('active');
        
        // Reset option fields
        document.getElementById('poll-option-1').value = '';
        document.getElementById('poll-option-2').value = '';
        document.getElementById('poll-option-3').value = '';
        document.getElementById('poll-option-4').value = '';

        selectedGradient = 0;
        selectedTag = 'Confessions';

        // Reset AI Assistant UI
        document.getElementById('ai-detected-mood').textContent = '🍃 Peaceful';
        document.getElementById('ai-sentiment-score').textContent = 'Neutral';
        const riskStatus = document.getElementById('ai-risk-status');
        riskStatus.textContent = 'Safe';
        riskStatus.className = 'status-safe';
        const riskBar = document.getElementById('ai-risk-bar-fill');
        riskBar.className = 'risk-bar-fill safe';
        riskBar.style.width = '5%';
        document.getElementById('ai-warnings-block').innerHTML = '';
        document.getElementById('ai-warnings-block').classList.add('hidden');
        document.getElementById('ai-suggestions-block').innerHTML = `
            <div class="ai-suggestion-item help-tip">
                <span class="icon">💡</span>
                <p>Start writing your whisper to analyze mood, check toxicity risk, and get safety recommendations.</p>
            </div>
        `;

        // Direct navigate back to feed section to show submission
        navigateTo('feed');
    });
}

// ----- 3. FEED FILTERS & SORTS -----
let currentFilter = 'all';
let currentSort = 'recent';
let currentSearchQuery = '';

function setupFiltersAndSorts() {
    const filterPills = document.querySelectorAll('#feed-category-filter .filter-pill');
    const sortSelect = document.getElementById('feed-sort-select');

    // Click Category filter Pills
    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            currentFilter = pill.getAttribute('data-filter');
            renderFeed();
        });
    });

    // Dropdown Sorting change handler
    sortSelect.addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderFeed();
    });
}

// Main rendering loops for feed section
let feedTimeout = null;

function renderFeed(immediate = false) {
    const feedContainer = document.getElementById('whisper-feed-container');
    const emptyState = document.getElementById('feed-empty-state');
    if (!feedContainer) return;

    if (feedTimeout) {
        clearTimeout(feedTimeout);
        feedTimeout = null;
    }

    if (!immediate) {
        renderSkeletons(feedContainer, 3);
        emptyState.classList.add('hidden');
        feedContainer.classList.remove('hidden');

        feedTimeout = setTimeout(() => {
            renderFeed(true);
        }, 500);
        return;
    }

    feedContainer.innerHTML = '';
    
    // 1. Filter out flagged items
    let filteredList = whispers.filter(w => !w.flagged);

    // 2. Filter by category pills & bookmarks
    if (currentFilter === 'bookmarks') {
        filteredList = filteredList.filter(w => userBookmarks.includes(w.id));
    } else if (currentFilter !== 'all') {
        filteredList = filteredList.filter(w => w.tag.toLowerCase() === currentFilter.toLowerCase());
    }

    // 3. Filter by search input keyword
    if (currentSearchQuery.trim() !== '') {
        const q = currentSearchQuery.toLowerCase();
        filteredList = filteredList.filter(w => 
            w.content.toLowerCase().includes(q) || 
            w.tag.toLowerCase().includes(q) || 
            w.alias.toLowerCase().includes(q)
        );
    }

    // 4. Sort list
    if (currentSort === 'recent') {
        filteredList.sort((a, b) => b.timestamp - a.timestamp);
    } else if (currentSort === 'trending') {
        filteredList.sort((a, b) => b.upvotes - a.upvotes);
    } else if (currentSort === 'active') {
        filteredList.sort((a, b) => (b.comments ? b.comments.length : 0) - (a.comments ? a.comments.length : 0));
    } else if (currentSort === 'viral') {
        filteredList.sort((a, b) => getViralScore(b) - getViralScore(a));
    }

    // Show empty state if nothing found
    if (filteredList.length === 0) {
        emptyState.classList.remove('hidden');
        feedContainer.classList.add('hidden');
    } else {
        emptyState.classList.add('hidden');
        feedContainer.classList.remove('hidden');

        filteredList.forEach(w => {
            const card = createWhisperCardHTML(w);
            feedContainer.appendChild(card);
        });
    }
}

// ----- 4. TRENDING FEED STYLING -----
function renderTrending() {
    const container = document.getElementById('trending-feed-container');
    if (!container) return;

    container.innerHTML = '';
    const visibleList = whispers.filter(w => !w.flagged);

    // Sort globally by upvotes descending
    const sorted = [...visibleList].sort((a, b) => b.upvotes - a.upvotes);
    
    if (sorted.length === 0) {
        container.innerHTML = '<p class="text-muted">No whispers to show. Write the first one!</p>';
        return;
    }

    sorted.forEach(w => {
        const card = createWhisperCardHTML(w);
        container.appendChild(card);
    });

    // Calculate Trending Tags
    calculateTrendingTags();
}

function calculateTrendingTags() {
    const tagsListDiv = document.getElementById('trending-tags-list');
    if (!tagsListDiv) return;
    
    tagsListDiv.innerHTML = '';
    
    const tagCounts = {};
    whispers.filter(w => !w.flagged).forEach(w => {
        tagCounts[w.tag] = (tagCounts[w.tag] || 0) + 1;
    });

    const sortedTags = Object.keys(tagCounts).sort((a, b) => tagCounts[b] - tagCounts[a]);

    if (sortedTags.length === 0) {
        tagsListDiv.innerHTML = '<span class="text-muted">No topics trending yet.</span>';
        return;
    }

    sortedTags.slice(0, 4).forEach(tag => {
        const btn = document.createElement('button');
        btn.className = 'trend-tag-badge';
        btn.textContent = `#${tag} (${tagCounts[tag]})`;
        btn.addEventListener('click', () => {
            setFeedFilter(tag);
            navigateTo('feed');
        });
        tagsListDiv.appendChild(btn);
    });
}

// ----- 5. CATEGORIES GRID -----
const CATEGORY_INFOS = [
    { name: 'Confessions', desc: '📢 Share your deepest secrets, embarrassing moments, and untold truths anonymously.', icon: '💬' },
    { name: 'Crushes', desc: '💖 Spotted someone cute? Write a description, leave coordinates, or declare your love anonymously.', icon: '💖' },
    { name: 'Academic', desc: '📚 Struggling with courses, looking for study guides, textbook copies, or study buddies.', icon: '📚' },
    { name: 'Exams', desc: '📝 Stress venting about midterms, finals, grades, and crying sessions under the clocktower.', icon: '📝' },
    { name: 'Professors', desc: '👨‍🏫 Share reviews, course expectations, tips on handling specific lecturers, or lecture memes.', icon: '👨‍🏫' },
    { name: 'Clubs', desc: '🎭 Event announcements, recruitment details, club drama reviews, or workshop updates.', icon: '🎭' },
    { name: 'General', desc: '🍃 Anything that doesn\'t fit elsewhere. Cafe reviews, campus sightings, memes, or random rants.', icon: '🍃' }
];

function renderCategories() {
    const container = document.getElementById('categories-grid-container');
    if (!container) return;

    container.innerHTML = '';
    const visibleList = whispers.filter(w => !w.flagged);

    CATEGORY_INFOS.forEach(cat => {
        const count = visibleList.filter(w => w.tag.toLowerCase() === cat.name.toLowerCase()).length;
        
        const block = document.createElement('div');
        block.className = 'category-block';
        block.innerHTML = `
            <div class="category-info">
                <h3>${cat.icon} ${cat.name}</h3>
                <p>${cat.desc}</p>
            </div>
            <div class="category-block-footer">
                <span class="category-count">${count} whispers</span>
                <span class="category-arrow">Explore →</span>
            </div>
        `;

        block.addEventListener('click', () => {
            setFeedFilter(cat.name);
            navigateTo('feed');
        });

        container.appendChild(block);
    });
}

// ----- 6. SEARCH PAGE LOGIC -----
function setupSearch() {
    const feedSearch = document.getElementById('feed-search-input');
    const feedClear = document.getElementById('feed-clear-search');
    const mainSearch = document.getElementById('main-search-input');
    const mainClear = document.getElementById('main-clear-search');

    feedSearch.addEventListener('keyup', (e) => {
        currentSearchQuery = e.target.value;
        if (currentSearchQuery.length > 0) {
            feedClear.style.display = 'block';
        } else {
            feedClear.style.display = 'none';
        }
        renderFeed();
    });

    feedClear.addEventListener('click', () => {
        feedSearch.value = '';
        currentSearchQuery = '';
        feedClear.style.display = 'none';
        renderFeed();
    });

    mainSearch.addEventListener('keyup', (e) => {
        const query = e.target.value.trim();
        if (query.length > 0) {
            mainClear.style.display = 'block';
        } else {
            mainClear.style.display = 'none';
        }
        executeSearch(query);
    });

    mainClear.addEventListener('click', () => {
        mainSearch.value = '';
        mainClear.style.display = 'none';
        executeSearch('');
    });
}

window.triggerSearch = function(tag) {
    const mainSearch = document.getElementById('main-search-input');
    const mainClear = document.getElementById('main-clear-search');
    
    mainSearch.value = tag;
    mainClear.style.display = 'block';
    executeSearch(tag);
};

let searchTimeout = null;

function executeSearch(query, immediate = false) {
    const statusText = document.getElementById('search-status-text');
    const resultsContainer = document.getElementById('search-results-container');
    if (!resultsContainer) return;

    if (searchTimeout) {
        clearTimeout(searchTimeout);
        searchTimeout = null;
    }

    if (query === '') {
        resultsContainer.innerHTML = '';
        statusText.textContent = 'Type something above to search campus whispers...';
        return;
    }

    if (!immediate) {
        renderSkeletons(resultsContainer, 2);
        statusText.textContent = `Searching for "${query}"...`;

        searchTimeout = setTimeout(() => {
            executeSearch(query, true);
        }, 500);
        return;
    }

    resultsContainer.innerHTML = '';
    
    if (query === '') {
        statusText.textContent = 'Type something above to search campus whispers...';
        return;
    }

    const q = query.toLowerCase();
    const visibleList = whispers.filter(w => !w.flagged);
    const results = visibleList.filter(w => 
        w.content.toLowerCase().includes(q) || 
        w.tag.toLowerCase().includes(q) || 
        w.alias.toLowerCase().includes(q)
    );

    statusText.textContent = `Found ${results.length} result(s) for "${query}"`;

    if (results.length === 0) {
        resultsContainer.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <h3>No results matches</h3>
                <p>Check the spelling or try searching for general tags like crush, exam or canteen instead.</p>
            </div>
        `;
    } else {
        results.forEach(w => {
            const card = createWhisperCardHTML(w);
            resultsContainer.appendChild(card);
        });
    }
}

// ----- 7. STATS PAGE METRICS -----
function renderStats() {
    const visibleList = whispers.filter(w => !w.flagged);
    const totalWhispers = visibleList.length;
    const totalUpvotes = visibleList.reduce((sum, w) => sum + w.upvotes, 0);
    const totalComments = visibleList.reduce((sum, w) => sum + (w.comments ? w.comments.length : 0), 0);
    let totalEmojiReactions = 0;
    visibleList.forEach(w => {
        if (w.reactions) {
            Object.values(w.reactions).forEach(count => totalEmojiReactions += count);
        }
    });

    const engagementVal = totalWhispers > 0 
        ? Math.round(((totalUpvotes + totalComments + totalEmojiReactions) / totalWhispers) * 10) / 10 
        : 0;

    document.getElementById('metric-total-whispers').textContent = totalWhispers;
    document.getElementById('metric-total-votes').textContent = formatMetricNumber(totalUpvotes + totalEmojiReactions);
    document.getElementById('metric-total-comments').textContent = formatMetricNumber(totalComments);
    document.getElementById('metric-engagement-rate').textContent = engagementVal + 'x';

    // Populate Category stats progress bars
    const breakdownList = document.getElementById('stats-category-progress');
    if (breakdownList) {
        breakdownList.innerHTML = '';

        const tagCounts = {};
        CATEGORY_INFOS.forEach(c => tagCounts[c.name] = 0);
        visibleList.forEach(w => {
            if (tagCounts[w.tag] !== undefined) {
                tagCounts[w.tag] += 1;
            }
        });

        CATEGORY_INFOS.forEach(cat => {
            const count = tagCounts[cat.name];
            const pct = totalWhispers > 0 ? Math.round((count / totalWhispers) * 100) : 0;

            const row = document.createElement('div');
            row.className = 'category-stat-row';
            row.innerHTML = `
                <div class="cat-stat-header">
                    <span class="cat-stat-name">${cat.icon} ${cat.name}</span>
                    <span class="cat-stat-count">${count} (${pct}%)</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill" style="width: ${pct}%;"></div>
                </div>
            `;
            breakdownList.appendChild(row);
        });
    }
}

// ----- 9. SETTINGS MANAGEMENT -----
function setupSettings() {
    const themeBtns = document.querySelectorAll('.theme-select-btn');
    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            themeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const theme = btn.getAttribute('data-theme');
            document.body.className = theme;
            
            localStorage.setItem('cw_theme', theme);
            showToast('Theme style customized! 🎨', 'success');
        });
    });

    const fontSlider = document.getElementById('settings-font-slider');
    const fontPreview = document.getElementById('font-size-preview-val');
    
    fontSlider.addEventListener('input', (e) => {
        const size = e.target.value;
        fontPreview.textContent = size + 'px';
        document.documentElement.style.setProperty('--base-font-size', size + 'px');
        localStorage.setItem('cw_font_size', size);
    });

    document.getElementById('settings-btn-export').addEventListener('click', () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(whispers, null, 4));
        const dlAnchor = document.createElement('a');
        dlAnchor.setAttribute("href", dataStr);
        dlAnchor.setAttribute("download", `campus_whisper_export_${Date.now()}.json`);
        document.body.appendChild(dlAnchor);
        dlAnchor.click();
        dlAnchor.remove();
        showToast('Whispers exported successfully! 📥', 'success');
    });

    const filePicker = document.getElementById('import-file-picker');
    filePicker.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const parsed = JSON.parse(evt.target.result);
                if (Array.isArray(parsed)) {
                    const isValid = parsed.every(w => w.id && w.content && w.tag && typeof w.bgGradient === 'number');
                    if (isValid) {
                        whispers = parsed;
                        localStorage.setItem('cw_whispers', JSON.stringify(whispers));
                        showToast('Whispers imported and updated successfully! 📤', 'success');
                        
                        initApp();
                        filePicker.value = '';
                    } else {
                        showToast('Invalid file format. Keys missing.', 'error');
                    }
                } else {
                    showToast('File must contain a list of objects.', 'error');
                }
            } catch (err) {
                showToast('Failed to parse JSON file structure.', 'error');
            }
        };
        reader.readAsText(file);
    });

    document.getElementById('settings-btn-reset').addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all whispers and load defaults? This cannot be undone.')) {
            localStorage.removeItem('cw_whispers');
            localStorage.removeItem('cw_user_upvotes');
            localStorage.removeItem('cw_current_user');
            localStorage.removeItem('cw_user_reactions');
            localStorage.removeItem('cw_poll_votes');
            localStorage.removeItem('cw_user_bookmarks');
            localStorage.removeItem('cw_notifications');
            
            currentUser = null;
            userReactions = {};
            pollVotes = {};
            userBookmarks = [];
            notifications = [];
            
            initData();
            initApp();
            
            showToast('All custom data cleared. Loaded default templates. 🚨', 'error');
            setTimeout(() => {
                location.reload();
            }, 500);
        }
    });
}

// ----- 10. ABOUT PAGE ACCORDION COLLAPSE -----
function setupAboutFAQ() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.parentElement;
            const isActive = item.classList.contains('active');

            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

// ----- COMMENTS modal POPUP LOGIC -----
let activeCommentWhisperId = null;

function setupCommentsModal() {
    const overlay = document.getElementById('comment-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const form = document.getElementById('modal-comment-form');

    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            closeModal();
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('modal-comment-input');
        const text = input.value.trim();

        if (!text || !activeCommentWhisperId) return;

        const idx = whispers.findIndex(w => w.id === activeCommentWhisperId);
        if (idx === -1) return;

        const newComment = {
            author: currentUser ? currentUser.nickname : 'AnonResponded',
            text: text,
            timestamp: Date.now()
        };

        if (!whispers[idx].comments) {
            whispers[idx].comments = [];
        }

        whispers[idx].comments.push(newComment);
        localStorage.setItem('cw_whispers', JSON.stringify(whispers));

        showToast('Response shared anonymously! 💬', 'success');
        
        // Trigger notification after 4s
        setTimeout(() => {
            addNotification(`Someone commented on your whisper: "${text.substring(0, 20)}..."! 💬`);
        }, 4000);

        input.value = '';

        renderCommentsList(whispers[idx].comments);
        
        const cardEl = document.querySelector(`.whisper-card[data-id="${activeCommentWhisperId}"]`);
        if (cardEl) {
            const commentCountSpan = cardEl.querySelector('.comment-btn span');
            if (commentCountSpan) commentCountSpan.textContent = whispers[idx].comments.length;
        }

        renderStats();
        renderHome();
    });
}

window.openCommentsModal = function(whisperId) {
    const overlay = document.getElementById('comment-modal');
    const originalPreviewDiv = document.getElementById('modal-original-card');
    
    const w = whispers.find(item => item.id === whisperId);
    if (!w) return;

    // Increment views
    w.views = (w.views || 0) + 1;
    localStorage.setItem('cw_whispers', JSON.stringify(whispers));

    // Update views on original card in feed if visible
    const cardEl = document.querySelector(`.whisper-card[data-id="${whisperId}"]`);
    if (cardEl) {
        const timeSpan = cardEl.querySelector('.card-time');
        if (timeSpan) {
            const timeAgoStr = formatTimeAgo(w.timestamp);
            timeSpan.innerHTML = `🤫 ${timeAgoStr} &nbsp;•&nbsp; 👁️ ${w.views}`;
        }
    }

    activeCommentWhisperId = whisperId;
    originalPreviewDiv.innerHTML = '';

    const originalCard = createWhisperCardHTML(w);
    originalPreviewDiv.appendChild(originalCard);

    renderCommentsList(w.comments || []);

    overlay.classList.add('active');
    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Clear simulation timers
    if (simulationTypingTimer) clearTimeout(simulationTypingTimer);
    if (simulationCommentTimer) clearTimeout(simulationCommentTimer);
    simulationTypingTimer = null;
    simulationCommentTimer = null;

    // Schedule simulated typing indicator and comment after 4 seconds
    simulationTypingTimer = setTimeout(() => {
        triggerSimulatedComment(w);
    }, 4000);
};

function closeModal() {
    const overlay = document.getElementById('comment-modal');
    overlay.classList.remove('active');
    overlay.classList.add('hidden');
    document.body.style.overflow = 'auto';
    activeCommentWhisperId = null;
    document.getElementById('modal-comment-input').value = '';

    // Clear simulation timers
    if (simulationTypingTimer) clearTimeout(simulationTypingTimer);
    if (simulationCommentTimer) clearTimeout(simulationCommentTimer);
    simulationTypingTimer = null;
    simulationCommentTimer = null;
}

function renderCommentsList(commentsList) {
    const listDiv = document.getElementById('modal-comments-list');
    listDiv.innerHTML = '';

    if (commentsList.length === 0) {
        listDiv.innerHTML = '<p class="text-muted text-center" style="padding: 20px 0;">No comments shared yet. Be the first to start the discussion!</p>';
        return;
    }

    const sorted = [...commentsList].sort((a, b) => a.timestamp - b.timestamp);

    sorted.forEach(c => {
        const item = document.createElement('div');
        item.className = 'comment-item';
        
        const timeAgo = formatTimeAgo(c.timestamp);
        const name = c.author || 'Anonymous';

        item.innerHTML = `
            <div class="comment-meta">
                <span class="comment-author">🤫 ${escapeHTML(name)}</span>
                <span>${timeAgo}</span>
            </div>
            <p class="comment-text">${escapeHTML(c.text)}</p>
        `;
        listDiv.appendChild(item);
    });

    setTimeout(() => {
        const body = document.querySelector('#comment-modal .modal-body');
        body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
    }, 100);
}

// ----- Profile Onboarding Signup & Details Edit Form -----
function setupAuth() {
    const authModal = document.getElementById('auth-modal');
    const signupForm = document.getElementById('auth-signup-form');
    const usernameInput = document.getElementById('auth-username');
    const authAvatarGrid = document.getElementById('auth-avatar-grid');
    const guestBtn = document.getElementById('auth-guest-btn');

    const profileModal = document.getElementById('profile-modal');
    const profileForm = document.getElementById('profile-edit-form');
    const profileUsernameInput = document.getElementById('profile-username');
    const profileAvatarGrid = document.getElementById('profile-avatar-grid');
    const profileCloseBtn = document.getElementById('profile-modal-close-btn');
    const logoutBtn = document.getElementById('profile-logout-btn');

    let selectedAuthAvatar = '🦊';
    let selectedProfileAvatar = '🦊';

    function renderAvatarGrid(container, selectedAvatar, callback) {
        container.innerHTML = '';
        PRESET_AVATARS.forEach(av => {
            const item = document.createElement('div');
            item.className = `avatar-grid-item ${av.emoji === selectedAvatar ? 'selected' : ''}`;
            item.innerHTML = `<span class="avatar-grid-fallback">${av.emoji}</span>`;
            item.addEventListener('click', () => {
                const items = container.querySelectorAll('.avatar-grid-item');
                items.forEach(i => i.classList.remove('selected'));
                item.classList.add('selected');
                callback(av.emoji);
            });
            container.appendChild(item);
        });
    }

    renderAvatarGrid(authAvatarGrid, selectedAuthAvatar, (emoji) => {
        selectedAuthAvatar = emoji;
    });

    if (currentUser) {
        authModal.classList.add('hidden');
    } else {
        authModal.classList.remove('hidden');
    }

    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nickname = usernameInput.value.trim();
        if (!nickname) return;

        currentUser = {
            nickname: nickname,
            avatar: selectedAuthAvatar,
            isGuest: false
        };
        localStorage.setItem('cw_current_user', JSON.stringify(currentUser));
        authModal.classList.add('hidden');
        updateHeaderProfile();
        showToast('Local profile created successfully! 🎉', 'success');
        
        renderHome();
        renderFeed();
    });

    guestBtn.addEventListener('click', () => {
        currentUser = {
            nickname: 'GuestStudent',
            avatar: '👤',
            isGuest: true
        };
        localStorage.setItem('cw_current_user', JSON.stringify(currentUser));
        authModal.classList.add('hidden');
        updateHeaderProfile();
        showToast('Signed in as Guest 👤', 'info');
        
        renderHome();
        renderFeed();
    });

    document.getElementById('header-profile-btn').addEventListener('click', () => {
        if (!currentUser) {
            authModal.classList.remove('hidden');
            return;
        }

        profileUsernameInput.value = currentUser.nickname;
        selectedProfileAvatar = currentUser.avatar;
        renderAvatarGrid(profileAvatarGrid, selectedProfileAvatar, (emoji) => {
            selectedProfileAvatar = emoji;
        });

        profileModal.classList.remove('hidden');
        profileModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    profileCloseBtn.addEventListener('click', closeProfileModal);
    profileModal.addEventListener('click', (e) => {
        if (e.target === profileModal) closeProfileModal();
    });

    function closeProfileModal() {
        profileModal.classList.remove('active');
        profileModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nickname = profileUsernameInput.value.trim();
        if (!nickname) return;

        currentUser.nickname = nickname;
        currentUser.avatar = selectedProfileAvatar;
        currentUser.isGuest = false;
        
        localStorage.setItem('cw_current_user', JSON.stringify(currentUser));
        updateHeaderProfile();
        closeProfileModal();
        showToast('Profile updated successfully! 👤', 'success');

        renderFeed();
        renderHome();
    });

    logoutBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to log out? Your saved reactions, votes, and profile settings will be cleared.')) {
            localStorage.removeItem('cw_current_user');
            localStorage.removeItem('cw_user_reactions');
            localStorage.removeItem('cw_poll_votes');
            localStorage.removeItem('cw_user_bookmarks');
            localStorage.removeItem('cw_notifications');
            
            currentUser = null;
            userReactions = {};
            pollVotes = {};
            userBookmarks = [];
            notifications = [];
            
            updateHeaderProfile();
            closeProfileModal();
            location.reload();
        }
    });
}

function updateHeaderProfile() {
    const avatarImg = document.getElementById('user-avatar-img-nav');
    const avatarFallback = document.getElementById('user-avatar-fallback-nav');
    const nameSpan = document.getElementById('user-name-span-nav');
    
    if (!avatarFallback || !nameSpan) return;

    if (currentUser) {
        avatarImg.style.display = 'none';
        avatarFallback.style.display = 'inline';
        avatarFallback.textContent = currentUser.avatar;
        nameSpan.textContent = currentUser.nickname;
    } else {
        avatarImg.style.display = 'none';
        avatarFallback.style.display = 'inline';
        avatarFallback.textContent = '👤';
        nameSpan.textContent = 'Login';
    }
}

// ----- Notification Center Dropdown Managers -----
function setupNotifications() {
    const dropdown = document.getElementById('notifications-dropdown');
    const markAllReadBtn = document.getElementById('mark-all-read-btn');

    document.getElementById('notification-bell-icon-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
        if (dropdown && !dropdown.contains(e.target) && e.target.id !== 'notification-bell-icon-btn') {
            dropdown.classList.add('hidden');
        }
    });

    markAllReadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifications.forEach(n => n.read = true);
        localStorage.setItem('cw_notifications', JSON.stringify(notifications));
        updateNotificationsUI();
        showToast('All notifications marked as read! 🔔', 'success');
    });
}

function updateNotificationsUI() {
    const listDiv = document.getElementById('notifications-list');
    const badge = document.getElementById('notification-unread-count');
    
    if (!listDiv) return;

    listDiv.innerHTML = '';
    const unreadList = notifications.filter(n => !n.read);
    const unreadCount = unreadList.length;

    if (unreadCount > 0) {
        badge.textContent = unreadCount;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }

    if (notifications.length === 0) {
        listDiv.innerHTML = '<div class="dropdown-empty">No notifications yet.</div>';
        return;
    }

    const sorted = [...notifications].sort((a, b) => b.timestamp - a.timestamp);

    sorted.forEach(n => {
        const item = document.createElement('div');
        item.className = `notification-item ${n.read ? '' : 'unread'}`;
        item.innerHTML = `
            <div class="notification-header">
                ${n.read ? '' : '<span class="unread-dot"></span>'}
                <span class="notification-time">${formatTimeAgo(n.timestamp)}</span>
            </div>
            <div class="notification-text">${escapeHTML(n.text)}</div>
        `;
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            n.read = true;
            localStorage.setItem('cw_notifications', JSON.stringify(notifications));
            updateNotificationsUI();
            
            navigateTo('feed');
            document.getElementById('notifications-dropdown').classList.add('hidden');
        });
        listDiv.appendChild(item);
    });
}

function addNotification(text) {
    const newNotification = {
        id: 'n-' + Date.now(),
        text: text,
        timestamp: Date.now(),
        read: false
    };
    notifications.unshift(newNotification);
    
    if (notifications.length > 20) {
        notifications = notifications.slice(0, 20);
    }
    
    localStorage.setItem('cw_notifications', JSON.stringify(notifications));
    updateNotificationsUI();
}

// ----- Active Simulated Activity Alerts -----
function setupActivitySimulation() {
    const activityAlerts = [
        "Someone is typing a confession in #Crushes... 💖",
        "A student voted in the #Exams poll. 📊",
        "A new whisper was shared in #Academic. 📚",
        "Someone reacted with 🔥 to a whisper in #Confessions.",
        "Another study buddy joined the network online. 👤",
        "A response was commented in #General. 💬"
    ];

    setInterval(() => {
        if (Math.random() < 0.4) {
            const randomAlert = activityAlerts[Math.floor(Math.random() * activityAlerts.length)];
            showToast(randomAlert, 'info');
        }
    }, 15000);
}

// ----- Toast Feedback System -----
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '⚠️';

    toast.innerHTML = `
        <span>${icon}</span>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000);
}

// ----- Helper Formatting Utilities -----

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

function formatMetricNumber(num) {
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num;
}

function formatTimeAgo(timestamp) {
    const diff = Date.now() - timestamp;
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

// ----- 11. ADMIN MODERATION PANEL LOGIC -----

function addAuditLog(type, text) {
    const newLog = {
        timestamp: Date.now(),
        type: type,
        text: text
    };
    auditLogs.unshift(newLog);
    if (auditLogs.length > 30) {
        auditLogs = auditLogs.slice(0, 30);
    }
    localStorage.setItem('cw_audit_logs', JSON.stringify(auditLogs));
}

function setupReportReasonsModal() {
    const modal = document.getElementById('report-modal');
    const closeBtn = document.getElementById('report-modal-close-btn');
    const cancelBtn = document.getElementById('report-modal-cancel-btn');
    const form = document.getElementById('report-submit-form');
    const targetIdInput = document.getElementById('report-target-id');
    const reasonSelect = document.getElementById('report-reason-select');

    const closeReportModal = () => {
        modal.classList.remove('active');
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
        form.reset();
    };

    if (closeBtn) closeBtn.addEventListener('click', closeReportModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeReportModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeReportModal();
        });
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const whisperId = targetIdInput.value;
            const reason = reasonSelect.value;
            if (!whisperId || !reason) return;

            const idx = whispers.findIndex(w => w.id === whisperId);
            if (idx !== -1) {
                whispers[idx].flagged = true;
                whispers[idx].reportReason = reason;
                localStorage.setItem('cw_whispers', JSON.stringify(whispers));

                addAuditLog('flag', `Whisper ${whisperId} flagged for: ${reason}`);

                // Hide DOM card element immediately if visible
                const cardEl = document.querySelector(`.whisper-card[data-id="${whisperId}"]`);
                if (cardEl) {
                    cardEl.style.transform = 'scale(0.8) translateY(-30px)';
                    cardEl.style.opacity = '0';
                    setTimeout(() => {
                        cardEl.remove();
                        const container = document.getElementById('whisper-feed-container');
                        if (container) {
                            const activeCards = container.querySelectorAll('.whisper-card');
                            if (activeCards.length === 0) {
                                const emptyState = document.getElementById('feed-empty-state');
                                if (emptyState) emptyState.classList.remove('hidden');
                            }
                        }
                    }, 300);
                }

                // Close comments modal if open for this whisper
                const commentModal = document.getElementById('comment-modal');
                if (commentModal && commentModal.classList.contains('active')) {
                    const modalOriginal = document.getElementById('modal-original-card');
                    if (modalOriginal) {
                        const previewCard = modalOriginal.querySelector('.whisper-card');
                        if (previewCard && previewCard.getAttribute('data-id') === whisperId) {
                            closeModal();
                        }
                    }
                }

                showToast('Whisper reported and hidden for safety rules. 🛡️', 'error');
                closeReportModal();

                renderFeed();
                renderStats();
                renderHome();
                if (document.getElementById('section-admin').classList.contains('active')) {
                    renderAdminDashboard();
                }
            }
        });
    }
}

function setupAdminDashboard() {
    const loginForm = document.getElementById('admin-login-form');
    const logoutBtn = document.getElementById('admin-logout-btn');
    const keywordForm = document.getElementById('admin-keyword-form');
    const keywordInput = document.getElementById('admin-keyword-input');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const usernameInput = document.getElementById('admin-username');
            const passwordInput = document.getElementById('admin-password');

            const username = usernameInput.value.trim();
            const password = passwordInput.value;

            if (username === 'admin' && password === 'password') {
                sessionStorage.setItem('cw_admin_active', 'true');
                addAuditLog('login', 'Moderator successfully logged in.');
                showToast('Admin access granted! Welcome back. 🛡️', 'success');
                usernameInput.value = '';
                passwordInput.value = '';
                renderAdminDashboard();
            } else {
                showToast('Invalid admin credentials. Please try again.', 'error');
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('cw_admin_active');
            addAuditLog('logout', 'Moderator logged out.');
            showToast('Logged out of Admin dashboard.', 'info');
            renderAdminDashboard();
        });
    }

    if (keywordForm) {
        keywordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const keyword = keywordInput.value.trim().toLowerCase();
            if (!keyword) return;

            if (bannedKeywords.includes(keyword)) {
                showToast(`"${keyword}" is already in the blacklist.`, 'info');
                return;
            }

            bannedKeywords.push(keyword);
            localStorage.setItem('cw_banned_keywords', JSON.stringify(bannedKeywords));

            addAuditLog('keyword_add', `Added keyword to blacklist: "${keyword}"`);
            showToast(`Added keyword: "${keyword}"`, 'success');
            keywordInput.value = '';

            renderAdminDashboard();
        });
    }

    renderAdminDashboard();
}

function renderAdminDashboard() {
    const isActive = sessionStorage.getItem('cw_admin_active') === 'true';
    const loginContainer = document.getElementById('admin-login-container');
    const dashboardContainer = document.getElementById('admin-dashboard-container');

    if (!isActive) {
        loginContainer.classList.remove('hidden');
        dashboardContainer.classList.add('hidden');
        return;
    }

    loginContainer.classList.add('hidden');
    dashboardContainer.classList.remove('hidden');

    const flaggedItems = getFlaggedItems();
    const flaggedCount = flaggedItems.length;
    const holdsCount = flaggedItems.filter(w => w.reportReason && w.reportReason.includes('Auto-mod')).length;

    document.getElementById('admin-stat-flagged').textContent = flaggedCount;
    document.getElementById('admin-stat-deleted').textContent = deletedCount;
    document.getElementById('admin-stat-holds').textContent = holdsCount;
    document.getElementById('admin-stat-keywords').textContent = bannedKeywords.length;
    const queueBadge = document.getElementById('admin-queue-badge');
    if (queueBadge) queueBadge.textContent = `${flaggedCount} items`;

    renderReportedQueue(flaggedItems);
    renderReportReasonsChart(flaggedItems);
    renderBannedKeywords();
    renderAuditLogs();
}

function renderReportedQueue(flaggedItems) {
    const listContainer = document.getElementById('admin-reported-queue-list');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    if (flaggedItems.length === 0) {
        listContainer.innerHTML = `
            <div class="queue-empty-state">
                🟢 Flagged queue is empty! No reported posts require review.
            </div>
        `;
        return;
    }

    flaggedItems.forEach(w => {
        const item = document.createElement('div');
        item.className = 'admin-queue-item';
        
        const isAutoMod = w.reportReason && w.reportReason.includes('Auto-mod');
        const reasonClass = isAutoMod ? 'reason-auto-mod' : '';
        const reasonText = w.reportReason || 'Reported';
        
        const timeAgo = formatTimeAgo(w.timestamp);

        const score = w.toxicityScore !== undefined ? w.toxicityScore : evaluateToxicity(w.content).score;
        const category = w.reportReason || evaluateToxicity(w.content).category || 'Reported';

        let aiBadge = '';
        if (score >= 50) {
            aiBadge = `<div class="queue-item-ai-score" style="margin-top: 6px; font-size: 0.8rem; color: #f87171; font-weight: 600; display: flex; align-items: center; gap: 4px;">
                <span>🤖 AI Risk Rating:</span>
                <span class="status-high" style="color: #ef4444; font-weight: 700;">${score}%</span>
                <span>(${escapeHTML(category)})</span>
            </div>`;
        } else {
            aiBadge = `<div class="queue-item-ai-score" style="margin-top: 6px; font-size: 0.8rem; color: #10b981; font-weight: 600; display: flex; align-items: center; gap: 4px;">
                <span>🤖 AI Risk Rating:</span>
                <span class="status-safe" style="color: #10b981; font-weight: 700;">${score}%</span>
                <span>(Low Risk / User Flagged)</span>
            </div>`;
        }

        item.innerHTML = `
            <div class="queue-item-header">
                <div class="queue-item-meta">
                    <span class="queue-item-alias">${escapeHTML(w.avatar || '👤')} ${escapeHTML(w.alias || 'Anonymous')}</span>
                    <span>• #${escapeHTML(w.tag)} • ${timeAgo}</span>
                </div>
                <span class="queue-item-reason ${reasonClass}">${escapeHTML(reasonText)}</span>
            </div>
            <div class="queue-item-body">
                <div style="font-weight: 700; font-size: 0.85rem; color: var(--accent-color); margin-bottom: 4px;">${escapeHTML(w.title)}</div>
                ${w.type === 'poll' ? `📊 <strong>Poll:</strong> ` : ''}${escapeHTML(w.content)}
                ${w.type === 'poll' ? `<div style="margin-top: 6px; font-size: 0.8rem; color: var(--text-muted);">Options: ${w.pollOptions.map(o => `"${escapeHTML(o)}"`).join(', ')}</div>` : ''}
                ${aiBadge}
            </div>
            <div class="queue-item-actions">
                <button class="btn btn-secondary btn-sm" onclick="approveWhisper('${w.id}', '${w.type}')" style="padding: 6px 12px; font-size: 0.8rem; background: rgba(52, 211, 153, 0.1); border: 1px solid rgba(52, 211, 153, 0.2); color: #34d399;">
                    ✅ Keep Post
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteWhisperPermanently('${w.id}', '${w.type}')" style="padding: 6px 12px; font-size: 0.8rem;">
                    🗑️ Delete Permanently
                </button>
            </div>
        `;
        listContainer.appendChild(item);
    });
}

function renderReportReasonsChart(flaggedItems) {
    const container = document.getElementById('admin-report-reasons-chart');
    if (!container) return;

    container.innerHTML = '';

    const reasons = ['Harassment', 'Spam', 'NSFW', 'Doxxing', 'Other', 'Auto-mod'];
    const counts = {};
    reasons.forEach(r => counts[r] = 0);

    flaggedItems.forEach(w => {
        const reason = w.reportReason || '';
        if (reason.includes('Auto-mod')) {
            counts['Auto-mod'] += 1;
        } else if (counts[reason] !== undefined) {
            counts[reason] += 1;
        } else {
            counts['Other'] += 1;
        }
    });

    const totalFlagged = flaggedItems.length;

    reasons.forEach(r => {
        const count = counts[r];
        const pct = totalFlagged > 0 ? Math.round((count / totalFlagged) * 100) : 0;

        const row = document.createElement('div');
        row.className = 'category-stat-row';
        row.style.marginBottom = '12px';
        
        let colorClass = 'var(--accent-color)';
        if (r === 'Auto-mod') colorClass = '#f97316';
        if (r === 'Harassment') colorClass = '#ef4444';
        if (r === 'NSFW') colorClass = '#ec4899';
        if (r === 'Spam') colorClass = '#3b82f6';
        if (r === 'Doxxing') colorClass = '#a855f7';

        row.innerHTML = `
            <div class="cat-stat-header" style="display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px;">
                <span class="cat-stat-name" style="font-weight: 600;">${escapeHTML(r)}</span>
                <span class="cat-stat-count" style="color: var(--text-muted);">${count} (${pct}%)</span>
            </div>
            <div class="progress-track" style="background: rgba(255,255,255,0.03); height: 6px; border-radius: 3px;">
                <div class="progress-fill" style="width: ${pct}%; background: ${colorClass}; height: 100%; border-radius: 3px; transition: width 0.5s ease-in-out;"></div>
            </div>
        `;
        container.appendChild(row);
    });
}

function renderBannedKeywords() {
    const container = document.getElementById('admin-keywords-list');
    if (!container) return;

    container.innerHTML = '';

    if (bannedKeywords.length === 0) {
        container.innerHTML = '<span class="text-muted" style="font-size: 0.8rem; padding: 5px;">No active banned keywords.</span>';
        return;
    }

    bannedKeywords.forEach(kw => {
        const badge = document.createElement('span');
        badge.className = 'keyword-tag-badge';
        badge.innerHTML = `
            <span>${escapeHTML(kw)}</span>
            <button class="keyword-remove-btn" onclick="removeBannedKeyword('${escapeHTML(kw.replace(/'/g, "\\'"))}')" aria-label="Remove keyword">&times;</button>
        `;
        container.appendChild(badge);
    });
}

function renderAuditLogs() {
    const consoleContainer = document.getElementById('admin-audit-logs');
    if (!consoleContainer) return;

    consoleContainer.innerHTML = '';

    if (auditLogs.length === 0) {
        consoleContainer.innerHTML = '<div class="log-entry"><span class="log-text">No audit logs available.</span></div>';
        return;
    }

    auditLogs.forEach(log => {
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        
        const date = new Date(log.timestamp);
        const timeStr = date.toTimeString().split(' ')[0];

        let actionClass = 'log-text';
        if (log.type === 'delete') actionClass = 'log-action-delete';
        if (log.type === 'approve') actionClass = 'log-action-approve';
        if (log.type === 'keyword_add' || log.type === 'keyword_remove') actionClass = 'log-action-keyword';

        entry.innerHTML = `
            <span class="log-time">[${timeStr}]</span>
            <span class="${actionClass}">${escapeHTML(log.text)}</span>
        `;
        consoleContainer.appendChild(entry);
    });
}

window.approveWhisper = function(id, type = 'whisper') {
    let auditMsg = '';
    
    if (type === 'whisper') {
        const idx = whispers.findIndex(w => w.id === id);
        if (idx !== -1) {
            const w = whispers[idx];
            w.flagged = false;
            delete w.reportReason;
            localStorage.setItem('cw_whispers', JSON.stringify(whispers));
            auditMsg = `Approved/kept whisper ${id} posted by "${w.alias}"`;
            renderFeed();
        }
    } else if (type === 'exam_resource') {
        const idx = examResources.findIndex(r => r.id === id);
        if (idx !== -1) {
            const r = examResources[idx];
            r.flagged = false;
            delete r.reportReason;
            localStorage.setItem('cw_exam_resources', JSON.stringify(examResources));
            auditMsg = `Approved/kept exam resource "${r.title}"`;
            renderExamHub();
        }
    } else if (type === 'prof_review') {
        let found = false;
        for (const prof of professors) {
            if (prof.reviews) {
                const idx = prof.reviews.findIndex(r => r.id === id);
                if (idx !== -1) {
                    const r = prof.reviews[idx];
                    r.flagged = false;
                    delete r.reportReason;
                    recalculateProfRatings(prof);
                    localStorage.setItem('cw_professors', JSON.stringify(professors));
                    auditMsg = `Approved/kept professor review for "${prof.name}"`;
                    renderProfInfo();
                    found = true;
                    break;
                }
            }
        }
    } else if (type === 'canteen_review') {
        const idx = canteenReviews.findIndex(r => r.id === id);
        if (idx !== -1) {
            const r = canteenReviews[idx];
            r.flagged = false;
            delete r.reportReason;
            localStorage.setItem('cw_canteen_reviews', JSON.stringify(canteenReviews));
            updateFoodItemRating(r.foodId);
            auditMsg = `Approved/kept food review for "${r.foodName}"`;
            renderCanteen();
        }
    } else if (type === 'campus_update') {
        const idx = campusUpdates.findIndex(u => u.id === id);
        if (idx !== -1) {
            const u = campusUpdates[idx];
            u.flagged = false;
            delete u.reportReason;
            localStorage.setItem('cw_campus_updates', JSON.stringify(campusUpdates));
            auditMsg = `Approved/kept campus notice "${u.title}"`;
            renderUpdates();
        }
    } else if (type === 'resource_library') {
        const idx = resourcesLibrary.findIndex(r => r.id === id);
        if (idx !== -1) {
            const r = resourcesLibrary[idx];
            r.flagged = false;
            delete r.reportReason;
            localStorage.setItem('cw_resources_library', JSON.stringify(resourcesLibrary));
            auditMsg = `Approved/kept shared file "${r.name}"`;
            renderResourcesLibrary();
        }
    }

    if (auditMsg) {
        addAuditLog('approve', auditMsg);
        showToast('Item approved and restored. ✅', 'success');
        renderAdminDashboard();
        renderStats();
        renderHome();
    }
};

window.deleteWhisperPermanently = function(id, type = 'whisper') {
    let auditMsg = '';
    
    if (type === 'whisper') {
        const idx = whispers.findIndex(w => w.id === id);
        if (idx !== -1) {
            const w = whispers[idx];
            whispers.splice(idx, 1);
            localStorage.setItem('cw_whispers', JSON.stringify(whispers));
            auditMsg = `Permanently deleted whisper ${id} ("${w.content.substring(0, 20)}...")`;
            renderFeed();
        }
    } else if (type === 'exam_resource') {
        const idx = examResources.findIndex(r => r.id === id);
        if (idx !== -1) {
            const r = examResources[idx];
            examResources.splice(idx, 1);
            localStorage.setItem('cw_exam_resources', JSON.stringify(examResources));
            auditMsg = `Permanently deleted exam resource "${r.title}"`;
            renderExamHub();
        }
    } else if (type === 'prof_review') {
        for (const prof of professors) {
            if (prof.reviews) {
                const idx = prof.reviews.findIndex(r => r.id === id);
                if (idx !== -1) {
                    const r = prof.reviews[idx];
                    prof.reviews.splice(idx, 1);
                    recalculateProfRatings(prof);
                    localStorage.setItem('cw_professors', JSON.stringify(professors));
                    auditMsg = `Permanently deleted professor review for "${prof.name}"`;
                    renderProfInfo();
                    break;
                }
            }
        }
    } else if (type === 'canteen_review') {
        const idx = canteenReviews.findIndex(r => r.id === id);
        if (idx !== -1) {
            const r = canteenReviews[idx];
            canteenReviews.splice(idx, 1);
            localStorage.setItem('cw_canteen_reviews', JSON.stringify(canteenReviews));
            updateFoodItemRating(r.foodId);
            auditMsg = `Permanently deleted food review for "${r.foodName}"`;
            renderCanteen();
        }
    } else if (type === 'campus_update') {
        const idx = campusUpdates.findIndex(u => u.id === id);
        if (idx !== -1) {
            const u = campusUpdates[idx];
            campusUpdates.splice(idx, 1);
            localStorage.setItem('cw_campus_updates', JSON.stringify(campusUpdates));
            auditMsg = `Permanently deleted campus notice "${u.title}"`;
            renderUpdates();
        }
    } else if (type === 'resource_library') {
        const idx = resourcesLibrary.findIndex(r => r.id === id);
        if (idx !== -1) {
            const r = resourcesLibrary[idx];
            resourcesLibrary.splice(idx, 1);
            localStorage.setItem('cw_resources_library', JSON.stringify(resourcesLibrary));
            auditMsg = `Permanently deleted shared file "${r.name}"`;
            renderResourcesLibrary();
        }
    }

    if (auditMsg) {
        deletedCount += 1;
        localStorage.setItem('cw_deleted_count', deletedCount);
        addAuditLog('delete', auditMsg);
        showToast('Item permanently deleted. 🗑️', 'error');
        renderAdminDashboard();
        renderStats();
        renderHome();
    }
};

window.removeBannedKeyword = function(keyword) {
    const idx = bannedKeywords.indexOf(keyword);
    if (idx === -1) return;

    bannedKeywords.splice(idx, 1);
    localStorage.setItem('cw_banned_keywords', JSON.stringify(bannedKeywords));

    addAuditLog('keyword_remove', `Removed keyword from blacklist: "${keyword}"`);
    showToast(`Keyword "${keyword}" removed.`, 'info');

    renderAdminDashboard();
};


// ================= AI SAFETY & SENTIMENT ANALYSIS HEURISTICS =================

const SENTIMENT_DICT = {
    // Positive words
    'happy': 3, 'excited': 4, 'love': 4, 'amazing': 4, 'great': 3, 'awesome': 4,
    'good': 2, 'glad': 2, 'wonderful': 4, 'best': 3, 'legend': 4, 'chill': 3,
    'wholesome': 3, 'cute': 3, 'nice': 2, 'smile': 2, 'fun': 3, 'joy': 4,
    'hope': 2, 'hopeful': 3, 'passed': 2, 'pass': 2, 'friendly': 3,
    'perfect': 4, 'thanks': 2, 'thank': 2, 'appreciate': 3, 'sweet': 3,
    
    // Negative words
    'sad': -3, 'depressed': -4, 'lonely': -3, 'hate': -3, 'bad': -2, 'worst': -4,
    'fail': -3, 'failing': -3, 'stress': -3, 'stressed': -3, 'crying': -3, 'cry': -2,
    'angry': -3, 'annoyed': -2, 'annoying': -3, 'disappointment': -3, 'disappointed': -3,
    'useless': -3, 'pain': -3, 'struggling': -2, 'struggle': -2, 'loneliness': -3,
    'hard': -1, 'difficult': -2, 'boring': -2, 'ugly': -3, 'ruined': -3, 'terrible': -4,
    'horrible': -4, 'crap': -2, 'shit': -3, 'kill': -3, 'hell': -2
};

function analyzeSentimentAndMood(text, selectedTag = 'Confessions') {
    const cleanText = text.toLowerCase();
    const words = cleanText.split(/\W+/);
    
    let score = 0;
    words.forEach(w => {
        if (SENTIMENT_DICT[w] !== undefined) {
            score += SENTIMENT_DICT[w];
        }
    });

    let sentimentText = 'Neutral';
    if (score > 1) sentimentText = 'Positive';
    else if (score < -1) sentimentText = 'Negative';

    let mood = 'Peaceful 🍃';

    // Heuristics for mood determination
    const hasWord = (list) => list.some(w => cleanText.includes(w));

    if (selectedTag === 'Crushes' || hasWord(['crush', 'love', 'cute', 'beautiful', 'gorgeous', 'handsome', 'attractive', 'library guy', 'library girl', 'date', 'ask out', 'staring at'])) {
        mood = 'Hopeful/Crush 💖';
    } else if (hasWord(['suicide', 'end my life', 'kill myself', 'cutting', 'self-harm', 'die'])) {
        mood = 'Melancholy 💙';
    } else if (hasWord(['cry', 'crying', 'sad', 'depressed', 'lonely', 'alone', 'heartbroke', 'unhappy', 'miss him', 'miss her'])) {
        mood = 'Melancholy 💙';
    } else if (selectedTag === 'Exams' || selectedTag === 'Academic' || hasWord(['exam', 'test', 'midterm', 'final', 'stress', 'grade', 'fail', 'failing', 'homework', 'assignment', 'lab report', 'study', 'studying'])) {
        mood = 'Stressed 📝';
    } else if (hasWord(['hate', 'angry', 'mad', 'annoy', 'worst', 'sucks', 'garbage', 'trash', 'disappointment', 'awful', 'terrible'])) {
        mood = 'Ranting 🔥';
    } else if (score >= 3 || hasWord(['excited', 'exciting', 'yay', 'legend', 'awesome', 'amazing', 'happy', 'great', 'fun', 'passed'])) {
        mood = 'Excited 🎉';
    } else if (selectedTag === 'Confessions' || hasWord(['secret', 'gossip', 'rumor', 'apparently', 'cheat', 'drama', 'leak', 'accidentally', 'caught', 'whisper'])) {
        mood = 'Gossipy 🤫';
    }

    return { score, sentimentText, mood };
}

function evaluateToxicity(text) {
    const cleanText = text.toLowerCase();
    
    // 1. Self-Harm/Crisis Check
    const selfHarmRegex = /\b(suicide|kill myself|end my life|slit my wrist|slitting my|cutting myself|cutting my|hang myself|jumping off|suicidal|want to die|wish i was dead)\b/i;
    if (selfHarmRegex.test(cleanText)) {
        return {
            score: 95,
            level: 'High',
            category: 'Self-Harm / Crisis',
            warning: 'If you are experiencing difficult feelings or thoughts of self-harm, please know you are not alone. Support is available: call/text the Suicide & Crisis Lifeline at 988 or text HOME to 741741. Free, 24/7, confidential.'
        };
    }

    // 2. Doxxing/Personal Data Check
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
    const phoneRegex = /\b(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/;
    
    // We only test nameRegex on the original case text, but excluding some common capitalized phrases or start of sentence if it matches standard patterns
    let hasName = false;
    const nameMatches = text.match(/\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/g);
    if (nameMatches) {
        // Exclude some common capitalized words that aren't names
        const exclusions = ['Campus Whisper', 'Confused Freshman', 'Library Lurker', 'Study Buddy', 'Study Group', 'Building A', 'Building B', 'Room 402', 'Building C', 'Calculus Ii', 'Calculus I', 'Advanced Mechanics', 'Free peer'];
        const validNames = nameMatches.filter(m => !exclusions.includes(m));
        if (validNames.length > 0) {
            hasName = true;
        }
    }

    if (emailRegex.test(cleanText) || phoneRegex.test(cleanText) || hasName) {
        return {
            score: 85,
            level: 'High',
            category: 'Doxxing / Personal Info',
            warning: 'Sharing full names, email addresses, or phone numbers violates our privacy guidelines. Please use initials (e.g. Prof H. or J.D.) to keep it anonymous.'
        };
    }

    // 3. Cyberbullying / Harassment / Hate Speech Check
    const hateRegex = /\b(asshole|bitch|slut|whore|retard|fag|faggot|nigger|kike|tranny|dyke|motherfucker|cocksucker|dickhead|idiot|loser|moron|dumbass|fuck you|you suck|piece of shit)\b/i;
    if (hateRegex.test(cleanText)) {
        return {
            score: 75,
            level: 'High',
            category: 'Harassment / Hate Speech',
            warning: 'Direct insults, hate speech, or offensive slurs are not allowed. Please express your feedback constructively without abusive language.'
        };
    }

    // 4. Banned Keywords check
    let matchedKw = '';
    const containsBanned = bannedKeywords.some(kw => {
        if (cleanText.includes(kw.toLowerCase())) {
            matchedKw = kw;
            return true;
        }
        return false;
    });

    if (containsBanned) {
        return {
            score: 70,
            level: 'High',
            category: 'Banned Keywords',
            warning: `This text contains the word "${matchedKw}", which is currently blacklisted by moderator safety filters.`
        };
    }

    // Generic bad words check for medium risk
    const toxicWords = ['sucks', 'stupid', 'annoying', 'hate', 'bad', 'worst', 'crap', 'shit', 'ruined', 'crying', 'fail'];
    const countToxic = toxicWords.filter(w => cleanText.includes(w)).length;
    if (countToxic >= 3) {
        return {
            score: 45,
            level: 'Medium',
            category: 'Profanity / Negative Tone',
            warning: 'Your whisper has a highly negative or profane tone. Consider phrasing it more constructively.'
        };
    } else if (countToxic > 0) {
        return {
            score: 25,
            level: 'Low',
            category: 'None',
            warning: ''
        };
    }

    return {
        score: 5,
        level: 'Safe',
        category: 'None',
        warning: ''
    };
}

function generateSafeSuggestions(text, evalResult) {
    const suggestions = [];

    if (evalResult.category === 'Self-Harm / Crisis') {
        suggestions.push({
            icon: '💙',
            text: 'Need someone to talk to? The university counseling center (Building A, Room 402) is open and free. Or text HOME to 741741 to speak to a counselor.'
        });
    }

    if (evalResult.category === 'Doxxing / Personal Info') {
        suggestions.push({
            icon: '💡',
            text: 'Try using initials (e.g. Prof Henderson -> Prof H.) or describe them generally ("my roommate", "the library staff") instead of sharing full names.'
        });
        suggestions.push({
            icon: '🔒',
            text: 'Remove phone numbers or email addresses. Sharing personal contact info violates student privacy guidelines.'
        });
    }

    if (evalResult.category === 'Harassment / Hate Speech') {
        suggestions.push({
            icon: '✨',
            text: 'Express frustration constructively. Instead of attacking individuals ("they are garbage"), state the problem ("their policies feel unfair").'
        });
    }

    if (evalResult.category === 'Banned Keywords') {
        suggestions.push({
            icon: '🚫',
            text: 'Replace restricted terms with general descriptors (e.g., instead of "examleak", write "exam questions").'
        });
    }

    if (evalResult.category === 'Profanity / Negative Tone') {
        suggestions.push({
            icon: '💡',
            text: 'Soften the tone slightly. Whispers that are constructive get 3x higher community upvotes and helpful comments.'
        });
    }

    // Default general tips if nothing critical is found
    if (suggestions.length === 0 && text.length > 5) {
        if (text.toLowerCase().includes('crush') || text.toLowerCase().includes('girl') || text.toLowerCase().includes('guy')) {
            suggestions.push({
                icon: '💖',
                text: 'Writing about a crush? Mention wholesome details like headphone color or book titles to help them recognize themselves!'
            });
        } else if (text.toLowerCase().includes('exam') || text.toLowerCase().includes('stress') || text.toLowerCase().includes('fail')) {
            suggestions.push({
                icon: '📝',
                text: 'Exam stress is shared by many! Ask if anyone wants to study together in the comments to build a group.'
            });
        }
    }

    return suggestions;
}

// ================= STARTUP-LEVEL UI PREMIUM HELPER LOGIC =================

// Interactive Particle System Canvas Controller
function initParticlesBg() {
    const canvas = document.getElementById('bg-particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    const particleCount = 40;
    const connectionDist = 120;
    const mouse = { x: null, y: null, radius: 120 };
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    
    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5; // Slow drift velocity
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 2 + 1.5;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            // Boundary Wrap
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
            
            // Mouse Repulsion Physics
            if (mouse.x !== null && mouse.y !== null) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    const angle = Math.atan2(dy, dx);
                    this.x += Math.cos(angle) * force * 2;
                    this.y += Math.sin(angle) * force * 2;
                }
            }
        }
        
        draw(color) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        }
    }
    
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const computedStyle = getComputedStyle(document.body);
        const accent = computedStyle.getPropertyValue('--accent-color').trim() || '#6366f1';
        
        // Update and draw particles
        particles.forEach(p => {
            p.update();
            p.draw(accent + '55'); // Semi-transparent accent
        });
        
        // Draw connection web lines
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const p1 = particles[i];
                const p2 = particles[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < connectionDist) {
                    const alpha = (1 - (dist / connectionDist)) * 0.15;
                    ctx.save();
                    ctx.globalAlpha = alpha;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = accent;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                    ctx.restore();
                }
            }
        }
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// Render skeleton loaders for a given container
function renderSkeletons(container, count = 3) {
    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton-card';
        skeleton.innerHTML = `
            <div class="skeleton-card-body">
                <div class="skeleton-card-line"></div>
                <div class="skeleton-card-line"></div>
                <div class="skeleton-card-line"></div>
                <div class="skeleton-card-line"></div>
            </div>
            <div class="skeleton-card-footer">
                <div class="skeleton-card-footer-left"></div>
                <div class="skeleton-card-footer-right"></div>
            </div>
        `;
        container.appendChild(skeleton);
    }
}

// Show live commenting typing bubble
function showTypingIndicator(authorEmoji = '🦊', authorName = 'Anon') {
    const listDiv = document.getElementById('modal-comments-list');
    if (!listDiv) return;
    
    if (document.getElementById('modal-typing-indicator')) return;

    // Remove empty comments text if present
    const emptyText = listDiv.querySelector('.text-muted');
    if (emptyText && emptyText.textContent.includes('No comments shared yet')) {
        emptyText.remove();
    }

    const typingBubble = document.createElement('div');
    typingBubble.id = 'modal-typing-indicator';
    typingBubble.className = 'typing-indicator-bubble';
    typingBubble.innerHTML = `
        <span>🤫 ${escapeHTML(authorName + authorEmoji)} is typing</span>
        <div class="dot-flashing"></div>
    `;
    listDiv.appendChild(typingBubble);

    const body = document.querySelector('#comment-modal .modal-body');
    if (body) {
        body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
    }
}

// Remove live commenting typing bubble
function removeTypingIndicator() {
    const indicator = document.getElementById('modal-typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}

// Simulates context-appropriate comments added to active modal
function triggerSimulatedComment(whisper) {
    const avatars = ['🦊', '🐱', '🐼', '🐸', '🐨', '🦁', '🦄', '🦉'];
    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
    const randomName = 'Anon' + Math.floor(Math.random() * 900 + 100);

    const commentsByTag = {
        'Crushes': [
            "Omg who is this? We need to find them!",
            "This is so cute, please let us know if you find them!",
            "Is this about the guy in the library? I think he goes there every Tuesday.",
            "Shoot your shot! Life is too short.",
            "This is the wholesomeness I needed today."
        ],
        'Exams': [
            "Honestly, that test was brutal. I'm just hoping for a curve.",
            "Professor Henderson should be banned from making exams.",
            "Wait, did anyone solve question 3? It made no sense.",
            "I'm literally going to cry in the courtyard now.",
            "Calculus average is going to be subterranean."
        ],
        'Academic': [
            "Count me in for the study group! Where are we meeting?",
            "Have you tried looking up the solutions on library guides?",
            "This is the worst, but it gets better in upper division classes.",
            "Try the peer tutoring desk on the 3rd floor, they're super helpful."
        ],
        'Confessions': [
            "I can't believe this actually happened haha.",
            "This is the most relatable post I've seen all day.",
            "Wait, is this real? Omg.",
            "Campus tea is getting spicy today.",
            "Glad you got away with that one!"
        ]
    };

    const defaultComments = [
        "I can't believe this actually happened haha.",
        "This is the most relatable post I've seen all day.",
        "Thanks for sharing, made my day.",
        "Wait, is this real? Omg.",
        "Campus tea is getting spicy today."
    ];

    const tagComments = commentsByTag[whisper.tag] || defaultComments;
    const commentText = tagComments[Math.floor(Math.random() * tagComments.length)];

    // Add typing indicator
    showTypingIndicator(randomAvatar, randomName);

    // After 2.5 seconds, append comment
    simulationCommentTimer = setTimeout(() => {
        removeTypingIndicator();
        
        const newComment = {
            author: randomName + randomAvatar,
            text: commentText,
            timestamp: Date.now()
        };

        if (!whisper.comments) {
            whisper.comments = [];
        }
        
        whisper.comments.push(newComment);
        localStorage.setItem('cw_whispers', JSON.stringify(whispers));

        // Append to UI list
        const listDiv = document.getElementById('modal-comments-list');
        if (listDiv) {
            const emptyText = listDiv.querySelector('.text-muted');
            if (emptyText && emptyText.textContent.includes('No comments shared yet')) {
                emptyText.remove();
            }

            const item = document.createElement('div');
            item.className = 'comment-item comment-item-new';
            
            const timeAgo = 'Just now';
            item.innerHTML = `
                <div class="comment-meta">
                    <span class="comment-author">🤫 ${escapeHTML(newComment.author)}</span>
                    <span>${timeAgo}</span>
                </div>
                <p class="comment-text">${escapeHTML(newComment.text)}</p>
            `;
            listDiv.appendChild(item);

            const body = document.querySelector('#comment-modal .modal-body');
            if (body) {
                body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
            }
        }

        // Increment comment count badge on corresponding card
        const cardEl = document.querySelector(`.whisper-card[data-id="${whisper.id}"]`);
        if (cardEl) {
            const commentCountSpan = cardEl.querySelector('.comment-btn span');
            if (commentCountSpan) {
                commentCountSpan.textContent = whisper.comments.length;
            }
        }

        // Re-render stats & home preview
        renderStats();
        renderHome();
        
        showToast('New simulated comment added! 💬', 'info');
    }, 2500);
}

// ================= PREMIUM SECTIONS UTILITIES & RENDER HANDLERS =================

function getFlaggedItems() {
    const list = [];
    
    // 1. Whispers
    whispers.forEach(w => {
        if (w.flagged) {
            list.push({
                id: w.id,
                type: 'whisper',
                title: `Whisper by ${escapeHTML(w.alias || 'Anonymous')}`,
                content: w.content,
                timestamp: w.timestamp,
                avatar: w.avatar || '👤',
                alias: w.alias || 'Anonymous',
                tag: w.tag,
                reportReason: w.reportReason,
                toxicityScore: w.toxicityScore
            });
        }
    });

    // 2. Exam Resources
    examResources.forEach(er => {
        if (er.flagged) {
            list.push({
                id: er.id,
                type: 'exam_resource',
                title: `Exam Resource: ${escapeHTML(er.title)}`,
                content: `${er.subject} (${er.branch} Sem ${er.sem}) - ${er.desc}`,
                timestamp: er.timestamp,
                avatar: '📄',
                alias: 'Uploader',
                tag: 'Exam Hub',
                reportReason: er.reportReason,
                toxicityScore: er.toxicityScore
            });
        }
    });

    // 3. Professor Reviews
    professors.forEach(prof => {
        if (prof.reviews) {
            prof.reviews.forEach(r => {
                if (r.flagged) {
                    list.push({
                        id: r.id,
                        type: 'prof_review',
                        title: `Prof Review: ${escapeHTML(prof.name)}`,
                        content: r.comment,
                        timestamp: r.timestamp,
                        avatar: '👨‍🏫',
                        alias: 'Reviewer',
                        tag: 'Professor Info',
                        reportReason: r.reportReason,
                        toxicityScore: r.toxicityScore,
                        profId: prof.id
                    });
                }
            });
        }
    });

    // 4. Canteen Reviews
    canteenReviews.forEach(cr => {
        if (cr.flagged) {
            list.push({
                id: cr.id,
                type: 'canteen_review',
                title: `Food Review: ${escapeHTML(cr.foodName)}`,
                content: cr.comment,
                timestamp: cr.timestamp,
                avatar: '🍕',
                alias: 'Reviewer',
                tag: 'Canteen Corner',
                reportReason: cr.reportReason,
                toxicityScore: cr.toxicityScore,
                foodId: cr.foodId
            });
        }
    });

    // 5. Campus Updates
    campusUpdates.forEach(cu => {
        if (cu.flagged) {
            list.push({
                id: cu.id,
                type: 'campus_update',
                title: `Notice: ${escapeHTML(cu.title)}`,
                content: cu.desc,
                timestamp: cu.timestamp,
                avatar: '📢',
                alias: cu.contact || 'Organizer',
                tag: cu.cat,
                reportReason: cu.reportReason,
                toxicityScore: cu.toxicityScore
            });
        }
    });

    // 6. Resource Library
    resourcesLibrary.forEach(rl => {
        if (rl.flagged) {
            list.push({
                id: rl.id,
                type: 'resource_library',
                title: `Shared File: ${escapeHTML(rl.name)}`,
                content: rl.desc,
                timestamp: rl.timestamp,
                avatar: '📁',
                alias: 'Contributor',
                tag: rl.cat,
                reportReason: rl.reportReason,
                toxicityScore: rl.toxicityScore
            });
        }
    });

    return list.sort((a, b) => b.timestamp - a.timestamp);
}

// Recalculate professor ratings and tags
function recalculateProfRatings(prof) {
    const activeReviews = prof.reviews ? prof.reviews.filter(r => !r.flagged) : [];
    if (activeReviews.length === 0) {
        prof.helpfulRating = 0;
        prof.doubtRating = 0;
        prof.tags = [];
    } else {
        const sumHelpful = activeReviews.reduce((sum, r) => sum + r.helpfulRating, 0);
        const sumDoubt = activeReviews.reduce((sum, r) => sum + r.doubtRating, 0);
        prof.helpfulRating = parseFloat((sumHelpful / activeReviews.length).toFixed(1));
        prof.doubtRating = parseFloat((sumDoubt / activeReviews.length).toFixed(1));
        
        // Aggregate tags
        const tagCounts = {};
        activeReviews.forEach(r => {
            if (r.tags && Array.isArray(r.tags)) {
                r.tags.forEach(t => {
                    const cleanTag = t.trim();
                    if (cleanTag) {
                        tagCounts[cleanTag] = (tagCounts[cleanTag] || 0) + 1;
                    }
                });
            }
        });
        
        prof.tags = Object.keys(tagCounts)
            .sort((a, b) => tagCounts[b] - tagCounts[a])
            .slice(0, 3);
    }
}

// Sync food average rating and vote count
function updateFoodItemRating(foodId) {
    const item = canteenItems.find(f => f.id === foodId);
    if (!item) return;
    const activeReviews = canteenReviews.filter(r => r.foodId === foodId && !r.flagged);
    if (activeReviews.length === 0) {
        // Leave initial ratings if no reviews are present
    } else {
        const sumRating = activeReviews.reduce((sum, r) => sum + r.rating, 0);
        item.rating = parseFloat((sumRating / activeReviews.length).toFixed(1));
        item.votes = activeReviews.length;
    }
    localStorage.setItem('cw_canteen_items', JSON.stringify(canteenItems));
}

// Star Rating Interactive highlight binders
function bindStarRatingInput(containerId, hiddenInputId) {
    const container = document.getElementById(containerId);
    const hiddenInput = document.getElementById(hiddenInputId);
    if (!container || !hiddenInput) return;

    const stars = container.querySelectorAll('span');
    stars.forEach(star => {
        star.addEventListener('mouseenter', () => {
            const val = parseInt(star.getAttribute('data-value'), 10);
            highlightStars(stars, val);
        });

        star.addEventListener('mouseleave', () => {
            const activeVal = parseInt(hiddenInput.value, 10);
            highlightStars(stars, activeVal);
        });

        star.addEventListener('click', () => {
            const val = parseInt(star.getAttribute('data-value'), 10);
            hiddenInput.value = val;
            highlightStars(stars, val);
        });
    });
}

function highlightStars(stars, val) {
    stars.forEach(star => {
        const starVal = parseInt(star.getAttribute('data-value'), 10);
        if (starVal <= val) {
            star.style.color = '#fbbf24';
        } else {
            star.style.color = 'rgba(255,255,255,0.2)';
        }
    });
}

function resetStarsInput(containerId, hiddenInputId) {
    const container = document.getElementById(containerId);
    const hiddenInput = document.getElementById(hiddenInputId);
    if (hiddenInput) hiddenInput.value = '0';
    if (container) {
        const stars = container.querySelectorAll('span');
        highlightStars(stars, 0);
    }
}

// Mock Download view action trigger
window.mockDownload = function(fileName) {
    showToast(`Downloading ${fileName}... 📥`, 'success');
    setTimeout(() => {
        showToast(`${fileName} downloaded successfully! ✅`, 'success');
    }, 1500);
};

// Exam Hub cards renderer
function createExamCardHTML(r) {
    const card = document.createElement('div');
    card.className = 'whisper-card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.justifyContent = 'space-between';
    card.style.gap = '15px';
    
    const timeAgo = formatTimeAgo(r.timestamp);
    const catEmojiMap = {
        'Notes': '📚 Notes',
        'PYQ': '📄 PYQ Paper',
        'Syllabus': '🗺️ Syllabus',
        'Tips': '💡 Exam Tip'
    };
    const catBadge = catEmojiMap[r.cat] || r.cat;
    
    card.innerHTML = `
        <div class="card-header" style="display: flex; justify-content: space-between; align-items: flex-start;">
            <span class="whisper-tag" style="background: rgba(255,255,255,0.05); padding: 4px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 600;">${catBadge}</span>
            <span style="font-size: 0.75rem; color: var(--text-muted);">${timeAgo}</span>
        </div>
        <div class="card-body" style="flex: 1;">
            <h4 style="font-family: var(--font-headings); font-size: 1.1rem; font-weight: 700; margin-bottom: 4px; color: var(--text-primary);">${escapeHTML(r.title)}</h4>
            <div style="font-size: 0.8rem; color: var(--accent-color); font-weight: 600; margin-bottom: 8px;">
                ${escapeHTML(r.subject)} ${r.code ? `(${escapeHTML(r.code)})` : ''}
            </div>
            <p style="color: var(--text-muted); font-size: 0.85rem; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 12px;">
                ${escapeHTML(r.desc)}
            </p>
        </div>
        <div class="card-footer" style="border-top: 1px solid var(--card-border); padding-top: 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 0.75rem; color: var(--text-muted);">
            <div>
                <span>📍 Sem ${r.sem}</span> • <span>${r.branch}</span>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="mockDownload('${escapeHTML(r.file || 'resource.pdf')}')" style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; font-size: 0.75rem;">
                📥 Download (${escapeHTML(r.size || '1.0 MB')})
            </button>
        </div>
    `;
    return card;
}

// Professor Cards renderer
function createProfCardHTML(p) {
    const card = document.createElement('div');
    card.className = 'whisper-card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '15px';
    
    const activeReviews = p.reviews ? p.reviews.filter(r => !r.flagged) : [];
    
    const helpfulStarsStr = '★'.repeat(Math.round(p.helpfulRating)) + '☆'.repeat(5 - Math.round(p.helpfulRating));
    const doubtStarsStr = '★'.repeat(Math.round(p.doubtRating)) + '☆'.repeat(5 - Math.round(p.doubtRating));
    
    const tagsStr = p.tags.map(t => `<span class="whisper-tag" style="font-size: 0.7rem; padding: 2px 6px; border-radius: 4px; background: rgba(99, 102, 241, 0.1); color: var(--accent-color); border: 1px solid rgba(99, 102, 241, 0.2);">${escapeHTML(t)}</span>`).join(' ');
    
    let feedbackListHTML = '';
    if (activeReviews.length === 0) {
        feedbackListHTML = `<p style="color: var(--text-muted); font-size: 0.8rem; font-style: italic; margin: 0;">No active reviews yet. Be the first to review!</p>`;
    } else {
        feedbackListHTML = activeReviews.map(r => `
            <div style="border-left: 2px solid var(--accent-color); padding-left: 8px; margin-bottom: 8px; font-size: 0.8rem;">
                <div style="color: var(--text-muted); font-size: 0.75rem; margin-bottom: 2px;">
                    <span>🤫 Anonymous</span> • <span>${formatTimeAgo(r.timestamp)}</span>
                </div>
                <p style="color: var(--text-secondary); margin: 0; line-height: 1.3;">"${escapeHTML(r.comment)}"</p>
            </div>
        `).join('');
    }
    
    card.innerHTML = `
        <div class="card-header" style="display: flex; justify-content: space-between; align-items: flex-start;">
            <div>
                <h4 style="font-family: var(--font-headings); font-size: 1.15rem; font-weight: 700; margin-bottom: 2px; color: var(--text-primary);">${escapeHTML(p.name)}</h4>
                <span style="font-size: 0.75rem; color: var(--accent-color); font-weight: 600;">${p.dept} Department</span>
            </div>
            <span class="whisper-tag" style="background: rgba(255,255,255,0.05); font-size: 0.7rem;">📚 ${escapeHTML(p.subject)}</span>
        </div>
        
        <div class="ratings-block" style="display: flex; flex-direction: column; gap: 6px; font-size: 0.8rem; background: rgba(255,255,255,0.01); padding: 8px; border-radius: var(--border-radius-sm); border: 1px solid var(--card-border);">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="color: var(--text-muted);">Helpfulness:</span>
                <span style="color: #fbbf24; font-weight: 600;">${helpfulStarsStr} <span style="font-size: 0.75rem; color: var(--text-secondary);">(${p.helpfulRating})</span></span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="color: var(--text-muted);">Doubt-Solving:</span>
                <span style="color: #fbbf24; font-weight: 600;">${doubtStarsStr} <span style="font-size: 0.75rem; color: var(--text-secondary);">(${p.doubtRating})</span></span>
            </div>
        </div>
        
        <div class="tags-block" style="display: flex; flex-wrap: wrap; gap: 4px;">
            ${tagsStr}
        </div>
        
        <div class="feedbacks-block" style="flex: 1; margin-top: 5px; border-top: 1px solid var(--card-border); padding-top: 10px; max-height: 150px; overflow-y: auto;">
            <h5 style="font-size: 0.8rem; font-weight: 700; margin-bottom: 6px; color: var(--text-muted);">Student Reviews:</h5>
            ${feedbackListHTML}
        </div>
        
        <div class="card-footer" style="padding-top: 8px;">
            <button class="btn btn-secondary btn-sm" onclick="openAddReviewModal('${p.id}', '${escapeHTML(p.name.replace(/'/g, "\\'"))}')" style="width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 4px;">
                ⭐ Add Feedback
            </button>
        </div>
    `;
    return card;
}

window.openAddReviewModal = function(profId, profName) {
    const idInput = document.getElementById('prof-form-id');
    const nameDisplay = document.getElementById('prof-form-name-display');
    if (idInput) idInput.value = profId;
    if (nameDisplay) nameDisplay.value = profName;
    
    resetStarsInput('prof-helpful-stars', 'prof-form-rating-helpful');
    resetStarsInput('prof-doubt-stars', 'prof-form-rating-doubt');
    
    const commentInput = document.getElementById('prof-form-comment');
    const tagsInput = document.getElementById('prof-form-tags');
    if (commentInput) commentInput.value = '';
    if (tagsInput) tagsInput.value = '';
    
    openModal('add-prof-review-modal');
};

// Canteen food item card renderer
function createFoodCardHTML(f) {
    const card = document.createElement('div');
    card.className = 'whisper-card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.justifyContent = 'space-between';
    card.style.padding = '15px';
    
    const starsStr = '★'.repeat(Math.round(f.rating)) + '☆'.repeat(5 - Math.round(f.rating));
    
    card.innerHTML = `
        <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                <span class="whisper-tag" style="background: rgba(255,255,255,0.05); font-size: 0.7rem; padding: 2px 6px; border-radius: 4px;">${escapeHTML(f.category)}</span>
                <span style="font-weight: 700; color: var(--accent-color); font-size: 0.95rem;">${escapeHTML(f.price)}</span>
            </div>
            <h4 style="font-family: var(--font-headings); font-size: 1.05rem; font-weight: 700; margin-bottom: 6px; color: var(--text-primary);">${escapeHTML(f.name)}</h4>
        </div>
        <div style="display: flex; align-items: center; gap: 6px; font-size: 0.75rem; color: #fbbf24; margin-top: 10px; border-top: 1px solid var(--card-border); padding-top: 10px;">
            <span>${starsStr}</span>
            <span style="color: var(--text-muted);">(${f.rating} • ${f.votes} votes)</span>
        </div>
    `;
    return card;
}

// Canteen review row renderer
function createCanteenReviewRowHTML(r) {
    const div = document.createElement('div');
    div.style.padding = '10px';
    div.style.background = 'rgba(255,255,255,0.02)';
    div.style.border = '1px solid var(--card-border)';
    div.style.borderRadius = 'var(--border-radius-sm)';
    div.style.fontSize = '0.8rem';
    
    const starsStr = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
    
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 4px; color: var(--text-muted);">
            <span style="font-weight: 600; color: var(--text-primary);">${escapeHTML(r.foodName)}</span>
            <span>${formatTimeAgo(r.timestamp)}</span>
        </div>
        <div style="color: #fbbf24; margin-bottom: 4px;">${starsStr}</div>
        <p style="color: var(--text-secondary); margin: 0; line-height: 1.3;">"${escapeHTML(r.comment)}"</p>
    `;
    return div;
}

// Canteen food ranking row renderer
function createFoodRankingRowHTML(f, index) {
    const div = document.createElement('div');
    div.style.display = 'flex';
    div.style.alignItems = 'center';
    div.style.justifyContent = 'space-between';
    div.style.padding = '8px 12px';
    div.style.background = 'rgba(255,255,255,0.01)';
    div.style.border = '1px solid var(--card-border)';
    div.style.borderRadius = 'var(--border-radius-sm)';
    div.style.fontSize = '0.8rem';
    
    const medals = ['🥇', '🥈', '🥉'];
    const prefix = medals[index] || `#${index + 1}`;
    
    div.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 1.1rem;">${prefix}</span>
            <div>
                <span style="font-weight: 600; color: var(--text-primary);">${escapeHTML(f.name)}</span>
                <div style="font-size: 0.7rem; color: var(--text-muted);">${escapeHTML(f.category)} • ${escapeHTML(f.price)}</div>
            </div>
        </div>
        <span style="color: #fbbf24; font-weight: 700;">★ ${f.rating}</span>
    `;
    return div;
}

function populateCanteenSelect() {
    const selectEl = document.getElementById('food-form-select');
    if (selectEl) {
        selectEl.innerHTML = canteenItems.map(item => `
            <option value="${item.id}">${escapeHTML(item.name)}</option>
        `).join('');
    }
}

// Notice board card renderer
function createNoticeCardHTML(u) {
    const card = document.createElement('div');
    card.className = 'whisper-card';
    
    const catColors = {
        'Events': { border: 'rgba(99, 102, 241, 0.4)', bg: 'rgba(99, 102, 241, 0.05)', tagColor: '#6366f1', emoji: '🎉' },
        'Announcements': { border: 'rgba(168, 85, 247, 0.4)', bg: 'rgba(168, 85, 247, 0.05)', tagColor: '#a855f7', emoji: '📢' },
        'Reminders': { border: 'rgba(245, 158, 11, 0.4)', bg: 'rgba(245, 158, 11, 0.05)', tagColor: '#f59e0b', emoji: '⏰' },
        'LostAndFound': { border: 'rgba(239, 68, 68, 0.4)', bg: 'rgba(239, 68, 68, 0.05)', tagColor: '#ef4444', emoji: '🔍' }
    };
    
    const config = catColors[u.cat] || { border: 'var(--card-border)', bg: 'rgba(255,255,255,0.01)', tagColor: 'var(--text-muted)', emoji: '📌' };
    
    card.style.borderLeft = `4px solid ${config.tagColor}`;
    card.style.background = config.bg;
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '10px';
    
    const timeAgo = formatTimeAgo(u.timestamp);
    
    card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <span class="whisper-tag" style="background: rgba(255,255,255,0.05); color: ${config.tagColor}; font-size: 0.75rem; padding: 3px 8px; border-radius: 4px; font-weight: 600;">
                ${config.emoji} ${escapeHTML(u.cat)}
            </span>
            <span style="font-size: 0.75rem; color: var(--text-muted);">${timeAgo}</span>
        </div>
        <div>
            <h4 style="font-family: var(--font-headings); font-size: 1.15rem; font-weight: 700; margin-bottom: 6px; color: var(--text-primary);">${escapeHTML(u.title)}</h4>
            <p style="color: var(--text-secondary); font-size: 0.88rem; line-height: 1.4; margin-bottom: 8px;">${escapeHTML(u.desc)}</p>
        </div>
        <div style="border-top: 1px solid var(--card-border); padding-top: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem; color: var(--text-muted);">
            <span>📞 Contact: <strong style="color: var(--text-primary);">${escapeHTML(u.contact)}</strong></span>
        </div>
    `;
    return card;
}

// Resource Library file card renderer
function createResourceCardHTML(r) {
    const card = document.createElement('div');
    card.className = 'whisper-card';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.justifyContent = 'space-between';
    card.style.gap = '12px';
    
    const resourceIcons = {
        'Codes': { emoji: '💻', text: 'Code Template', color: '#10b981' },
        'Guides': { emoji: '🗺️', text: 'Campus Guide', color: '#3b82f6' },
        'Formulas': { emoji: '📐', text: 'Formula Sheet', color: '#fbbf24' },
        'ClubFiles': { emoji: '🎭', text: 'Club File', color: '#ec4899' },
        'Others': { emoji: '📦', text: 'General Resource', color: '#9ca3af' }
    };
    
    const config = resourceIcons[r.cat] || { emoji: '📁', text: r.cat, color: '#a855f7' };
    const timeAgo = formatTimeAgo(r.timestamp);
    
    card.innerHTML = `
        <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 0.75rem; color: ${config.color}; font-weight: 600; display: inline-flex; align-items: center; gap: 4px;">
                    <span>${config.emoji}</span>
                    <span>${escapeHTML(config.text)}</span>
                </span>
                <span style="font-size: 0.75rem; color: var(--text-muted);">${timeAgo}</span>
            </div>
            <h4 style="font-family: var(--font-headings); font-size: 1.05rem; font-weight: 700; margin-bottom: 6px; color: var(--text-primary);">${escapeHTML(r.name)}</h4>
            <p style="color: var(--text-muted); font-size: 0.82rem; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                ${escapeHTML(r.desc)}
            </p>
        </div>
        <div style="border-top: 1px solid var(--card-border); padding-top: 10px; display: flex; justify-content: flex-end;">
            <a href="${escapeHTML(r.link)}" target="_blank" class="btn btn-secondary btn-sm" style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; font-size: 0.75rem; color: var(--accent-color); border-color: rgba(99, 102, 241, 0.2); background: rgba(99, 102, 241, 0.05);">
                🔗 Open Resource
            </a>
        </div>
    `;
    return card;
}

// 1. Exam Hub setup and rendering
function setupExamHub() {
    const branchFilterContainer = document.getElementById('exam-branch-filter');
    if (branchFilterContainer) {
        branchFilterContainer.addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            branchFilterContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentExamBranch = pill.getAttribute('data-filter');
            renderExamHub();
        });
    }

    const semFilterContainer = document.getElementById('exam-sem-filter');
    if (semFilterContainer) {
        semFilterContainer.addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            semFilterContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentExamSem = pill.getAttribute('data-filter');
            renderExamHub();
        });
    }

    const catFilterContainer = document.getElementById('exam-cat-filter');
    if (catFilterContainer) {
        catFilterContainer.addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            catFilterContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentExamCat = pill.getAttribute('data-filter');
            renderExamHub();
        });
    }

    const searchInput = document.getElementById('exam-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentExamSearch = e.target.value;
            renderExamHub();
        });
    }

    const form = document.getElementById('upload-exam-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const title = document.getElementById('exam-form-title').value.trim();
            const subject = document.getElementById('exam-form-subject').value.trim();
            const code = document.getElementById('exam-form-code').value.trim();
            const branch = document.getElementById('exam-form-branch').value;
            const sem = document.getElementById('exam-form-sem').value;
            const cat = document.getElementById('exam-form-cat').value;
            const desc = document.getElementById('exam-form-desc').value.trim();
            const file = document.getElementById('exam-form-file').value.trim();
            const size = document.getElementById('exam-form-size').value.trim();

            const textToTest = `${title} ${subject} ${code} ${desc}`;
            const evalResult = evaluateToxicity(textToTest);

            const newResource = {
                id: 'er-' + Date.now(),
                title: title,
                subject: subject,
                code: code,
                branch: branch,
                sem: sem,
                cat: cat,
                desc: desc,
                file: file,
                size: size,
                timestamp: Date.now(),
                flagged: false
            };

            if (evalResult.score >= 70) {
                newResource.flagged = true;
                newResource.reportReason = 'Auto-mod: ' + evalResult.category;
                newResource.toxicityScore = evalResult.score;
                
                examResources.push(newResource);
                localStorage.setItem('cw_exam_resources', JSON.stringify(examResources));
                
                showToast("Feedback submitted. Held in queue for moderator safety review. ⚠️", "warning");
            } else {
                examResources.push(newResource);
                localStorage.setItem('cw_exam_resources', JSON.stringify(examResources));
                
                showToast("Resource uploaded successfully! 🎉", "success");
                renderExamHub();
            }

            closeModal('upload-exam-modal');
            form.reset();
        });
    }
}

function renderExamHub(immediate = false) {
    if (examTimeout) clearTimeout(examTimeout);

    const gridContainer = document.getElementById('exam-resources-grid');
    const emptyState = document.getElementById('exam-empty-state');
    if (!gridContainer) return;

    if (!immediate) {
        renderSkeletons(gridContainer, 3);
        if (emptyState) emptyState.classList.add('hidden');
        gridContainer.classList.remove('hidden');

        examTimeout = setTimeout(() => {
            renderExamHub(true);
        }, 500);
        return;
    }

    gridContainer.innerHTML = '';
    
    let list = examResources.filter(r => !r.flagged);

    if (currentExamBranch !== 'all') {
        list = list.filter(r => r.branch === currentExamBranch);
    }

    if (currentExamSem !== 'all') {
        const semGroup = {
            '1': ['1', '2'],
            '3': ['3', '4'],
            '5': ['5', '6'],
            '7': ['7', '8']
        };
        const targetSems = semGroup[currentExamSem] || [];
        list = list.filter(r => targetSems.includes(r.sem));
    }

    if (currentExamCat !== 'all') {
        list = list.filter(r => r.cat === currentExamCat);
    }

    if (currentExamSearch) {
        const query = currentExamSearch.toLowerCase();
        list = list.filter(r => 
            r.title.toLowerCase().includes(query) ||
            r.subject.toLowerCase().includes(query) ||
            (r.code && r.code.toLowerCase().includes(query)) ||
            r.desc.toLowerCase().includes(query)
        );
    }

    if (list.length === 0) {
        gridContainer.classList.add('hidden');
        if (emptyState) emptyState.classList.remove('hidden');
    } else {
        if (emptyState) emptyState.classList.add('hidden');
        gridContainer.classList.remove('hidden');
        
        list.forEach(r => {
            const card = createExamCardHTML(r);
            gridContainer.appendChild(card);
        });
    }
}

// 2. Professor Directory setup and rendering
function setupProfInfo() {
    const deptFilterContainer = document.getElementById('prof-dept-filter');
    if (deptFilterContainer) {
        deptFilterContainer.addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            deptFilterContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentProfDept = pill.getAttribute('data-filter');
            renderProfInfo();
        });
    }

    const searchInput = document.getElementById('prof-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentProfSearch = e.target.value;
            renderProfInfo();
        });
    }

    bindStarRatingInput('prof-helpful-stars', 'prof-form-rating-helpful');
    bindStarRatingInput('prof-doubt-stars', 'prof-form-rating-doubt');

    const form = document.getElementById('add-prof-review-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const profId = document.getElementById('prof-form-id').value;
            const helpfulVal = parseInt(document.getElementById('prof-form-rating-helpful').value, 10);
            const doubtVal = parseInt(document.getElementById('prof-form-rating-doubt').value, 10);
            const tags = document.getElementById('prof-form-tags').value.trim();
            const comment = document.getElementById('prof-form-comment').value.trim();

            if (helpfulVal === 0 || doubtVal === 0) {
                showToast("Please provide both ratings! ⭐", "error");
                return;
            }

            const textToTest = `${tags} ${comment}`;
            const evalResult = evaluateToxicity(textToTest);

            const tagsArr = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];

            const newReview = {
                id: 'pr-' + Date.now(),
                helpfulRating: helpfulVal,
                doubtRating: doubtVal,
                tags: tagsArr,
                comment: comment,
                timestamp: Date.now(),
                flagged: false
            };

            const prof = professors.find(p => p.id === profId);
            if (!prof) return;

            if (!prof.reviews) prof.reviews = [];

            if (evalResult.score >= 70) {
                newReview.flagged = true;
                newReview.reportReason = 'Auto-mod: ' + evalResult.category;
                newReview.toxicityScore = evalResult.score;
                
                prof.reviews.push(newReview);
                localStorage.setItem('cw_professors', JSON.stringify(professors));
                
                showToast("Feedback submitted. Held in queue for moderator safety review. ⚠️", "warning");
            } else {
                prof.reviews.push(newReview);
                recalculateProfRatings(prof);
                localStorage.setItem('cw_professors', JSON.stringify(professors));
                
                showToast("Feedback submitted successfully! 🌟", "success");
                renderProfInfo();
            }

            closeModal('add-prof-review-modal');
            form.reset();
            resetStarsInput('prof-helpful-stars', 'prof-form-rating-helpful');
            resetStarsInput('prof-doubt-stars', 'prof-form-rating-doubt');
        });
    }
}

function renderProfInfo(immediate = false) {
    if (profTimeout) clearTimeout(profTimeout);

    const gridContainer = document.getElementById('prof-cards-grid');
    const emptyState = document.getElementById('prof-empty-state');
    if (!gridContainer) return;

    if (!immediate) {
        renderSkeletons(gridContainer, 2);
        if (emptyState) emptyState.classList.add('hidden');
        gridContainer.classList.remove('hidden');

        profTimeout = setTimeout(() => {
            renderProfInfo(true);
        }, 500);
        return;
    }

    gridContainer.innerHTML = '';
    let list = professors;

    if (currentProfDept !== 'all') {
        list = list.filter(p => p.dept === currentProfDept);
    }

    if (currentProfSearch) {
        const query = currentProfSearch.toLowerCase();
        list = list.filter(p => 
            p.name.toLowerCase().includes(query) ||
            p.dept.toLowerCase().includes(query) ||
            p.subject.toLowerCase().includes(query)
        );
    }

    if (list.length === 0) {
        gridContainer.classList.add('hidden');
        if (emptyState) emptyState.classList.remove('hidden');
    } else {
        if (emptyState) emptyState.classList.add('hidden');
        gridContainer.classList.remove('hidden');
        
        list.forEach(p => {
            const card = createProfCardHTML(p);
            gridContainer.appendChild(card);
        });
    }
}

// 3. Canteen Corner setup and rendering
function setupCanteen() {
    const canteenFilterContainer = document.getElementById('canteen-menu-filter');
    if (canteenFilterContainer) {
        canteenFilterContainer.addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            canteenFilterContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentCanteenFilter = pill.getAttribute('data-filter');
            renderCanteen();
        });
    }

    bindStarRatingInput('food-rating-stars', 'food-form-rating');
    populateCanteenSelect();

    const form = document.getElementById('add-food-review-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const foodId = document.getElementById('food-form-select').value;
            const ratingVal = parseInt(document.getElementById('food-form-rating').value, 10);
            const comment = document.getElementById('food-form-comment').value.trim();

            if (ratingVal === 0) {
                showToast("Please select a star rating! ⭐", "error");
                return;
            }

            const foodItem = canteenItems.find(f => f.id === foodId);
            const foodName = foodItem ? foodItem.name : 'Unknown Food';

            const evalResult = evaluateToxicity(comment);

            const newReview = {
                id: 'cr-' + Date.now(),
                foodId: foodId,
                foodName: foodName,
                rating: ratingVal,
                comment: comment,
                timestamp: Date.now(),
                flagged: false
            };

            if (evalResult.score >= 70) {
                newReview.flagged = true;
                newReview.reportReason = 'Auto-mod: ' + evalResult.category;
                newReview.toxicityScore = evalResult.score;
                
                canteenReviews.push(newReview);
                localStorage.setItem('cw_canteen_reviews', JSON.stringify(canteenReviews));
                
                showToast("Feedback submitted. Held in queue for moderator safety review. ⚠️", "warning");
            } else {
                canteenReviews.push(newReview);
                localStorage.setItem('cw_canteen_reviews', JSON.stringify(canteenReviews));
                updateFoodItemRating(foodId);
                
                showToast("Food review shared! 🍕", "success");
                renderCanteen();
            }

            closeModal('add-food-review-modal');
            form.reset();
            resetStarsInput('food-rating-stars', 'food-form-rating');
        });
    }
}

function renderCanteen(immediate = false) {
    if (canteenTimeout) clearTimeout(canteenTimeout);

    const menuGrid = document.getElementById('canteen-menu-grid');
    const reviewsFeed = document.getElementById('canteen-reviews-feed');
    const rankingsList = document.getElementById('canteen-rankings-list');
    
    if (!menuGrid) return;

    if (!immediate) {
        renderSkeletons(menuGrid, 3);
        if (reviewsFeed) reviewsFeed.innerHTML = '<p class="text-muted">Loading reviews...</p>';
        if (rankingsList) rankingsList.innerHTML = '<p class="text-muted">Loading...</p>';

        canteenTimeout = setTimeout(() => {
            renderCanteen(true);
        }, 500);
        return;
    }

    menuGrid.innerHTML = '';
    let menuList = canteenItems;
    if (currentCanteenFilter !== 'all') {
        menuList = menuList.filter(i => i.category === currentCanteenFilter);
    }
    menuList.forEach(item => {
        const card = createFoodCardHTML(item);
        menuGrid.appendChild(card);
    });

    const itemsCountEl = document.getElementById('canteen-items-count');
    if (itemsCountEl) {
        itemsCountEl.textContent = canteenItems.length;
    }

    const savedCrowd = localStorage.getItem('cw_canteen_crowd_status') || 'Low';
    const crowdStatusEl = document.getElementById('canteen-crowd-status');
    if (crowdStatusEl) {
        crowdStatusEl.textContent = savedCrowd;
        crowdStatusEl.className = '';
        if (savedCrowd === 'Low') {
            crowdStatusEl.className = 'status-low';
        } else if (savedCrowd === 'Medium') {
            crowdStatusEl.className = 'status-medium';
        } else if (savedCrowd === 'High') {
            crowdStatusEl.className = 'status-high';
        }
    }

    if (reviewsFeed) {
        reviewsFeed.innerHTML = '';
        const visibleReviews = canteenReviews.filter(r => !r.flagged)
            .sort((a, b) => b.timestamp - a.timestamp);
        
        if (visibleReviews.length === 0) {
            reviewsFeed.innerHTML = '<p class="text-muted" style="font-size: 0.8rem; font-style: italic;">No reviews posted yet.</p>';
        } else {
            visibleReviews.forEach(r => {
                const row = createCanteenReviewRowHTML(r);
                reviewsFeed.appendChild(row);
            });
        }
    }

    if (rankingsList) {
        rankingsList.innerHTML = '';
        const sortedItems = [...canteenItems]
            .sort((a, b) => b.rating - a.rating || b.votes - a.votes)
            .slice(0, 3);
        
        sortedItems.forEach((item, index) => {
            const row = createFoodRankingRowHTML(item, index);
            rankingsList.appendChild(row);
        });
        
        const bestItemEl = document.getElementById('canteen-best-item');
        if (bestItemEl && sortedItems.length > 0) {
            bestItemEl.textContent = sortedItems[0].name;
        }
    }
}

// 4. Campus Updates setup and rendering
function setupUpdates() {
    const updatesFilterContainer = document.getElementById('updates-cat-filter');
    if (updatesFilterContainer) {
        updatesFilterContainer.addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            updatesFilterContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentUpdatesFilter = pill.getAttribute('data-filter');
            renderUpdates();
        });
    }

    const form = document.getElementById('add-update-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const title = document.getElementById('update-form-title').value.trim();
            const cat = document.getElementById('update-form-cat').value;
            const contact = document.getElementById('update-form-contact').value.trim();
            const desc = document.getElementById('update-form-desc').value.trim();

            const textToTest = `${title} ${desc}`;
            const evalResult = evaluateToxicity(textToTest);

            const newUpdate = {
                id: 'cu-' + Date.now(),
                title: title,
                cat: cat,
                contact: contact || 'Anonymous',
                desc: desc,
                timestamp: Date.now(),
                flagged: false
            };

            if (evalResult.score >= 70) {
                newUpdate.flagged = true;
                newUpdate.reportReason = 'Auto-mod: ' + evalResult.category;
                newUpdate.toxicityScore = evalResult.score;
                
                campusUpdates.push(newUpdate);
                localStorage.setItem('cw_campus_updates', JSON.stringify(campusUpdates));
                
                showToast("Feedback submitted. Held in queue for moderator safety review. ⚠️", "warning");
            } else {
                campusUpdates.push(newUpdate);
                localStorage.setItem('cw_campus_updates', JSON.stringify(campusUpdates));
                
                showToast("Notice posted successfully! 📢", "success");
                renderUpdates();
            }

            closeModal('add-update-modal');
            form.reset();
        });
    }
}

function renderUpdates(immediate = false) {
    if (updatesTimeout) clearTimeout(updatesTimeout);

    const listContainer = document.getElementById('updates-notices-list');
    const emptyState = document.getElementById('updates-empty-state');
    if (!listContainer) return;

    if (!immediate) {
        renderSkeletons(listContainer, 3);
        if (emptyState) emptyState.classList.add('hidden');
        listContainer.classList.remove('hidden');

        updatesTimeout = setTimeout(() => {
            renderUpdates(true);
        }, 500);
        return;
    }

    listContainer.innerHTML = '';
    let list = campusUpdates.filter(u => !u.flagged);

    if (currentUpdatesFilter !== 'all') {
        list = list.filter(u => u.cat === currentUpdatesFilter);
    }

    list.sort((a, b) => b.timestamp - a.timestamp);

    if (list.length === 0) {
        listContainer.classList.add('hidden');
        if (emptyState) emptyState.classList.remove('hidden');
    } else {
        if (emptyState) emptyState.classList.add('hidden');
        listContainer.classList.remove('hidden');
        
        list.forEach(u => {
            const card = createNoticeCardHTML(u);
            listContainer.appendChild(card);
        });
    }
}

// 5. Resource Library setup and rendering
function setupResourcesLibrary() {
    const foldersContainer = document.getElementById('resources-folders-list');
    if (foldersContainer) {
        foldersContainer.addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            foldersContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentResourcesFolder = pill.getAttribute('data-folder');
            renderResourcesLibrary();
        });
    }

    const searchInput = document.getElementById('resources-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentResourcesSearch = e.target.value;
            renderResourcesLibrary();
        });
    }

    const form = document.getElementById('add-resource-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('resource-form-name').value.trim();
            const cat = document.getElementById('resource-form-cat').value;
            const link = document.getElementById('resource-form-link').value.trim();
            const desc = document.getElementById('resource-form-desc').value.trim();

            const textToTest = `${name} ${desc} ${link}`;
            const evalResult = evaluateToxicity(textToTest);

            const newResource = {
                id: 'rl-' + Date.now(),
                name: name,
                cat: cat,
                link: link,
                desc: desc,
                timestamp: Date.now(),
                flagged: false
            };

            if (evalResult.score >= 70) {
                newResource.flagged = true;
                newResource.reportReason = 'Auto-mod: ' + evalResult.category;
                newResource.toxicityScore = evalResult.score;
                
                resourcesLibrary.push(newResource);
                localStorage.setItem('cw_resources_library', JSON.stringify(resourcesLibrary));
                
                showToast("Feedback submitted. Held in queue for moderator safety review. ⚠️", "warning");
            } else {
                resourcesLibrary.push(newResource);
                localStorage.setItem('cw_resources_library', JSON.stringify(resourcesLibrary));
                
                showToast("Resource shared successfully! 📁", "success");
                renderResourcesLibrary();
            }

            closeModal('add-resource-modal');
            form.reset();
        });
    }
}

function renderResourcesLibrary(immediate = false) {
    if (resourcesTimeout) clearTimeout(resourcesTimeout);

    const gridContainer = document.getElementById('resources-files-grid');
    const emptyState = document.getElementById('resources-empty-state');
    if (!gridContainer) return;

    if (!immediate) {
        renderSkeletons(gridContainer, 3);
        if (emptyState) emptyState.classList.add('hidden');
        gridContainer.classList.remove('hidden');

        resourcesTimeout = setTimeout(() => {
            renderResourcesLibrary(true);
        }, 500);
        return;
    }

    gridContainer.innerHTML = '';
    let list = resourcesLibrary.filter(r => !r.flagged);

    if (currentResourcesFolder !== 'all') {
        list = list.filter(r => r.cat === currentResourcesFolder);
    }

    if (currentResourcesSearch) {
        const query = currentResourcesSearch.toLowerCase();
        list = list.filter(r => 
            r.name.toLowerCase().includes(query) ||
            r.desc.toLowerCase().includes(query)
        );
    }

    list.sort((a, b) => b.timestamp - a.timestamp);

    if (list.length === 0) {
        gridContainer.classList.add('hidden');
        if (emptyState) emptyState.classList.remove('hidden');
    } else {
        if (emptyState) emptyState.classList.add('hidden');
        gridContainer.classList.remove('hidden');
        
        list.forEach(r => {
            const card = createResourceCardHTML(r);
            gridContainer.appendChild(card);
        });
    }
}


