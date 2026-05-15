import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { JobCard } from "@/components/JobCard";
import { auth, jobsStore, applicationsStore } from "@/lib/jobs-store";
import { Briefcase, TrendingUp, Users, Plus, FileText } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
    head: () => ({ meta: [{ title: "Dashboard — Hireloop" }, { name: "description", content: "Manage your job listings and track activity." }] }),
    component: Dashboard,
});

function Dashboard() {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [user, setUser] = useState(null);

    useEffect(() => {
        if (!auth.isLoggedIn()) {
            navigate({ to: "/login" });
            return;
        }
        setUser(auth.user());
        
        const syncJobs = () => setJobs(jobsStore.list());
        const syncApps = () => setApplications(applicationsStore.list());
        
        syncJobs();
        syncApps();
        
        window.addEventListener("jobs:updated", syncJobs);
        window.addEventListener("applications:updated", syncApps);
        
        return () => {
            window.removeEventListener("jobs:updated", syncJobs);
            window.removeEventListener("applications:updated", syncApps);
        };
    }, [navigate]);

    const stats = [
        { label: "Active jobs", value: jobs.length, icon: Briefcase },
        { label: "Total views", value: jobs.length * 124, icon: TrendingUp },
        { label: "Total applicants", value: applications.length, icon: Users },
    ];

    return (<div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm text-muted-foreground">Signed in as {user}</p>
            <h1 className="text-4xl font-bold mt-1">Dashboard</h1>
          </div>
          <Link to="/post" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-primary-foreground font-semibold hover:opacity-90 transition" style={{ background: "var(--gradient-hero)", boxShadow: "var(--shadow-elegant)" }}>
            <Plus className="w-4 h-4"/> New job
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3 mb-12">
          {stats.map((s) => (<div key={s.label} className="p-6 rounded-2xl border border-border" style={{ background: "var(--gradient-card)", boxShadow: "var(--shadow-card)" }}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{s.label}</span>
                <span className="w-10 h-10 rounded-xl flex items-center justify-center text-primary-foreground" style={{ background: "var(--gradient-hero)" }}>
                  <s.icon className="w-5 h-5"/>
                </span>
              </div>
              <div className="text-4xl font-bold mt-4 font-display">{s.value.toLocaleString()}</div>
            </div>))}
        </div>

        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-5">Your listings</h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((j) => (<JobCard key={j.id} job={j} onDelete={() => jobsStore.remove(j.id)}/>))}
          </div>
          {jobs.length === 0 && (<div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-2xl bg-card/20">No jobs yet. Post your first one!</div>)}
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-5">Applications received</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {applications.map((app) => (
              <article key={app.id} className="p-6 rounded-2xl border border-border flex flex-col justify-between" style={{ background: "var(--gradient-card)", boxShadow: "var(--shadow-card)" }}>
                <div>
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                    <div>
                      <h3 className="text-lg font-bold">{app.applicantName}</h3>
                      <p className="text-sm text-muted-foreground">{app.applicantEmail}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                        {app.jobTitle}
                      </span>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        {app.company}
                      </p>
                    </div>
                  </div>

                  {app.coverLetter && (
                    <div className="mb-4 p-4 bg-background/50 border border-border/50 rounded-xl text-sm italic text-muted-foreground whitespace-pre-line">
                      "{app.coverLetter}"
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Applied on {new Date(app.appliedAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-4">
                    <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                      <FileText className="w-3.5 h-3.5" />
                      View Resume
                    </a>
                    <button onClick={() => applicationsStore.remove(app.id)} className="text-destructive hover:underline font-medium">
                      Dismiss
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {applications.length === 0 && (<div className="text-center py-16 text-muted-foreground border border-dashed border-border rounded-2xl bg-card/20 flex flex-col items-center gap-2">
            <Users className="w-8 h-8 opacity-40" />
            <span>No applications received yet.</span>
          </div>)}
        </section>
      </div>
    </div>);
}
