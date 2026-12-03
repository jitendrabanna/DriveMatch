import './globals.css';
import './scenery.css';
import './dashboard.css';
import './customer-layout.css';
import './vehicle-layout.css';
import './finance-layout.css';
import './documents-layout.css';
import './review-layout.css';
import './login-layout.css';
import './shared-workspace-layout.css';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'Inoficia | DriveMatch',description:'Fictional salesperson demonstration'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
