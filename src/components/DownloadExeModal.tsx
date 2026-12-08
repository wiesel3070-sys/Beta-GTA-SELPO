import React, { useEffect, useState } from 'react';
import { X, Download, FolderArchive, FileCode2, CheckCircle2, AlertCircle } from 'lucide-react';

interface ManifestFileInfo {
  filename: string;
  sizeBytes: number;
  sha256: string;
}

interface BuildManifest {
  version: string;
  platform: string;
  builtAt: string;
  exe: ManifestFileInfo | null;
  zip: ManifestFileInfo | null;
  kit: ManifestFileInfo | null;
}

interface DownloadExeModalProps {
  onClose: () => void;
}

const CHUNK_SIZE = 8 * 1024 * 1024; // 8 MiB chunks to safely bypass proxy response limits

function formatBytes(bytes: number): string {
  if (!bytes) return '0 МБ';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} МБ`;
}

export const DownloadExeModal: React.FC<DownloadExeModalProps> = ({ onClose }) => {
  const [manifest, setManifest] = useState<BuildManifest | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(true);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const [totalBytes, setTotalBytes] = useState(0);
  const [completedFile, setCompletedFile] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/exe-info')
      .then((res) => {
        if (!res.ok) throw new Error('Не удалось получить данные о сборке');
        return res.json();
      })
      .then((data: BuildManifest) => {
        if (!cancelled) {
          setManifest(data);
          setLoadingInfo(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Ошибка загрузки информации о сборке');
          setLoadingInfo(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const downloadWithRanges = async (info: ManifestFileInfo, mimeType: string) => {
    if (downloadingFile) return;
    setErrorMsg(null);
    setCompletedFile(null);
    setDownloadingFile(info.filename);
    setProgress(0);
    setDownloadedBytes(0);
    setTotalBytes(info.sizeBytes);

    try {
      const parts: BlobPart[] = [];
      let offset = 0;

      while (offset < info.sizeBytes) {
        const end = Math.min(offset + CHUNK_SIZE - 1, info.sizeBytes - 1);
        const res = await fetch(`/api/download/${encodeURIComponent(info.filename)}`, {
          headers: {
            Range: `bytes=${offset}-${end}`,
          },
        });

        if (!res.ok && res.status !== 206) {
          throw new Error(`Ошибка сервера (${res.status}) при скачивании ${info.filename}`);
        }

        const buf = await res.arrayBuffer();
        parts.push(buf);
        offset += buf.byteLength;
        setDownloadedBytes(offset);
        setProgress(Math.min(100, Math.round((offset / info.sizeBytes) * 100)));

        if (buf.byteLength === 0) break;
      }

      const blob = new Blob(parts, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = info.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);

      setCompletedFile(info.filename);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Не удалось скачать файл');
    } finally {
      setDownloadingFile(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4EFE6]">
              Скачать GTA: Selpo для Windows
            </h2>
            <p className="text-xs text-[#9E9486]">
              Автономная сборка с 3D-движком WebGL2, звуком и всеми ассетами внутри
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="p-2 rounded-lg hover:bg-[#26211B] text-[#A89F91] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {loadingInfo ? (
            <div className="py-8 text-center text-sm text-[#9E9486]">
              Проверка файлов сборки...
            </div>
          ) : (
            <>
              {manifest?.exe ? (
                <div className="p-4 rounded-lg border border-[#38322A] bg-[#141210] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="text-base font-semibold text-[#F4EFE6]">
                        {manifest.exe.filename}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#9E9486] tabular-nums">
                        <span>{manifest.platform}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatBytes(manifest.exe.sizeBytes)}</span>
                        <span aria-hidden="true">·</span>
                        <span>v{manifest.version}</span>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        manifest.exe &&
                        downloadWithRanges(
                          manifest.exe,
                          'application/vnd.microsoft.portable-executable',
                        )
                      }
                      disabled={Boolean(downloadingFile)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] disabled:opacity-60 text-[#141210] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      {downloadingFile === manifest.exe.filename
                        ? `Скачивание ${progress}%`
                        : 'Скачать .exe'}
                    </button>
                  </div>

                  {downloadingFile && (
                    <div className="space-y-1.5">
                      <div className="h-2 w-full rounded-full bg-[#26221C] overflow-hidden">
                        <div
                          className="h-full bg-[#E5A93C] transition-all duration-150"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-[#9E9486] font-mono tabular-nums">
                        <span>{downloadingFile}</span>
                        <span>
                          {formatBytes(downloadedBytes)} / {formatBytes(totalBytes)} ({progress}%)
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#26211B] text-xs text-[#8D8477] space-y-1">
                    <div>
                      Запускается двойным кликом на любом ПК с Windows 10/11 без установки Node.js и браузера.
                    </div>
                    <div className="font-mono text-[11px] text-[#7A7165] truncate">
                      SHA-256: {manifest.exe.sha256}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-lg border border-[#38322A] bg-[#141210] text-sm text-[#BEB5A6]">
                  Файл GTA-SELP.exe сейчас не найден на сервере сборки.
                </div>
              )}

              {/* Additional distribution formats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {manifest?.zip && (
                  <button
                    onClick={() =>
                      manifest.zip && downloadWithRanges(manifest.zip, 'application/zip')
                    }
                    disabled={Boolean(downloadingFile)}
                    className="text-left p-4 rounded-lg border border-[#2C2721] bg-[#141210] hover:border-[#4D4438] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-[#E5A93C] font-medium">ZIP-архив</span>
                      <FolderArchive className="w-3.5 h-3.5 text-[#9E9486]" />
                    </div>
                    <div className="text-sm font-semibold text-[#EBE6DC]">Распакованная папка</div>
                    <div className="text-xs text-[#8D8477] mt-1 tabular-nums">
                      {formatBytes(manifest.zip.sizeBytes)} · запуск через GTA-SELP.exe
                    </div>
                  </button>
                )}

                {manifest?.kit && (
                  <button
                    onClick={() =>
                      manifest.kit && downloadWithRanges(manifest.kit, 'application/zip')
                    }
                    disabled={Boolean(downloadingFile)}
                    className="text-left p-4 rounded-lg border border-[#2C2721] bg-[#141210] hover:border-[#4D4438] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-[#9E9486] font-medium">Для GitHub</span>
                      <FileCode2 className="w-3.5 h-3.5 text-[#9E9486]" />
                    </div>
                    <div className="text-sm font-semibold text-[#EBE6DC]">Конфиг автосборки</div>
                    <div className="text-xs text-[#8D8477] mt-1 tabular-nums">
                      Electron + GitHub Actions (.yml)
                    </div>
                  </button>
                )}
              </div>

              {completedFile && (
                <div className="p-3 rounded-lg border border-[#2F4731] bg-[#162017] text-xs text-[#B7E1B9] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Файл {completedFile} сохранён. Если Windows SmartScreen покажет предупреждение для неподписанного файла, нажмите «Подробнее» → «Выполнить в любом случае».
                  </span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-lg border border-[#5B2A2A] bg-[#241414] text-xs text-[#F2B8B5] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#2C2721] flex items-center justify-between gap-4">
          <span className="text-xs text-[#8D8477]">
            Управление в ПК-версии: F11 — полный экран
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg border border-[#38322A] bg-[#1E1B17] hover:bg-[#29241E] text-[#EBE6DC] text-sm font-medium cursor-pointer"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
