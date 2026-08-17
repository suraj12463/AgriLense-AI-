/**
 * AgroLens Local Caching Layer
 * High-performance, zero-dependency IndexedDB Wrapper for Offline-First Capability.
 * Stores critical market price projections and plant disease diagnostic history.
 */

const DB_NAME = 'AgroLensDB';
const DB_VERSION = 2;

export interface CachedMarketPrice {
  key: string; // "crop:location:language"
  crop: string;
  location: string;
  language: string;
  trends: Array<{ month: string; price: number }>;
  sources: Array<{ title: string; uri: string }>;
  timestamp: number;
}

export interface CachedDiseaseScan {
  id: string; // Unique timestamp or ID
  timestamp: number;
  image?: string; // Base64 image
  userDescription?: string;
  diagnosis: string;
  confidence: number;
  symptoms: string[];
  treatment: string[];
  preventativeMeasures?: string[];
  isOfflineResult: boolean;
  matchedKeywords?: string[];
  offlineMatchScore?: number;
  keywordFrequencies?: { word: string; count: number }[];
  keywordExplanation?: string;
  alternativeMatches?: { diagnosis: string; score: number }[];
}

class AgroLensDatabase {
  private db: IDBDatabase | null = null;

  private initDB(): Promise<IDBDatabase> {
    if (this.db) return Promise.resolve(this.db);

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
        const db = request.result;
        
        // Store for caching Gemini market prediction requests
        if (!db.objectStoreNames.contains('market_prices')) {
          db.createObjectStore('market_prices', { keyPath: 'key' });
        }

        // Store for keeping history of plant disease scans (online or offline)
        if (!db.objectStoreNames.contains('disease_scans')) {
          db.createObjectStore('disease_scans', { keyPath: 'id' });
        }
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(request.result);
      };

      request.onerror = () => {
        console.error("IndexedDB open failed:", request.error);
        reject(request.error);
      };
    });
  }

  // --- Market Prices Store Operations ---
  
  public async getCachedMarketPrice(crop: string, location: string, language: string): Promise<CachedMarketPrice | null> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction('market_prices', 'readonly');
        const store = transaction.objectStore('market_prices');
        const key = `${crop.toLowerCase().trim()}:${location.toLowerCase().trim()}:${language}`;
        const request = store.get(key);

        request.onsuccess = () => {
          resolve(request.result || null);
        };

        request.onerror = () => {
          reject(request.error);
        };
      });
    } catch (e) {
      console.error("Failed to fetch from market cache", e);
      return null;
    }
  }

  public async cacheMarketPrice(
    crop: string,
    location: string,
    language: string,
    trends: Array<{ month: string; price: number }>,
    sources: Array<{ title: string; uri: string }>
  ): Promise<void> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction('market_prices', 'readwrite');
        const store = transaction.objectStore('market_prices');
        const key = `${crop.toLowerCase().trim()}:${location.toLowerCase().trim()}:${language}`;
        
        const data: CachedMarketPrice = {
          key,
          crop,
          location,
          language,
          trends,
          sources,
          timestamp: Date.now()
        };

        const request = store.put(data);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error("Failed to save to market cache", e);
    }
  }

  // --- Disease Scans Store Operations ---

  public async getDiseaseScans(): Promise<CachedDiseaseScan[]> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction('disease_scans', 'readonly');
        const store = transaction.objectStore('disease_scans');
        const request = store.getAll();

        request.onsuccess = () => {
          const results = request.result || [];
          // Sort with most recent first
          results.sort((a, b) => b.timestamp - a.timestamp);
          resolve(results);
        };

        request.onerror = () => {
          reject(request.error);
        };
      });
    } catch (e) {
      console.error("Failed to retrieve disease scans from IndexedDB", e);
      return [];
    }
  }

  public async saveDiseaseScan(scan: Omit<CachedDiseaseScan, 'id' | 'timestamp'> & { id?: string; timestamp?: number }): Promise<CachedDiseaseScan> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction('disease_scans', 'readwrite');
        const store = transaction.objectStore('disease_scans');
        
        const finalScan: CachedDiseaseScan = {
          ...scan,
          id: scan.id || `scan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: scan.timestamp || Date.now()
        };

        const request = store.put(finalScan);

        request.onsuccess = () => {
          resolve(finalScan);
        };

        request.onerror = () => {
          reject(request.error);
        };
      });
    } catch (e) {
      console.error("Failed to store disease scan in IndexedDB", e);
      throw e;
    }
  }

  public async deleteDiseaseScan(id: string): Promise<void> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction('disease_scans', 'readwrite');
        const store = transaction.objectStore('disease_scans');
        const request = store.delete(id);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error("Failed to delete disease scan from cache", e);
    }
  }

  public async clearCache(): Promise<void> {
    try {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['market_prices', 'disease_scans'], 'readwrite');
        
        const marketStore = transaction.objectStore('market_prices');
        const scanStore = transaction.objectStore('disease_scans');
        
        marketStore.clear();
        scanStore.clear();

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
    } catch (e) {
      console.error("Failed to clear local database cache", e);
    }
  }
}

export const localDB = new AgroLensDatabase();
export const agroLensDB = localDB;
