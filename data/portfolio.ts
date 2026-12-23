export type Skill = {name:string; key:string; icon:string; items:string[]};
export type Project = {title:string; category:string; type:'web'|'academic'|'experiment'; placeholder:boolean; description:string; stack:string[]; github:string; demo:string; image?:string; problem?:string; contribution?:string; lessons?:string};
export const portfolio = {
  name:'Ram Prasad Remi', title:'Student Developer', email:'ramregmi057@gmail.com',
  github:'https://github.com/ramregmi1',
  linkedin:'https://www.linkedin.com/in/ram-undefined-0724b5456/',
  resume:'/resume.pdf', photo:'',
  skills: [
    {name:'Programming languages', key:'Languages', icon:'{ }', items:[]},
    {name:'Frontend development', key:'Frontend', icon:'</>', items:[]},
    {name:'Backend development', key:'Backend', icon:'[ ]', items:[]},
    {name:'Databases', key:'Databases', icon:'â–¤', items:[]},
    {name:'Developer tools', key:'Tools', icon:'>_', items:[]},
    {name:'Currently learning', key:'Learning', icon:'â—Ž', items:[]},
  ] as Skill[],
  projects:[
    {title:'Web development project',category:'Web',type:'web',placeholder:true,description:'Add a real website or application, its purpose, your contribution, and a screenshot.',stack:[],github:'',demo:''},
    {title:'Academic project',category:'Academic',type:'academic',placeholder:true,description:'Showcase a course assignment, team project, or a solution created during your studies.',stack:[],github:'',demo:''},
    {title:'Personal experiment',category:'Experiments',type:'experiment',placeholder:true,description:'Share a personal coding experiment, a prototype, or a learning challenge.',stack:[],github:'',demo:''},
  ] as Project[],
};
export const githubHandle = portfolio.github ? new URL(portfolio.github).pathname.split('/').filter(Boolean)[0] : '';

