const slugs:Record<string,string>={'Student Records Manager':'student-records','Library Book Manager':'library-manager','Study Planner':'study-planner','Course Notes Manager':'course-notes','Graph Route Engine':'route-engine','CPU Scheduling Simulator':'cpu-scheduler','Algorithm Lab':'algorithm-lab','Campus Issue Tracker':'issue-tracker'};
export function projectSourceHref(title:string){const slug=slugs[title];return slug?'https://github.com/ramregmi1/portfolio/tree/main/project-source/'+slug:''}
const previews:Record<string,{label:string;text:string}>={
 'Graph Route Engine':{label:'Tested console run',text:'$ route graph.txt Campus Station\nRoute: Campus → Library → Lab → Cafeteria → Station\nTotal cost: 10\nEdges: 4'},
 'CPU Scheduling Simulator':{label:'Tested console run · Round Robin',text:'$ scheduler jobs.txt rr 2\n0–2 P1   2–4 P2   4–5 P3\n5–7 P1   7–8 P2   8–9 P1\n9–11 P4\nAverage wait: 2.75\nAverage turnaround: 5.50'},
 'Student Records Manager':{label:'Tested console run',text:'1 Add  2 List  3 Summary  0 Exit\nName: Ram\nMark (0–100): 85\nRecords: 1 | Average: 85.00 | Highest: 85'},
 'Library Book Manager':{label:'Tested console run',text:'1 Add book  2 List  3 Borrow  4 Return\nTitle: Book\nBook number: 1\nUpdated\n1. Book — Borrowed'},
 'Course Notes Manager':{label:'Source excerpt · local PHP required',text:"$stmt = $db->prepare(\n  'INSERT INTO notes(title,body) VALUES (?,?)'\n);\n$stmt->execute([$title,$body]);"},
 'Campus Issue Tracker':{label:'Source excerpt · local PHP required',text:"$db->prepare(\n  'UPDATE issues SET title=?,description=?,priority=?,status=? WHERE id=?'\n)->execute([$title,$desc,$priority,$status,id()]);"}
};
export function hasCodePreview(title:string){return Object.prototype.hasOwnProperty.call(previews,title)}
export function ProjectCodePreview({title}:{title:string}){const p=previews[title];return p?<div className="v3-console-preview"><div><p className="small-text" style={{color:'#9ab4d1',marginBottom:8}}>{p.label}</p><code>{p.text}</code></div></div>:null}
