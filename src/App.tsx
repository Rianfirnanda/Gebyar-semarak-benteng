import { useCallback, useEffect, useRef, useState } from 'react';
import { ClipboardList, CloudUpload, Store } from 'lucide-react';
import { SYNC_ITEM_DELAY_MS } from './config';
import { DirectoryTab } from './components/DirectoryTab';
import { Header } from './components/Header';
import { OfflineQueueTab } from './components/OfflineQueueTab';
import { RegistrationForm } from './components/RegistrationForm';
import { SettingsModal } from './components/SettingsModal';
import { SubmitResultModal } from './components/SubmitResultModal';
import { ToastContainer } from './components/ToastContainer';
import {
  useOnlineStatus,
  usePWAInstall,
  useServiceWorkerReadiness,
} from './hooks/usePWA';
import type {
  SubmitModalState,
  TabId,
  ToastNotification,
  UmkmRecord,
} from './types';
import {
  exportAllRecordsToCsv,
  loadPendingQueue,
  loadScriptUrl,
  loadSyncedRecords,
  savePendingQueue,
  saveScriptUrl,
  saveSyncedRecords,
} from './utils/storage';
import { delay, sendRecordToSpreadsheet } from './utils/sync';
import { generateClientId, isValidScriptUrl } from './utils/validation';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('pendaftaran');
  const [pendingQueue, setPendingQueue] = useState<UmkmRecord[]>(() =>
    loadPendingQueue()
  );
  const [syncedRecords, setSyncedRecords] = useState<UmkmRecord[]>(() =>
    loadSyncedRecords()
  );
  const [scriptUrl, setScriptUrl] = useState<string>(() => loadScriptUrl());

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [submitModal, setSubmitModal] = useState<SubmitModalState | null>(null);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const isOnline = useOnlineStatus();
  const { isSwActive, isNativeApp } = useServiceWorkerReadiness();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  // Refs to ensure auto-sync always operates on the freshest queue & prevents concurrent runs
  const isSyncingRef = useRef(false);
  const pendingQueueRef = useRef<UmkmRecord[]>(pendingQueue);
  const syncedRecordsRef = useRef<UmkmRecord[]>(syncedRecords);
  const scriptUrlRef = useRef<string>(scriptUrl);

  useEffect(() => {
    pendingQueueRef.current = pendingQueue;
  }, [pendingQueue]);

  useEffect(() => {
    syncedRecordsRef.current = syncedRecords;
  }, [syncedRecords]);

  useEffect(() => {
    scriptUrlRef.current = scriptUrl;
  }, [scriptUrl]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (tone: ToastNotification['tone'], message: string) => {
      const id = generateClientId();
      setToasts((prev) => [...prev.slice(-2), { id, tone, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const enqueueRecord = useCallback((record: UmkmRecord) => {
    const nextPending = [...pendingQueueRef.current, record];
    pendingQueueRef.current = nextPending;
    setPendingQueue(nextPending);
    savePendingQueue(nextPending);
  }, []);

  const addSyncedRecord = useCallback((record: UmkmRecord) => {
    const nextSynced = [record, ...syncedRecordsRef.current];
    syncedRecordsRef.current = nextSynced;
    setSyncedRecords(nextSynced);
    saveSyncedRecords(nextSynced);
  }, []);

  // Sequential Auto-Sync Engine (500ms interval, single-flight guarded)
  const syncPendingQueue = useCallback(
    async (triggeredManually = false) => {
      if (isSyncingRef.current) {
        return;
      }

      const currentQueue = [...pendingQueueRef.current];
      if (currentQueue.length === 0) {
        return;
      }

      if (!navigator.onLine) {
        if (triggeredManually) {
          addToast(
            'warning',
            'Perangkat sedang offline. Sinkronisasi akan berjalan otomatis saat sinyal kembali.'
          );
        }
        return;
      }

      const currentUrl = scriptUrlRef.current;
      if (!isValidScriptUrl(currentUrl)) {
        if (triggeredManually) {
          addToast(
            'warning',
            'URL Google Apps Script belum diatur. Silakan isi URL di menu Pengaturan terlebih dahulu.'
          );
          setIsSettingsOpen(true);
        }
        return;
      }

      isSyncingRef.current = true;
      setIsSyncing(true);

      let syncedCount = 0;
      let failedCount = 0;

      try {
        for (let i = 0; i < currentQueue.length; i++) {
          const item = currentQueue[i];

          if (!navigator.onLine) {
            failedCount += currentQueue.length - i;
            break;
          }

          try {
            await sendRecordToSpreadsheet(currentUrl, item);

            // Immediately remove from umkm_pending_queue and move to umkm_synced_records
            const nextPending = pendingQueueRef.current.filter(
              (q) => q.clientId !== item.clientId
            );
            pendingQueueRef.current = nextPending;
            setPendingQueue(nextPending);
            savePendingQueue(nextPending);

            const nextSynced = [item, ...syncedRecordsRef.current];
            syncedRecordsRef.current = nextSynced;
            setSyncedRecords(nextSynced);
            saveSyncedRecords(nextSynced);

            syncedCount += 1;
          } catch {
            failedCount += 1;
          }

          // 500ms spacing between requests to respect Google Apps Script rate limits
          if (i < currentQueue.length - 1) {
            await delay(SYNC_ITEM_DELAY_MS);
          }
        }
      } finally {
        isSyncingRef.current = false;
        setIsSyncing(false);
      }

      if (syncedCount > 0 && failedCount === 0) {
        addToast(
          'success',
          `Berhasil menyinkronkan ${syncedCount} data ke Spreadsheet`
        );
      } else if (syncedCount > 0 && failedCount > 0) {
        addToast(
          'info',
          `Berhasil menyinkronkan ${syncedCount} data. ${failedCount} data masih menunggu sinyal stabil.`
        );
      } else if (failedCount > 0 && triggeredManually) {
        addToast(
          'warning',
          'Sinyal tidak stabil atau server tidak merespons. Data tetap aman di antrean perangkat.'
        );
      }
    },
    [addToast]
  );

  // Run auto-sync on initial mount and whenever device regains connectivity
  useEffect(() => {
    const handleOnlineSync = () => {
      void syncPendingQueue(false);
    };

    window.addEventListener('online', handleOnlineSync);

    if (navigator.onLine && pendingQueueRef.current.length > 0) {
      void syncPendingQueue(false);
    }

    return () => {
      window.removeEventListener('online', handleOnlineSync);
    };
  }, [syncPendingQueue]);

  // Form submit handler following Online / Offline / Unstable / Unconfigured flows
  const handleSubmitRecord = useCallback(
    async (record: UmkmRecord) => {
      setIsSubmitting(true);

      try {
        const currentlyOnline = navigator.onLine;
        const currentUrl = scriptUrlRef.current;
        const hasValidUrl = isValidScriptUrl(currentUrl);

        // Offline branch: save immediately to umkm_pending_queue without waiting for fetch
        if (!currentlyOnline) {
          enqueueRecord(record);
          setSubmitModal({ kind: 'offline', record });
          return;
        }

        // Online, but Apps Script URL is still default placeholder
        if (!hasValidUrl) {
          enqueueRecord(record);
          setSubmitModal({ kind: 'unconfigured', record });
          return;
        }

        // Online with valid Apps Script URL: send with 10s AbortController timeout
        try {
          await sendRecordToSpreadsheet(currentUrl, record);
          addSyncedRecord(record);
          setSubmitModal({ kind: 'synced', record });
        } catch {
          // Timeout or unstable network: safely save into offline queue
          enqueueRecord(record);
          setSubmitModal({ kind: 'unstable', record });
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [addSyncedRecord, enqueueRecord]
  );

  const handleSaveScriptUrl = useCallback(
    (nextUrl: string) => {
      setScriptUrl(nextUrl);
      scriptUrlRef.current = nextUrl;
      saveScriptUrl(nextUrl);
      setIsSettingsOpen(false);

      if (isValidScriptUrl(nextUrl)) {
        addToast('success', 'URL Google Apps Script berhasil disimpan.');
        if (navigator.onLine && pendingQueueRef.current.length > 0) {
          void syncPendingQueue(false);
        }
      } else {
        addToast('info', 'URL Google Apps Script dikembalikan ke default.');
      }
    },
    [addToast, syncPendingQueue]
  );

  const handleDeletePendingItem = useCallback(
    (clientId: string) => {
      const nextPending = pendingQueueRef.current.filter(
        (item) => item.clientId !== clientId
      );
      pendingQueueRef.current = nextPending;
      setPendingQueue(nextPending);
      savePendingQueue(nextPending);
      addToast('info', 'Data dihapus dari antrean lokal.');
    },
    [addToast]
  );

  const handleExportCsv = useCallback(() => {
    const exportedCount = exportAllRecordsToCsv(
      pendingQueueRef.current,
      syncedRecordsRef.current
    );
    if (exportedCount > 0) {
      addToast(
        'success',
        `Berhasil mengunduh backup CSV berisi ${exportedCount} data pelaku usaha.`
      );
    } else {
      addToast('info', 'Belum ada data lokal untuk diekspor.');
    }
  }, [addToast]);

  const handleInstallAction = useCallback(async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        addToast(
          'success',
          'Aplikasi berhasil dipasang di layar utama perangkat.'
        );
      }
    } else {
      // For iOS Safari or browsers without prompt yet, open Settings install guide
      setIsSettingsOpen(true);
    }
  }, [addToast, install, isInstallable]);

  const totalDirectoryCount = syncedRecords.length + pendingQueue.length;
  const isScriptConfigured = isValidScriptUrl(scriptUrl);

  const navItems: Array<{
    id: TabId;
    label: string;
    mobileLabel: string;
    icon: typeof ClipboardList;
    count?: number;
    highlightCount?: boolean;
  }> = [
    {
      id: 'pendaftaran',
      label: 'Pendaftaran Usaha',
      mobileLabel: 'Pendaftaran',
      icon: ClipboardList,
    },
    {
      id: 'direktori',
      label: 'Direktori Peserta',
      mobileLabel: 'Direktori',
      icon: Store,
      count: totalDirectoryCount,
    },
    {
      id: 'antrean',
      label: 'Antrean Offline',
      mobileLabel: 'Antrean',
      icon: CloudUpload,
      count: pendingQueue.length,
      highlightCount: pendingQueue.length > 0,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        isOnline={isOnline}
        isSyncing={isSyncing}
        pendingCount={pendingQueue.length}
        isScriptConfigured={isScriptConfigured}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onSyncNow={() => void syncPendingQueue(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onInstallClick={() => void handleInstallAction()}
      />

      {/* Desktop / Tablet Segmented Tab Navigation */}
      <div className="hidden md:block bg-white border-b border-slate-200">
        <nav
          aria-label="Navigasi Utama"
          className="max-w-5xl mx-auto px-6 flex items-center gap-2"
        >
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#C8102E]'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      tab.highlightCount
                        ? 'text-amber-700'
                        : isActive
                          ? 'text-[#C8102E]'
                          : 'text-slate-400'
                    }`}
                  >
                    ({tab.count})
                  </span>
                )}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#C8102E] rounded-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content Area (Extra bottom padding on mobile for fixed thumb tab bar) */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 md:pb-12">
        {activeTab === 'pendaftaran' && (
          <RegistrationForm
            isOnline={isOnline}
            isSubmitting={isSubmitting}
            totalSynced={syncedRecords.length}
            totalPending={pendingQueue.length}
            onSubmitRecord={handleSubmitRecord}
          />
        )}

        {activeTab === 'direktori' && (
          <DirectoryTab
            syncedRecords={syncedRecords}
            pendingQueue={pendingQueue}
            onGoToRegister={() => setActiveTab('pendaftaran')}
          />
        )}

        {activeTab === 'antrean' && (
          <OfflineQueueTab
            pendingQueue={pendingQueue}
            syncedCount={syncedRecords.length}
            isOnline={isOnline}
            isSyncing={isSyncing}
            onSyncAll={() => void syncPendingQueue(true)}
            onExportCsv={handleExportCsv}
            onDeletePendingItem={handleDeletePendingItem}
          />
        )}
      </main>

      {/* Quiet Footer (Desktop) */}
      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            Direktori Pelaku Usaha · Gebyar Semarak Merah Putih Kabupaten Bengkulu Tengah
          </span>
          <span>Mendukung Mode Online, Offline &amp; Blankspot Total</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation Bar (≤ 10% viewport height) */}
      <nav
        aria-label="Navigasi Bawah"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-3 h-16">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[48px] transition-colors cursor-pointer ${
                  isActive ? 'text-[#C8102E]' : 'text-slate-500'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 2} />
                  {tab.highlightCount && (
                    <span className="absolute -top-1.5 -right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {tab.count}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold tracking-tight leading-none whitespace-nowrap">
                  {tab.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Toasts */}
      <SubmitResultModal
        modalState={submitModal}
        onClose={() => setSubmitModal(null)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        scriptUrl={scriptUrl}
        isSwActive={isSwActive}
        isNativeApp={isNativeApp}
        isOnline={isOnline}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onClose={() => setIsSettingsOpen(false)}
        onSaveScriptUrl={handleSaveScriptUrl}
        onInstallPwa={handleInstallAction}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
