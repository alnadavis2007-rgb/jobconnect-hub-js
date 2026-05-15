const KEY = "portal_jobs_v1";
const AUTH_KEY = "portal_auth_v1";
const seed = [
    {
        id: "1",
        title: "Senior Frontend Engineer",
        company: "Nebula Labs",
        location: "Remote · Worldwide",
        type: "Full-time",
        salary: "$120k – $160k",
        description: "Build delightful interfaces with React, TypeScript and modern tooling. Work with a distributed team shipping weekly.",
        tags: ["React", "TypeScript", "Tailwind"],
        postedAt: Date.now() - 1000 * 60 * 60 * 6,
    },
    {
        id: "2",
        title: "Product Designer",
        company: "Aurora Studio",
        location: "Berlin, DE · Hybrid",
        type: "Full-time",
        salary: "€70k – €95k",
        description: "Shape end-to-end product experiences from research through pixel-perfect handoff. Design systems mindset required.",
        tags: ["Figma", "Design Systems", "UX"],
        postedAt: Date.now() - 1000 * 60 * 60 * 26,
    },
    {
        id: "3",
        title: "Backend Engineer (Go)",
        company: "Cobalt",
        location: "San Francisco, CA",
        type: "Full-time",
        salary: "$140k – $180k",
        description: "Design highly scalable services powering millions of requests per minute. Strong distributed systems background.",
        tags: ["Go", "Postgres", "Kubernetes"],
        postedAt: Date.now() - 1000 * 60 * 60 * 50,
    },
];
function read() {
    if (typeof window === "undefined")
        return seed;
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) {
            localStorage.setItem(KEY, JSON.stringify(seed));
            return seed;
        }
        return JSON.parse(raw);
    }
    catch {
        return seed;
    }
}
function write(jobs) {
    if (typeof window === "undefined")
        return;
    localStorage.setItem(KEY, JSON.stringify(jobs));
    window.dispatchEvent(new Event("jobs:updated"));
}
export const jobsStore = {
    list: () => read().sort((a, b) => b.postedAt - a.postedAt),
    add: (job) => {
        const jobs = read();
        const newJob = { ...job, id: crypto.randomUUID(), postedAt: Date.now() };
        write([newJob, ...jobs]);
        return newJob;
    },
    remove: (id) => {
        write(read().filter((j) => j.id !== id));
    },
};
export const auth = {
    isLoggedIn: () => typeof window !== "undefined" && !!localStorage.getItem(AUTH_KEY),
    login: (email) => {
        if (typeof window !== "undefined") {
            localStorage.setItem(AUTH_KEY, email);
            window.dispatchEvent(new Event("auth:changed"));
        }
    },
    logout: () => {
        if (typeof window !== "undefined") {
            localStorage.removeItem(AUTH_KEY);
            window.dispatchEvent(new Event("auth:changed"));
        }
    },
    user: () => (typeof window !== "undefined" ? localStorage.getItem(AUTH_KEY) : null),
};

const APPS_KEY = "portal_applications_v2";
function readApps() {
    if (typeof window === "undefined")
        return [];
    try {
        const raw = localStorage.getItem(APPS_KEY);
        if (!raw) {
            return [];
        }
        return JSON.parse(raw);
    }
    catch {
        return [];
    }
}
function writeApps(apps) {
    if (typeof window === "undefined")
        return;
    localStorage.setItem(APPS_KEY, JSON.stringify(apps));
    window.dispatchEvent(new Event("applications:updated"));
}
export const applicationsStore = {
    list: () => readApps().sort((a, b) => b.appliedAt - a.appliedAt),
    add: (app) => {
        const apps = readApps();
        const newApp = { ...app, id: crypto.randomUUID(), appliedAt: Date.now() };
        writeApps([newApp, ...apps]);
        return newApp;
    },
    remove: (id) => {
        writeApps(readApps().filter((a) => a.id !== id));
    }
};
