import './globals.css';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'Inoficia | DriveMatch',description:'Fictional salesperson demonstration'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
