import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileCode2, FolderOpen } from 'lucide-react';
import { ANDROID_PROJECT_FILES, AndroidSourceFile } from '../data/androidProjectFiles';
import { buildZipBlob } from '../utils/zipBuilder';

export function AndroidSourceExporter() {
  const [selectedFile, setSelectedFile] = useState<AndroidSourceFile>(ANDROID_PROJECT_FILES[0]);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [copiedWorkflow, setCopiedWorkflow] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const workflowFile = ANDROID_PROJECT_FILES.find(
    (f) => f.path === '.github/workflows/build-apk.yml',
  );

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopiedPath(selectedFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard ignored
    }
  };

  const handleCopyWorkflow = async () => {
    if (!workflowFile) return;
    try {
      await navigator.clipboard.writeText(workflowFile.content);
      setCopiedWorkflow(true);
      window.setTimeout(() => setCopiedWorkflow(false), 2000);
    } catch {
      // Clipboard ignored
    }
  };

  const handleDownloadProjectZip = () => {
    const entries = ANDROID_PROJECT_FILES.map((file) => ({
      path: file.path,
      content: file.content,
    }));

    const blob = buildZipBlob(entries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'JuliusXGameSpace-AndroidProject.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2400);
  };

  return (
    <div className="space-y-6">
      {/* Header & Download ZIP CTA */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-xl font-bold text-zinc-100">
            Complete Android Studio Project (com.juliusx.gamespace)
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Includes your Kotlin classes, Shizuku API integration, HeadLevelCrosshairView.kt, XML layouts, and Gradle build files ready to compile into an APK.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadProjectZip}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FF2E4C] px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#FF4762]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{downloaded ? 'Downloaded Project ZIP' : 'Download Android Project (.zip)'}</span>
        </button>
      </section>

      {/* File Tree + Code Viewer */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* File List Sidebar */}
        <aside className="rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-4 lg:col-span-4">
          <div className="flex items-center gap-2 px-2 pb-3 border-b border-white/[0.08] text-xs font-semibold text-zinc-300">
            <FolderOpen className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
            <span>Project Files ({ANDROID_PROJECT_FILES.length})</span>
          </div>

          <div className="mt-3 space-y-1">
            {ANDROID_PROJECT_FILES.map((file) => {
              const isSelected = selectedFile.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedFile(file)}
                  className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-zinc-100 text-[#07070A] font-semibold'
                      : 'text-zinc-300 hover:bg-[#0A0B0F] hover:text-zinc-100'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate font-mono">{file.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Source Viewer */}
        <div className="flex flex-col rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
            <div className="min-w-0">
              <div className="font-mono text-sm font-semibold text-zinc-100 truncate">
                {selectedFile.path}
              </div>
              <div className="mt-0.5 text-xs text-zinc-400">{selectedFile.summary}</div>
            </div>

            <button
              type="button"
              onClick={handleCopyFile}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0A0B0F] px-3.5 py-2 text-xs font-semibold text-zinc-100 whitespace-nowrap hover:border-white/30"
            >
              {copiedPath === selectedFile.path ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy File</span>
                </>
              )}
            </button>
          </div>

          <div className="max-h-[560px] overflow-auto bg-[#0A0B0F] p-5 rounded-b-xl">
            <pre className="font-mono text-xs leading-relaxed text-zinc-200">
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* APK Build Guide */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6">
        <h2 className="font-display text-base font-semibold text-zinc-100">
          How to Build APK on Phone or PC (No Folder Upload Needed)
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          You can upload the single <span className="font-mono text-zinc-200">.zip</span> file directly to GitHub from your phone browser, or build locally with AndroidIDE / Android Studio.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-4">
            <div>
              <div className="text-xs font-semibold text-[#FF2E4C]">
                Option 1 · Phone Browser (Upload Single .zip + 1 File)
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                Upload <span className="font-mono text-zinc-100">JuliusXGameSpace-AndroidProject.zip</span> directly via GitHub <span className="font-mono text-zinc-100">Add file &gt; Upload files</span>. Then create 1 file named <span className="font-mono text-zinc-100">.github/workflows/build-apk.yml</span>, paste the workflow below, and download <span className="font-mono text-zinc-100">julius-x-debug-apk</span> from Actions.
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyWorkflow}
                className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#16181F] px-3 py-1.5 text-xs font-semibold text-zinc-100 transition-colors hover:border-[#FF2E4C]/60"
              >
                {copiedWorkflow ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Workflow YAML Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
                    <span>Copy 1-File Workflow YAML</span>
                  </>
                )}
              </button>
              <a
                href="https://github.com/mrvedansh0000-netizen/JULIUS-X-"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#FF2E4C] px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#FF4762]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open JULIUS-X- Repo</span>
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-4">
            <div className="text-xs font-semibold text-zinc-100">
              Option 2 · Build Offline on Phone (AndroidIDE) or PC (Android Studio)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
              On Android, install <span className="font-mono text-zinc-100">AndroidIDE</span>, open the extracted folder, and tap Build APK directly on your phone. On PC/Mac, open the extracted folder in Android Studio and click <span className="font-mono text-zinc-100">Build &gt; Build APK(s)</span>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
