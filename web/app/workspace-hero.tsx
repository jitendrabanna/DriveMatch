import type {ReactNode} from 'react';

/** Artwork has its own grid cell; controls and notices never overlay its subjects. */
export function WorkspaceHero({title,scene='workflow',eyebrow,metadata,status,children,notices}:{
    title:string;scene?:'home'|'workflow';eyebrow?:string;metadata?:ReactNode;status?:ReactNode;children?:ReactNode;notices?:ReactNode;
}) {
    return <section className="workspace-hero" data-art={scene} aria-label={title+' overview'}>
        <div className="workspace-hero-content">
            <div className="workspace-hero-heading">{eyebrow&&<small className="workspace-hero-eyebrow">{eyebrow}</small>}<h1>{title}</h1>{metadata&&<div className="workspace-hero-metadata">{metadata}</div>}{status&&<div className="workspace-hero-status">{status}</div>}</div>
            {children}
            {notices&&<div className="workspace-hero-notices">{notices}</div>}
        </div>
        <div className="workspace-hero-art" aria-hidden="true"/>
    </section>;
}
