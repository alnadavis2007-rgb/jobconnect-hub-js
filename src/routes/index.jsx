import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { JobCard } from "@/components/JobCard";
import { jobsStore, applicationsStore } from "@/lib/jobs-store";
import { Search, Sparkles, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/")({
    head: () => ({
        meta: [
            { title: "Hireloop — Find your next role" },
            { name: "description", content: "Browse curated tech, design and product jobs from companies hiring now." },
        ],
    }),
    component: Index,
});

function Index() {
    const [jobs, setJobs] = useState([]);
    const [q, setQ] = useState("");
    
    // State for job application
    const [selectedJob, setSelectedJob] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        resumeUrl: "",
        coverLetter: ""
    });

    useEffect(() => {
        const sync = () => setJobs(jobsStore.list());
        sync();
        window.addEventListener("jobs:updated", sync);
        return () => window.removeEventListener("jobs:updated", sync);
    }, []);

    const filtered = jobs.filter((j) => [j.title, j.company, j.location, ...j.tags].join(" ").toLowerCase().includes(q.toLowerCase()));

    const handleApplyClick = (job) => {
        setSelectedJob(job);
        setIsSubmitted(false);
        setFormData({ name: "", email: "", resumeUrl: "", coverLetter: "" });
    };

    const handleSubmitApp = (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        // Simulate networks request delay
        setTimeout(() => {
            applicationsStore.add({
                jobId: selectedJob.id,
                jobTitle: selectedJob.title,
                company: selectedJob.company,
                applicantName: formData.name,
                applicantEmail: formData.email,
                resumeUrl: formData.resumeUrl,
                coverLetter: formData.coverLetter,
            });
            setIsSubmitting(false);
            setIsSubmitted(true);
        }, 800);
    };

    return (<div className="min-h-screen">
      <Navbar />

      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-mesh)" }}/>
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-28">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-card border border-border text-xs font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5 text-primary"/> 1,200+ open roles this week
          </div>
          <h1 className="text-5xl md:text-7xl font-bold leading-[1.05] max-w-3xl">
            Find a job you'll<br />
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-hero)" }}>
              actually love.
            </span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl">
            Hireloop connects ambitious people with forward-thinking teams. Search, apply, and track everything in one place.
          </p>

          <div className="mt-10 max-w-2xl flex items-center gap-2 p-2 rounded-2xl bg-card border border-border" style={{ boxShadow: "var(--shadow-elegant)" }}>
            <Search className="w-5 h-5 ml-3 text-muted-foreground"/>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jobs, companies, skills…" className="flex-1 bg-transparent outline-none px-2 py-3 text-sm"/>
            <Link to="/post" className="px-5 py-3 rounded-xl text-primary-foreground font-medium text-sm hover:opacity-90 transition" style={{ background: "var(--gradient-hero)" }}>
              Post a job
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold">Latest openings</h2>
            <p className="text-muted-foreground mt-1">{filtered.length} roles match your search</p>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((j) => (<JobCard key={j.id} job={j} onApply={() => handleApplyClick(j)}/>))}
        </div>
        {filtered.length === 0 && (<div className="text-center py-20 text-muted-foreground">No jobs match your search.</div>)}
      </section>

      <Dialog open={!!selectedJob} onOpenChange={(open) => !open && setSelectedJob(null)}>
        <DialogContent className="sm:max-w-[500px]">
          {isSubmitted ? (
            <div className="flex flex-col items-center justify-center text-center py-6 space-y-4">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center dark:bg-green-900/30">
                <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Application Sent!</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Successfully applied to <strong>{selectedJob?.company}</strong> for the <strong>{selectedJob?.title}</strong> position.
                </p>
              </div>
              <Button onClick={() => setSelectedJob(null)} className="w-full mt-4">Done</Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">Apply for Job</DialogTitle>
                <DialogDescription>
                  Applying to <strong>{selectedJob?.company}</strong> for <strong>{selectedJob?.title}</strong>
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmitApp} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="applicantName">Full Name</Label>
                  <Input 
                    id="applicantName" 
                    required 
                    placeholder="Jane Doe" 
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="applicantEmail">Email Address</Label>
                  <Input 
                    id="applicantEmail" 
                    type="email" 
                    required 
                    placeholder="jane@example.com" 
                    value={formData.email} 
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="resumeUrl">Resume Link / Portfolio</Label>
                  <Input 
                    id="resumeUrl" 
                    type="url" 
                    required 
                    placeholder="https://my-portfolio.com/resume.pdf" 
                    value={formData.resumeUrl} 
                    onChange={(e) => setFormData({...formData, resumeUrl: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="coverLetter">Brief Cover Letter</Label>
                  <Textarea 
                    id="coverLetter" 
                    required 
                    className="min-h-[100px]" 
                    placeholder="Tell the team why you are a great fit..." 
                    value={formData.coverLetter} 
                    onChange={(e) => setFormData({...formData, coverLetter: e.target.value})}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t mt-6">
                  <Button type="button" variant="outline" onClick={() => setSelectedJob(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting} style={{ background: "var(--gradient-hero)" }}>
                    {isSubmitting ? "Submitting..." : "Submit Application"}
                  </Button>
                </div>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>

      <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Hireloop. Crafted with care.
      </footer>
    </div>);
}
