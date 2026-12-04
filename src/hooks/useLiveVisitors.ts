import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';

export interface OnlineVisitor {
  sessionId: string;
  label: string;
  department: string;
  lastSeenMs: number;
  isCurrentUser: boolean;
}

interface UseLiveVisitorsResult {
  onlineUsers: OnlineVisitor[];
  onlineCount: number;
  totalVisits: number | null;
  displayLabel: string;
  updateDisplayLabel: (nextLabel: string) => void;
  isConnected: boolean;
}

const SESSION_STORAGE_ID_KEY = 'baust_live_session_id_v1';
const VISIT_RECORDED_KEY = 'baust_live_visit_recorded_v1';
const DISPLAY_LABEL_KEY = 'baust_live_display_label_v1';
const HEARTBEAT_INTERVAL_MS = 25_000;
const ACTIVE_WINDOW_MS = 90_000;

function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_STORAGE_ID_KEY);
    if (existing && /^[a-zA-Z0-9_\-]+$/.test(existing)) {
      return existing;
    }
    const randomPart =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : Math.random().toString(36).slice(2, 14);
    const created = `s_${Date.now().toString(36)}_${randomPart}`;
    sessionStorage.setItem(SESSION_STORAGE_ID_KEY, created);
    return created;
  } catch {
    return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function sanitizeLabel(raw: string, fallbackDept: string): string {
  const trimmed = raw.trim().slice(0, 40);
  if (trimmed.length > 0) return trimmed;
  return `${fallbackDept} Visitor`;
}

function sanitizeDept(raw: string): string {
  const trimmed = raw.trim().slice(0, 12);
  if (trimmed.length >= 2) return trimmed;
  return 'BAUST';
}

export function useLiveVisitors(departmentShort: string): UseLiveVisitorsResult {
  const sessionId = useMemo(() => getOrCreateSessionId(), []);
  const safeDept = useMemo(() => sanitizeDept(departmentShort), [departmentShort]);

  const [displayLabel, setDisplayLabel] = useState<string>(() => {
    try {
      return localStorage.getItem(DISPLAY_LABEL_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const [onlineUsers, setOnlineUsers] = useState<OnlineVisitor[]>([]);
  const [totalVisits, setTotalVisits] = useState<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const createdRef = useRef(false);
  const latestLabelRef = useRef(displayLabel);
  const latestDeptRef = useRef(safeDept);
  latestLabelRef.current = displayLabel;
  latestDeptRef.current = safeDept;

  const updateDisplayLabel = useCallback((nextLabel: string) => {
    const cleaned = nextLabel.slice(0, 40);
    setDisplayLabel(cleaned);
    try {
      localStorage.setItem(DISPLAY_LABEL_KEY, cleaned);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // 1. Record visit once per browser session and listen to global visitor count
  useEffect(() => {
    const statsRef = doc(db, 'site_stats', 'global');

    const recordVisitIfNeeded = async () => {
      try {
        const alreadyCounted = sessionStorage.getItem(VISIT_RECORDED_KEY) === '1';
        if (alreadyCounted) return;

        await runTransaction(db, async (transaction) => {
          const snap = await transaction.get(statsRef);
          if (!snap.exists()) {
            transaction.set(statsRef, {
              totalVisits: 1,
              updatedAt: serverTimestamp(),
            });
          } else {
            const currentCount = Number(snap.data()?.totalVisits ?? 0);
            transaction.update(statsRef, {
              totalVisits: currentCount + 1,
              updatedAt: serverTimestamp(),
            });
          }
        });

        sessionStorage.setItem(VISIT_RECORDED_KEY, '1');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'site_stats/global');
      }
    };

    void recordVisitIfNeeded();

    const unsubscribeStats = onSnapshot(
      statsRef,
      (snap) => {
        if (snap.exists()) {
          const val = snap.data()?.totalVisits;
          if (typeof val === 'number') {
            setTotalVisits(val);
            setIsConnected(true);
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'site_stats/global');
      },
    );

    return () => unsubscribeStats();
  }, []);

  // 2. Maintain real-time presence session heartbeat and listen to active users
  useEffect(() => {
    const presenceDocRef = doc(db, 'presence', sessionId);
    let cancelled = false;

    const upsertPresence = async (active: boolean) => {
      const label = sanitizeLabel(latestLabelRef.current, latestDeptRef.current);
      const dept = latestDeptRef.current;

      try {
        if (!createdRef.current) {
          const existingSnap = await getDoc(presenceDocRef);
          if (existingSnap.exists()) {
            await updateDoc(presenceDocRef, {
              label,
              department: dept,
              active,
              lastSeen: serverTimestamp(),
            });
          } else {
            await setDoc(presenceDocRef, {
              sessionId,
              label,
              department: dept,
              active,
              createdAt: serverTimestamp(),
              lastSeen: serverTimestamp(),
            });
          }
          createdRef.current = true;
        } else {
          await updateDoc(presenceDocRef, {
            label,
            department: dept,
            active,
            lastSeen: serverTimestamp(),
          });
        }
        if (!cancelled) {
          setIsConnected(true);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `presence/${sessionId}`);
      }
    };

    void upsertPresence(true);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== 'hidden') {
        void upsertPresence(true);
      }
    }, HEARTBEAT_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void upsertPresence(true);
      }
    };

    const handlePageHide = () => {
      if (!createdRef.current) return;
      void updateDoc(presenceDocRef, {
        label: sanitizeLabel(latestLabelRef.current, latestDeptRef.current),
        department: latestDeptRef.current,
        active: false,
        lastSeen: serverTimestamp(),
      }).catch(() => {
        // Ignore network errors during unload
      });
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    const presenceQuery = query(
      collection(db, 'presence'),
      where('active', '==', true),
      limit(50),
    );

    const unsubscribePresence = onSnapshot(
      presenceQuery,
      (snapshot) => {
        const now = Date.now();
        const activeList: OnlineVisitor[] = [];
        snapshot.forEach((docSnap) => {
          const raw = docSnap.data();
          if (raw.active !== true) return;
          const ts = raw.lastSeen instanceof Timestamp ? raw.lastSeen.toMillis() : now;
          if (now - ts > ACTIVE_WINDOW_MS + 15_000) return;
          activeList.push({
            sessionId: String(raw.sessionId || docSnap.id),
            label: String(raw.label || 'BAUST Visitor'),
            department: String(raw.department || 'BAUST'),
            lastSeenMs: ts,
            isCurrentUser: docSnap.id === sessionId,
          });
        });

        // Sort current user first, then most recently active
        activeList.sort((a, b) => {
          if (a.isCurrentUser) return -1;
          if (b.isCurrentUser) return 1;
          return b.lastSeenMs - a.lastSeenMs;
        });

        setOnlineUsers(activeList);
        setIsConnected(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'presence');
      },
    );

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      unsubscribePresence();
      handlePageHide();
    };
  }, [sessionId]);

  // Immediately update presence doc when user changes their department or display name
  useEffect(() => {
    if (!createdRef.current) return;
    const presenceDocRef = doc(db, 'presence', sessionId);
    void updateDoc(presenceDocRef, {
      label: sanitizeLabel(displayLabel, safeDept),
      department: safeDept,
      active: true,
      lastSeen: serverTimestamp(),
    }).catch(() => {
      // Ignore transient error; heartbeat will sync
    });
  }, [displayLabel, safeDept, sessionId]);

  return {
    onlineUsers,
    onlineCount: onlineUsers.length,
    totalVisits,
    displayLabel,
    updateDisplayLabel,
    isConnected,
  };
}
