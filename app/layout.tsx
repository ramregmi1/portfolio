import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title:'Ram Prasad Remi | Student Developer',
  description:'Meet Ram Prasad Remi, a student developer exploring technology and building meaningful digital experiences.',
  openGraph:{title:'Ram Prasad Remi | Student Developer',description:'Turning curiosity into code and ideas into reality.',type:'website'},
};
export const viewport: Viewport = {width:'device-width',initialScale:1,themeColor:'#080b14'};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en" data-theme="dark" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.theme=localStorage.getItem('rpr-theme')||'dark'}catch(e){}"}}/>
  </head><body>{children}</body></html>;
}
