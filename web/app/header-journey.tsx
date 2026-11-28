'use client';

import {useEffect, useRef, useState} from 'react';

/** Decorative motion only. No customer state or persistent browser storage. */
export function HeaderJourney() {
    const [paused, setPaused] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);
    const region = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const element = region.current;
        if (!element) return;
        // The 570×194 photo is drawn at 62px high. Use the tyre's outer
        // diameter, not the smaller alloy rim, to match rolling road speed.
        const observer = new ResizeObserver(([entry]) => {
            const travel = entry.contentRect.width + 200;
            const tyreDiameter = 90 * 62 / 194;
            element.style.setProperty('--wheel-turn-duration', `${10 * Math.PI * tyreDiameter / travel}s`);
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    return <div ref={region} className="header-journey" data-paused={paused}>
        <div className="header-journey-scenery" aria-hidden="true">
            <div className="header-suv-travel">
                <div className="header-suv-vehicle" data-image-failed={imageFailed}>
                    <img src="/scenery/header-family-suv.webp" width="190" height="64" alt="" draggable={false}
                        onError={() => setImageFailed(true)}/>
                    <div className="header-suv-wheel-layer">
                        <span className="header-suv-wheel header-suv-wheel--rear"/>
                        <span className="header-suv-wheel header-suv-wheel--front"/>
                    </div>
                </div>
            </div>
        </div>
        <button type="button" className="header-motion-control" onClick={() => setPaused(value => !value)}
            aria-label={paused ? 'Resume header animation' : 'Pause header animation'}
            title={paused ? 'Resume header animation' : 'Pause header animation'}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                {paused ? <path d="M8 5v14l11-7z"/> : <path d="M7 5h4v14H7zm6 0h4v14h-4z"/>}
            </svg>
        </button>
    </div>;
}
