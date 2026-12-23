export type Skill = {name:string; key:string; icon:string; items:string[]};
export type Project = {title:string; category:string; type:'web'|'academic'|'experiment'; placeholder:boolean; description:string; stack:string[]; github:string; demo:string; source?:string; image?:string; problem?:string; contribution?:string; lessons?:string};
export const portfolio = {
  name:'Ram Prasad Remi', title:'Student Developer', email:'ramregmi057@gmail.com',
  github:'https://github.com/ramregmi1',
  linkedin:'https://www.linkedin.com/in/ram-undefined-0724b5456/',
  resume:'/resume.pdf', photo:'/profile.jpg',
  skills: [
{"name":"React certification","key":"React","icon":"R","items":["React — W3Schools Advanced certificate"]},

  {
    "name": "Programming Languages",
    "key": "Languages",
    "icon": "{ }",
    "items": [
      "C",
      "C++",
      "JavaScript",
      "PHP"
    ]
  },
  {
    "name": "Frontend Development",
    "key": "Frontend",
    "icon": "</>",
    "items": [
      "HTML",
      "CSS",
      "Bootstrap",
      "jQuery",
      "Responsive Design",
      "DOM"
    ]
  },
  {
    "name": "Backend Coursework",
    "key": "Backend",
    "icon": "[ ]",
    "items": [
      "PHP",
      "AJAX",
      "XML",
      "JSON",
      "Client-Server Architecture"
    ]
  },
  {
    "name": "Database Coursework",
    "key": "Databases",
    "icon": "DB",
    "items": [
      "SQL",
      "MySQL",
      "DBMS",
      "Normalization",
      "Relational Databases"
    ]
  },
  {
    "name": "Developer Tools",
    "key": "Tools",
    "icon": ">_",
    "items": [
      "Git",
      "GitHub",
      "npm",
      "PowerShell"
    ]
  },
  {
    "name": "Computer Science Coursework",
    "key": "Coursework",
    "icon": "CS",
    "items": [
      "Object-Oriented Programming",
      "Data Structures and Algorithms",
      "Operating Systems",
      "Computer Networks",
      "Artificial Intelligence",
      "Computer Graphics",
      "Cryptography",
      "Numerical Methods",
      "System Analysis and Design",
      "Digital Logic"
    ]
  }
] as Skill[],
  projects: [
    /* ADVANCED_CSIT_START */
    {"title":"Graph Route Engine","category":"C / DSA","type":"academic","placeholder":false,"description":"Guided project: a graph-based route finder with Dijkstra shortest paths, path reconstruction, unreachable-destination detection and weighted graph file input.","stack":["C","Graphs","Dijkstra","File I/O"],"github":"","demo":"","source":"/advanced-csit/route-engine.zip","problem":"Find the lowest-cost path between two nodes in a fictional campus graph.","lessons":"Adjacency matrices, shortest-path complexity, input validation and path reconstruction."},
    {"title":"CPU Scheduling Simulator","category":"C++ / OS","type":"academic","placeholder":false,"description":"Guided project: compare FCFS, SJF and Round Robin policies with execution timelines, waiting times and turnaround metrics.","stack":["C++","OOP","STL","Operating Systems"],"github":"","demo":"","source":"/advanced-csit/cpu-scheduler.zip","problem":"Compare scheduling algorithms on the same simulated job workload.","lessons":"Polymorphism, queue scheduling, timing metrics and algorithm trade-offs."},
    {"title":"Algorithm Lab","category":"Web","type":"web","placeholder":false,"description":"Guided project: an interactive sorting visualizer with three algorithms, comparison and swap counters, speed controls, and reversible step-by-step playback.","stack":["HTML","CSS","JavaScript","Algorithms"],"github":"","demo":"/advanced-csit/algorithm-lab/index.html","source":"/advanced-csit/algorithm-lab.zip","problem":"Make sorting algorithms easier to understand through visual, interactive demonstrations.","lessons":"DOM rendering, event handling, animation state, responsive design, algorithm complexity."},
    {"title":"Campus Issue Tracker","category":"PHP / Database","type":"web","placeholder":false,"description":"Guided project: a local CRUD dashboard with issue creation, editing, deletion, priority and status filtering, search and summary counts.","stack":["PHP","MySQL","SQL","HTML","CSS"],"github":"","demo":"","source":"/advanced-csit/issue-tracker.zip","problem":"Organize project issues and track their progress using a relational database. Requires local PHP and MySQL.","lessons":"Database design, prepared statements, forms, server-side validation and CSRF protection."},
    /* ADVANCED_CSIT_END */

  {
    "title": "Personal Developer Portfolio",
    "category": "Web",
    "type": "web",
    "placeholder": false,
    "description": "Responsive Next.js portfolio with light and dark themes, project showcases and a developer terminal.",
    "stack": [
      "Next.js",
      "React",
      "TypeScript",
      "CSS"
    ],
    "github": "https://github.com/ramregmi1/portfolio",
    "demo": "https://ram-prasad-remi-portfolio.vercel.app/",
    "contribution": "Set up the project locally, built it and published its source to GitHub."
  },
  {
    "title": "Student Records Manager",
    "category": "Guided practice",
    "type": "academic",
    "placeholder": false,
    "description": "A C console example that stores student records, lists marks and calculates class summaries.",
    "stack": [
      "C",
      "Structures",
      "Arrays",
      "Functions"
    ],
    "github": "",
    "demo": "",
    "source": "/csit-projects/student-records.zip",
    "problem": "CSC115 — structured programming practice with validated input and calculations."
  },
  {
    "title": "Library Book Manager",
    "category": "Guided practice",
    "type": "academic",
    "placeholder": false,
    "description": "A C++ console example for adding books and managing borrow and return status.",
    "stack": [
      "C++",
      "OOP",
      "Classes",
      "Vectors"
    ],
    "github": "",
    "demo": "",
    "source": "/csit-projects/library-manager.zip",
    "problem": "CSC166 — encapsulation and object state practice."
  },
  {
    "title": "Study Planner",
    "category": "Guided practice",
    "type": "web",
    "placeholder": false,
    "description": "An interactive task planner with completion tracking and browser-local persistence.",
    "stack": [
      "HTML",
      "CSS",
      "JavaScript",
      "DOM"
    ],
    "github": "",
    "demo": "/csit-projects/study-planner/index.html",
    "problem": "CSC329 — responsive layout, JavaScript events, DOM and browser storage."
  },
  {
    "title": "Course Notes Manager",
    "category": "Guided practice",
    "type": "web",
    "placeholder": false,
    "description": "A local PHP/MySQL sample for creating, viewing and deleting course notes.",
    "stack": [
      "PHP",
      "MySQL",
      "SQL",
      "HTML"
    ],
    "github": "",
    "demo": "",
    "source": "/csit-projects/course-notes.zip",
    "problem": "CSC329 and CSC265 — PHP forms, prepared SQL statements and database operations. Requires a local PHP/MySQL setup."
  }
] as Project[],
};
export const githubHandle = portfolio.github ? new URL(portfolio.github).pathname.split('/').filter(Boolean)[0] : '';

