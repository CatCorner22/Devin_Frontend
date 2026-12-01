import { exportPrescription, type ExportFile, type ExportResult, type PrescriptionBundle, type Project } from '@refraction/core';
import { useState } from 'react';
import { exportFontContext } from './fonts';
import { saveFile } from './platform';

type Prepared = { project: Project; result: ExportResult<PrescriptionBundle> };
// The snapshot outlives this screen: leaving Summary and coming back keeps the prepared files and the "has changed" notice.
// It lasts until the next export or until the page is reloaded.
let kept: Prepared | null = null;

export function ExportPrescription({ project }: { project: Project }): React.JSX.Element {
  const [prepared, setPreparedState] = useState<Prepared | null>(kept);
  const setPrepared = (next: Prepared): void => { kept = next; setPreparedState(next); };
  const [message, setMessage] = useState('');
  const [messageFor, setMessageFor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fallback, setFallback] = useState<ExportFile | null>(null);
  const prepare = (): void => {
    setPrepared({ project, result: exportPrescription(project, exportFontContext()) });
    setMessage('');
    setMessageFor(null);
    setFallback(null);
  };
  const download = async (file: ExportFile): Promise<void> => {
    setBusy(true);
    setFallback(null);
    setMessageFor(file.path);
    try {
      const outcome = await saveFile(file.path, file.text);
      if (outcome === 'saved') setMessage(`“${file.path}” was handed over to save. Check your downloads; the Studio cannot confirm that a file reached your disk.`);
      else if (outcome === 'declined') setMessage(`The download of “${file.path}” was cancelled. No file was handed over. Try that file again when ready.`);
      else {
        setMessage(`“${file.path}” could not be handed over. Retry, or copy its exact text below into a file with that name.`);
        setFallback(file);
      }
    } finally { setBusy(false); }
  };
  return (
    <section aria-labelledby="prescription-heading">
      <h2 id="prescription-heading">Prescription</h2>
      <p>The Prescription gives a coding tool your Decisions, craft rules, floors, exact design values and two static reference pages. It is not a working website or a project file you can reopen here.</p>
      <button type="button" className="btn primary" disabled={busy} onClick={prepare}>Export Prescription</button>
      {prepared && <>
        <p className="hint">These eight files are a snapshot of your committed Decisions when you pressed Export Prescription. Unpicked comparisons and viewing choices are not included. Download each file into the same folder; there is no ZIP. The snapshot lasts until you reload or close this page; your project itself stays saved.</p>
        <p className="hint">Start with PRESCRIPTION.md: it explains the other seven files. To see the design, open mockup.html in a browser.</p>
        {prepared.project !== project && <p className="note" role="status">Your project has changed since this snapshot. Press Export Prescription again to use the current Decisions.</p>}
        {prepared.result.ok ? <>
          {prepared.result.warnings.length > 0 && <ul>{prepared.result.warnings.map((warning, index) => <li key={index}>{warning.message}</li>)}</ul>}
          <ul>{prepared.result.value.files.map((file) => <li key={file.path}>
            <button type="button" className="btn" disabled={busy} onClick={() => void download(file)}>Download {file.path}</button>{' '}
            <span>{new TextEncoder().encode(file.text).length.toLocaleString()} bytes</span>
            {/* The result sits directly under the button that was pressed, so it is in view on a narrow screen. */}
            {message && messageFor === file.path && <p className="note" role="status">{message}</p>}
            {fallback === file && <><label htmlFor="export-file-text">Exact text for {fallback.path}</label><textarea id="export-file-text" readOnly value={fallback.text} rows={12} spellCheck={false} /></>}
          </li>)}</ul>
          <p className="hint">The HTML references embed fonts and need no connection. Their forms and Overlays are static examples. This export is not a rendered-page audit: a person must still check meaning, behavior and the person-only floors.</p>
        </> : <div role="alert"><p>The Prescription could not be prepared. Your project is unchanged.</p><ul>{prepared.result.errors.map((error, index) => <li key={index}>{error.message}</li>)}</ul></div>}
      </>}
    </section>
  );
}
