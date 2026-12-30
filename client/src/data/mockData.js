export const skillCatalog = [
  { name: "Python", short: "Py", category: "Programming", duration: "75 min", sections: 3 },
  { name: "Java", short: "Ja", category: "Programming", duration: "75 min", sections: 3 },
  { name: "React.js", short: "Re", category: "Web", duration: "70 min", sections: 3 },
  { name: "Node.js", short: "No", category: "Web", duration: "70 min", sections: 3 },
  { name: "SQL", short: "SQ", category: "Data", duration: "60 min", sections: 3 },
  { name: "UI/UX Design", short: "UI", category: "Design", duration: "90 min", sections: 2 }
];

export const initialSkills = [
  { name: "Python", score: 91, level: "Expert", verified: true, date: "12 Dec 2026" },
  { name: "React.js", score: 82, level: "Advanced", verified: true, date: "03 Dec 2026" },
  { name: "SQL", score: 74, level: "Advanced", verified: true, date: "21 Nov 2026" },
  { name: "UI/UX Design", score: 63, level: "Intermediate", verified: false, date: "21 Dec 2026" }
];

export const initialProjects = [
  { id: 1, name: "Clinic booking app", description: "Appointments with role-based access", tags: ["React", "Django"], github: "https://github.com", demo: "https://example.com" },
  { id: 2, name: "Inventory dashboard", description: "Sales and stock reporting", tags: ["SQL", "Python"], github: "https://github.com", demo: "https://example.com" },
  { id: 3, name: "Food app redesign", description: "Mobile UI case study", tags: ["Figma", "UI/UX"], github: "https://github.com", demo: "https://example.com" }
];

export const initialHistory = [
  { date: "21 Dec 2026", skill: "UI/UX Design", attempt: 1, score: 63, level: "Intermediate", certificate: "Not issued", retake: "4 Jan 2027" },
  { date: "12 Dec 2026", skill: "Python", attempt: 2, score: 91, level: "Expert", certificate: "SV-2026-00481", retake: "Open" },
  { date: "03 Dec 2026", skill: "React.js", attempt: 1, score: 82, level: "Advanced", certificate: "SV-2026-00432", retake: "Open" },
  { date: "21 Nov 2026", skill: "SQL", attempt: 1, score: 74, level: "Advanced", certificate: "SV-2026-00377", retake: "Open" }
];

export const freelancers = [
  {
    id: 1, name: "Priya Sharma", initials: "PS", role: "Full-stack developer",
    education: "B.Tech CSE", experience: 5, averageScore: 82, certificates: 3,
    projects: 3, location: "Hyderabad, India", email: "priya@example.com",
    github: "https://github.com", portfolio: "https://example.com",
    skills: [{ name: "Python", score: 91, level: "Expert" }, { name: "React.js", score: 82, level: "Advanced" }, { name: "SQL", score: 74, level: "Advanced" }],
    samples: [{ name: "Clinic booking app", type: "React", description: "Appointments with role-based access" }, { name: "Inventory dashboard", type: "SQL", description: "Sales and stock reporting" }, { name: "Food app redesign", type: "UI/UX", description: "Mobile UI case study" }]
  },
  {
    id: 2, name: "Rahul Verma", initials: "RV", role: "Backend developer",
    education: "B.Tech IT", experience: 3, averageScore: 84, certificates: 3,
    projects: 5, location: "Bengaluru, India", email: "rahul@example.com",
    github: "https://github.com", portfolio: "https://example.com",
    skills: [{ name: "Python", score: 86, level: "Expert" }, { name: "React.js", score: 78, level: "Advanced" }, { name: "SQL", score: 88, level: "Expert" }],
    samples: [{ name: "API management", type: "Python", description: "REST API with authentication" }, { name: "Data pipeline", type: "SQL", description: "ETL and reporting workflow" }, { name: "Task manager", type: "Node.js", description: "Collaborative task application" }]
  },
  {
    id: 3, name: "Sneha Reddy", initials: "SR", role: "Front-end developer",
    education: "B.Tech CSE", experience: 2, averageScore: 76, certificates: 2,
    projects: 4, location: "Chennai, India", email: "sneha@example.com",
    github: "https://github.com", portfolio: "https://example.com",
    skills: [{ name: "Python", score: 74, level: "Advanced" }, { name: "React.js", score: 89, level: "Expert" }, { name: "SQL", score: 66, level: "Intermediate" }],
    samples: [{ name: "E-commerce UI", type: "React", description: "Responsive shopping experience" }, { name: "Travel planner", type: "UI/UX", description: "Trip planning interface" }, { name: "Portfolio site", type: "React", description: "Personal portfolio website" }]
  },
  {
    id: 4, name: "Kiran Rao", initials: "KR", role: "UI/UX designer",
    education: "B.Des Interaction Design", experience: 4, averageScore: 72, certificates: 2,
    projects: 4, location: "Pune, India", email: "kiran@example.com",
    github: "https://github.com", portfolio: "https://example.com",
    skills: [{ name: "UI/UX Design", score: 88, level: "Expert" }, { name: "React.js", score: 72, level: "Advanced" }, { name: "SQL", score: 61, level: "Intermediate" }],
    samples: [{ name: "Banking app redesign", type: "UI/UX", description: "Accessible mobile banking flow" }, { name: "Learning platform", type: "Figma", description: "Education product design" }, { name: "Food delivery app", type: "UI/UX", description: "End-to-end product design" }]
  }
];

export const initialQuestions = [
  { id: 1, title: "List comprehension return type", skill: "Python", type: "Multiple choice", difficulty: "Easy", status: "Active" },
  { id: 2, title: "Two sum", skill: "Python", type: "Coding", difficulty: "Medium", status: "Active" },
  { id: 3, title: "Filterable product list", skill: "React.js", type: "Practical", difficulty: "Hard", status: "Active" },
  { id: 4, title: "Process and thread", skill: "Java", type: "Theory", difficulty: "Medium", status: "Active" }
];

export const initialAdminUsers = [
  { id: 1, name: "Priya Sharma", email: "priya@example.com", role: "Freelancer", status: "Active" },
  { id: 2, name: "Rahul Verma", email: "rahul@example.com", role: "Freelancer", status: "Active" },
  { id: 3, name: "Sneha Reddy", email: "sneha@example.com", role: "Freelancer", status: "Active" },
  { id: 4, name: "Morgan Digital", email: "alex@example.com", role: "Client", status: "Active" },
  { id: 5, name: "Kiran Rao", email: "kiran@example.com", role: "Freelancer", status: "Pending" }
];
