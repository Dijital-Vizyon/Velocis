import { ReactNode, useEffect, useRef, useState } from 'react';
import init, { VelocisRuntime } from 'velocis-core-wasm'; // The Wasm module we just created

let runtime: VelocisRuntime | null = null;

export async function initVelocis() {
  if (runtime) return runtime;
  
  // In a production build, this wasm binary would be served from the edge
  await init(); 
  runtime = new VelocisRuntime();
  return runtime;
}

export function getVelocisRuntime() {
  if (!runtime) throw new Error("Velocis Runtime not initialized. Await initVelocis() first.");
  return runtime;
}

export function VelocisIsland({ id, children }: { id: string, children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleHydrate = (event: Event) => {
      const islandId = (event as CustomEvent).detail;
      if (islandId === id) {
        setIsHydrated(true);
      }
    };

    el.addEventListener('velocis:hydrate', handleHydrate);
    
    // Auto-init Wasm if not yet initialized
    initVelocis().then(r => r.hydrate());

    return () => el.removeEventListener('velocis:hydrate', handleHydrate);
  }, [id]);

  return (
    <div 
      ref={ref} 
      data-velocis-island={id}
      suppressHydrationWarning // Islands architecture often causes mismatch initially
    >
      {/* 
          In a real Velocis-powered app, this child content would be
          static HTML until the hydrate event triggers React to take over.
      */}
      {isHydrated ? children : null} 
      <noscript>{children}</noscript>
    </div>
  );
}

export * from './realtime';
export * from './auth';
export * from './server-actions';
export * from './zig-core';
