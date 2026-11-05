import Workspace from '../workspace';
import {Suspense} from 'react';
export default function Page(){return <Suspense fallback={<main className="loading">Opening your workspace…</main>}><Workspace/></Suspense>}
