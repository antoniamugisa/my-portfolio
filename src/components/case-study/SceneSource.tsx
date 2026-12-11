import { useEffect, useRef, useState } from 'react';
import { Code2, Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const files = import.meta.glob<string>(
  ['../titans/*.{ts,tsx,css}', '../../pages/BeyondTheWalls.tsx', '../Wings.tsx'],
  { query: '?raw', import: 'default' },
);

export function SceneSource() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [file, setFile] = useState('');
  const [code, setCode] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!file) return;
    let active = true;
    setCode('');
    setFailed(false);
    files[file]().then(text => {
      if (active) setCode(text);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [file]);

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => {
        setFile('../titans/sim.ts');
        dialog.current?.showModal();
      }}>
        <Code2 className="mr-1.5 h-4 w-4"/> Source code
      </Button>
      <dialog ref={dialog} aria-label="Beyond the Walls source code" onClose={() => setFile('')}
        className="m-auto w-[94vw] max-w-5xl overflow-hidden rounded-xl border bg-background text-foreground shadow-xl backdrop:bg-black/60">
        <div className="flex items-center gap-3 border-b p-3">
          <select value={file} aria-label="Source file" onChange={e => setFile(e.target.value)}
            className="min-w-0 rounded border bg-background p-2 font-mono text-sm">
            {Object.keys(files).map(path => <option value={path} key={path}>{path.split('/').pop()}</option>)}
          </select>
          <div className="ml-auto"/>
          {code && <a href={'data:text/plain;charset=utf-8,' + encodeURIComponent(code)}
            download={file.split('/').pop()} aria-label="Download file" className="p-2"><Download size={18}/></a>}
          <button aria-label="Close source" className="p-2" onClick={() => dialog.current?.close()}><X size={20}/></button>
        </div>
        <pre key={file} tabIndex={0} className="h-[70dvh] overflow-auto overscroll-contain bg-muted/40 p-5 text-xs leading-6">
          <code>{failed ? 'Could not load this file. Reopen the source viewer to retry.' : code || 'Loading…'}</code>
        </pre>
      </dialog>
    </>
  );
}
