import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  twitter:{card:"summary_large_image",title:"Ram Prasad Remi | Student Developer",description:"BSc. CSIT student, web development projects and certifications.",images:["/portfolio-v3/social-preview.png"]},
  metadataBase:new URL("https://ram-prasad-remi-portfolio.vercel.app"),
  alternates:{canonical:"/"},
  title:'Ram Prasad Remi | Student Developer',
  description:'Ram Prasad Remi — BSc. CSIT student developer at Nepalaya College. Explore web development projects, coursework, React certification and CV.',
  openGraph:{title:'Ram Prasad Remi | Student Developer',description:'Turning curiosity into code and ideas into reality.',type:'website',url:'https://ram-prasad-remi-portfolio.vercel.app/',siteName:'Ram Prasad Remi | Developer Portfolio',images:[{url:'/portfolio-v3/social-preview.png',width:1200,height:630,alt:'Ram Prasad Remi, student developer'}]},
};
export const viewport: Viewport = {width:'device-width',initialScale:1,themeColor:'#080b14'};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en" data-theme="dark" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.theme=localStorage.getItem('rpr-theme')||'dark'}catch(e){}"}}/>
  </head><body>{children}</body></html>;
}
