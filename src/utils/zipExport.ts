import JSZip from 'jszip';
import { buildAndroidProjectFiles } from '../data/androidProject';
import type { MappingProfile, PerformanceConfig } from '../types/nebula';

export async function downloadAndroidProjectZip(
  profiles: MappingProfile[],
  performance: PerformanceConfig
): Promise<number> {
  const zip = new JSZip();
  const root = zip.folder('NebulaXPro2');
  if (!root) throw new Error('Unable to initialize ZIP archive.');

  const files = buildAndroidProjectFiles(profiles, performance);
  for (const file of files) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'NebulaXPro2-Android.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  return files.length;
}

export function downloadJsonFile(filename: string, payload: unknown): void {
  const content = JSON.stringify(payload, null, 2);
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
