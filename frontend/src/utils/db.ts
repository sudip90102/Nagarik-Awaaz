import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';

interface NagarikDB extends DBSchema {
  offlineReports: {
    key: string;
    value: {
      id: string;
      categoryId: string;
      categoryName: string;
      description: string;
      photo: File;
      location: { lat: number; lng: number } | null;
      phone: string;
      timestamp: number;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<NagarikDB>>;

export const initDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<NagarikDB>('nagarik-awaaz-db', 1, {
      upgrade(db) {
        db.createObjectStore('offlineReports', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
};

export const saveOfflineReport = async (report: NagarikDB['offlineReports']['value']) => {
  const db = await initDB();
  await db.put('offlineReports', report);
};

export const getOfflineReports = async () => {
  const db = await initDB();
  return db.getAll('offlineReports');
};

export const deleteOfflineReport = async (id: string) => {
  const db = await initDB();
  await db.delete('offlineReports', id);
};
