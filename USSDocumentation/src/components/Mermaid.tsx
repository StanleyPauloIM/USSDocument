import React, { useEffect, useRef, useState } from 'react';
import { useColorMode } from '@docusaurus/theme-common';
import BrowserOnly from '@docusaurus/BrowserOnly';

interface MermaidProps {
  chart: string;
}

function MermaidDiagram({ chart }: MermaidProps) {
  const { colorMode } = useColorMode();
  const ref = useRef<HTMLDivElement | null>(null);
  const [mermaid, setMermaid] = useState<any>(null);
  const id = useRef<string>(`mermaid-${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    // Only import mermaid on the client side
    (async () => {
      const mermaidModule = await import('mermaid');
      // mermaid exports default
      setMermaid((mermaidModule as any).default ?? mermaidModule);
    })();
  }, []);

  useEffect(() => {
    if (mermaid && ref.current && typeof window !== 'undefined') {
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: colorMode === 'dark' ? 'dark' : 'neutral',
          securityLevel: 'loose',
        });

        mermaid.render(id.current, chart).then(({ svg }: { svg: string }) => {
          if (ref.current) {
            ref.current.innerHTML = svg;
          }
        });
      } catch (error) {
        console.error('Mermaid render error:', error);
        if (ref.current) {
          ref.current.innerHTML = `<pre>${chart}</pre>`;
        }
      }
    }
  }, [chart, colorMode, mermaid]);

  return <div ref={ref} className="mermaid-container" />;
}

export default function Mermaid({ chart }: MermaidProps) {
  return (
    <BrowserOnly fallback={<div>Loading diagram...</div>}>
      {() => <MermaidDiagram chart={chart} />}
    </BrowserOnly>
  );
}
