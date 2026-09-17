export type CareerTrack = "software-engineering" | "ui-ux-design" | "data-analysis";

export type PlannedTask = {
  key: string;
  title: string;
  description: string;
  skill: string;
  minutes: number;
  dueDate: string;
};

type Template = Omit<PlannedTask, "dueDate">;

const templates: Record<CareerTrack, Template[]> = {
  "software-engineering": [
    { key: "se-git", title: "Put a project on GitHub", description: "Create a repository, write a clear README, and push your latest work.", skill: "Git", minutes: 30 },
    { key: "se-js", title: "Practice JavaScript fundamentals", description: "Solve three problems using arrays, objects, and functions. Note what you learned.", skill: "JavaScript", minutes: 30 },
    { key: "se-html", title: "Build a responsive page", description: "Make one small page work at phone and desktop widths.", skill: "HTML/CSS", minutes: 45 },
    { key: "se-api", title: "Connect to an API", description: "Fetch data, handle loading and error states, and explain your choices.", skill: "APIs", minutes: 45 },
    { key: "se-sql", title: "Write practical SQL queries", description: "Practice filtering, joins, and grouping on a small dataset.", skill: "SQL", minutes: 40 },
    { key: "se-testing", title: "Test an important flow", description: "Add a test for one failure case and one successful case in your project.", skill: "Testing", minutes: 35 },
    { key: "se-story", title: "Prepare a project story", description: "Write a short explanation of the problem, your approach, and the result.", skill: "Communication", minutes: 30 },
  ],
  "ui-ux-design": [
    { key: "ux-audit", title: "Audit a product flow", description: "Choose an app you use and list three friction points with screenshots or notes.", skill: "UX research", minutes: 30 },
    { key: "ux-persona", title: "Define one user need", description: "Turn your observations into a concrete user goal and success measure.", skill: "User research", minutes: 30 },
    { key: "ux-wireframe", title: "Sketch a better flow", description: "Create low-fidelity screens for one task and label each decision.", skill: "Wireframing", minutes: 45 },
    { key: "ux-figma", title: "Build a polished screen", description: "Translate one wireframe into a clear, reusable Figma layout.", skill: "Figma", minutes: 45 },
    { key: "ux-accessibility", title: "Check accessibility", description: "Review contrast, labels, keyboard focus, and text size on your screen.", skill: "Accessibility", minutes: 35 },
    { key: "ux-prototype", title: "Prototype the main path", description: "Connect your screens and test whether someone can finish the task.", skill: "Prototyping", minutes: 45 },
    { key: "ux-case-study", title: "Outline a case study", description: "Write the problem, process, decisions, and outcome for one portfolio project.", skill: "Portfolio", minutes: 30 },
  ],
  "data-analysis": [
    { key: "da-question", title: "Choose an analysis question", description: "Find a public dataset and write one decision it could help someone make.", skill: "Problem framing", minutes: 30 },
    { key: "da-clean", title: "Clean a small dataset", description: "Find missing values and duplicates; record each cleaning decision.", skill: "Data cleaning", minutes: 30 },
    { key: "da-sql", title: "Explore with SQL", description: "Use filters and groupings to answer two business questions.", skill: "SQL", minutes: 40 },
    { key: "da-sheet", title: "Summarize the data", description: "Create a pivot table or grouped summary with a clear takeaway.", skill: "Spreadsheets", minutes: 35 },
    { key: "da-chart", title: "Make one useful chart", description: "Choose a chart that answers your question and label it clearly.", skill: "Data visualization", minutes: 40 },
    { key: "da-stat", title: "Check your interpretation", description: "Identify a possible bias or confounder in your conclusion.", skill: "Statistics", minutes: 30 },
    { key: "da-story", title: "Present three insights", description: "Write a short summary of the findings and recommended next step.", skill: "Communication", minutes: 30 },
  ],
};

function dateAfter(startDate: string, days: number): string {
  const date = new Date(`${startDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function buildWeekPlan(track: CareerTrack, existingSkills: string[], weeklyMinutes: number, startDate: string): PlannedTask[] {
  const known = new Set(existingSkills.map((skill) => skill.trim().toLocaleLowerCase()));
  const candidates = templates[track].filter((task) => !known.has(task.skill.toLocaleLowerCase()));
  const available = candidates.length ? candidates : templates[track];
  const selected: Template[] = [];
  let usedMinutes = 0;
  for (const task of available) {
    if (selected.length === 7) break;
    if (usedMinutes + task.minutes <= weeklyMinutes) {
      selected.push(task);
      usedMinutes += task.minutes;
    }
  }
  return selected.map((task, index) => ({ ...task, dueDate: dateAfter(startDate, index) }));
}
