"use client"

import { useState } from "react"
import Image from "next/image"
import { ArrowUpRight, CalendarDays, Check, CheckCircle2, Sparkles } from "lucide-react"

const initialTasks = [
  { id: "venue", label: "Confirm venue", date: "Today", complete: true },
  { id: "menu", label: "Menu tasting", date: "Today", complete: true },
  { id: "photographer", label: "Review photographer shortlist", date: "Aug 12", complete: false },
  { id: "Attire", label: "Confirm outfits", date: "Aug 18", complete: false },
]

export default function ChecklistShowcase() {
  const [tasks, setTasks] = useState(initialTasks)
  const completedTasks = tasks.filter((task) => task.complete).length
  const progress = Math.round((completedTasks / tasks.length) * 100)

  function toggleTask(id: string) {
    setTasks((currentTasks) => currentTasks.map((task) => task.id === id ? { ...task, complete: !task.complete } : task))
  }

  return (
    <section className="checklist-showcase section-wrap" aria-labelledby="checklist-title">
      <div className="checklist-intro">
        <span className="checklist-kicker"><Sparkles size={14} /> COMBINED OVERVIEW &amp; TASKS</span>
        <h2 id="checklist-title">The right next step,<br />{" "}<em>always in view.</em></h2>
        <p>Keep the big plans and little details moving.</p>
      </div>
      <div className="checklist-board">
        <div className="checklist-main-card">
          <div className="checklist-card-top">
            <span className="checklist-card-label"><CalendarDays size={15} /> AMARA &amp; TUNDE’S WEDDING</span>
            <span className="checklist-date">THIS WEEK</span>
          </div>
          <div className="checklist-progress-heading">
            <div><h3>Your planning checklist</h3><p>{completedTasks} of {tasks.length} details taken care of</p></div>
            <strong>{progress}%</strong>
          </div>
          <div className="checklist-progress-track" role="progressbar" aria-label="Checklist completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
            <span style={{ width: `${progress}%` }} />
          </div>
          <ul className="checklist-task-list">
            {tasks.map((task) => (
              <li key={task.id} className={task.complete ? "checklist-task is-complete" : "checklist-task"}>
                <label>
                  <input type="checkbox" checked={task.complete} onChange={() => toggleTask(task.id)} />
                  <span className="checklist-task-check" aria-hidden="true">{task.complete && <Check size={14} />}</span>
                  <span className="checklist-task-label">{task.label}</span>
                </label>
                <time>{task.date}</time>
              </li>
            ))}
          </ul>

        </div>
        <aside className="checklist-side-cards" aria-label="Checklist highlights">
          <div className="checklist-completion-card">
            <span className="completion-spark" aria-hidden="true">✳</span>
            <span className="completion-eyebrow">A GOOD RHYTHM</span>
            <strong>{completedTasks}<span>/{tasks.length}</span></strong>
            <p>little wins already checked off.</p>
            <div className="completion-dots" aria-hidden="true"><i /><i /><i /><i /></div>
          </div>
          <div className="checklist-reminder-card">
            <span className="reminder-icon"><CalendarDays size={16} /></span>
            <div><span>NEXT UP</span><strong>Photographer shortlist</strong><small>Keep the moments in focus.</small></div>
            <ArrowUpRight size={17} aria-hidden="true" />
          </div>
        </aside>
      </div>
      <div className="checklist-reference-gallery" role="group" aria-label="Colorful visual concepts for event planning features">
        <Image className="reference-card" src="/partyhub-profile.png" alt="A completed vendor profile card framed by green confetti" width={482} height={380} sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 20vw" />
        <Image className="reference-card" src="/partyhub-matching.png" alt="Two event professionals connected by an orange puzzle-piece illustration" width={482} height={380} sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 20vw" />
        <Image className="reference-card" src="/partyhub-checklist.png" alt="A handwritten event checklist with bright yellow checkboxes" width={314} height={288} sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 20vw" />
        <Image className="reference-card" src="/partyhub-discovery.png" alt="A blue vendor discovery card with an entertainer profile" width={314} height={288} sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 20vw" />
        <Image className="reference-card" src="/partyhub-analytics.png" alt="A coral booking analytics card with a calendar and trend chart" width={314} height={288} sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 20vw" />
      </div>
    </section>
  )
}
