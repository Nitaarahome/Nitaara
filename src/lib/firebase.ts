import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { Product, ProductCategory, UpiSettings } from '../data/catalog';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const PRIMARY_OWNER_EMAIL = 'pranitapriyali@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function sanitizeFirestoreId(raw: string, fallback = 'item'): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return cleaned || `${fallback}-${Date.now().toString(36)}`;
}

export function categoryDocId(name: string): string {
  return `cat-${sanitizeFirestoreId(name.toLowerCase(), 'category').slice(0, 110)}`;
}

function clampStr(val: string | undefined, max: number, fallback = ''): string {
  const trimmed = (val ?? '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, max);
}

function sanitizeProductPayload(product: Product, uid: string) {
  const safeId = sanitizeFirestoreId(product.id, 'nt-piece');
  const safeVariants = (product.variants.length > 0
    ? product.variants
    : [
        {
          id: `${safeId}-v1`,
          name: 'Natural Finish',
          swatchHex: '#C9C0B1',
          priceDelta: 0,
        },
      ]
  )
    .slice(0, 10)
    .map((v, idx) => ({
      id: sanitizeFirestoreId(v.id || `${safeId}-v${idx + 1}`, `${safeId}-v${idx + 1}`),
      name: clampStr(v.name, 100, 'Natural Finish'),
      swatchHex: /^#[0-9A-Fa-f]{3,8}$/.test(v.swatchHex) ? v.swatchHex : '#C9C0B1',
      priceDelta: Number.isFinite(v.priceDelta) ? Math.round(v.priceDelta) : 0,
    }));

  const safeImageUrl = product.imageUrl?.trim();

  return {
    id: safeId,
    slug: clampStr(product.slug || safeId, 160, safeId),
    name: clampStr(product.name, 140, 'Untitled Piece'),
    category: clampStr(product.category, 80, 'Objects & Textiles'),
    material: clampStr(product.material, 140, 'Natural Material'),
    price: Math.max(1, Math.min(10000000, Math.round(product.price || 1))),
    inStock: Boolean(product.inStock),
    availability: product.availability === 'Limited Run' ? 'Limited Run' : 'In Stock',
    dimensions: clampStr(product.dimensions, 120, 'Standard Studio Size'),
    weight: clampStr(product.weight, 60, '1.5 kg'),
    room: clampStr(product.room, 100, 'Living Room'),
    ...(safeImageUrl && safeImageUrl.length <= 350000 ? { imageUrl: safeImageUrl } : {}),
    ...(product.svgStudioId ? { svgStudioId: clampStr(product.svgStudioId, 60) } : {}),
    description: clampStr(product.description, 1500, 'Architectural home decor object.'),
    craftNotes: clampStr(product.craftNotes, 1500, 'Hand-finished in small studio batches.'),
    careInstructions: clampStr(product.careInstructions, 1500, 'Wipe gently with a dry soft cloth.'),
    variants: safeVariants,
    updatedBy: uid,
  };
}

export async function signInAdminWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === PRIMARY_OWNER_EMAIL) return true;
  const adminPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, adminPath);
  }
}

export function subscribeToProducts(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'products';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Product[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          slug: String(data.slug || d.id),
          name: String(data.name || ''),
          category: String(data.category || 'Objects & Textiles'),
          material: String(data.material || ''),
          price: Number(data.price || 0),
          inStock: Boolean(data.inStock),
          availability: data.availability === 'Limited Run' ? 'Limited Run' : 'In Stock',
          dimensions: String(data.dimensions || ''),
          weight: String(data.weight || ''),
          room: String(data.room || ''),
          imageUrl: typeof data.imageUrl === 'string' && data.imageUrl ? data.imageUrl : undefined,
          svgStudioId: data.svgStudioId === 'nocturne-sconce' ? 'nocturne-sconce' : undefined,
          description: String(data.description || ''),
          craftNotes: String(data.craftNotes || ''),
          careInstructions: String(data.careInstructions || ''),
          variants: Array.isArray(data.variants) ? data.variants : [],
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    },
  );
}

export function subscribeToCategories(
  onData: (categories: ProductCategory[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'categories';
  const q = query(collection(db, path), orderBy('order', 'asc'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const names = snapshot.docs
        .map((d) => String(d.data().name || '').trim())
        .filter((name) => name.length > 0);
      onData(names);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    },
  );
}

export function subscribeToStoreSettings(
  onData: (settings: UpiSettings | null) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'settings/store';
  return onSnapshot(
    doc(db, 'settings', 'store'),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data();
      onData({
        upiId: String(data.upiId || 'nitaara@upi'),
        payeeName: String(data.payeeName || 'nitaara Home Atelier'),
        currencySymbol: data.currencySymbol === '$' ? '$' : '₹',
        whatsappNumber: String(data.whatsappNumber || '919876543210'),
        instagramUrl:
          typeof data.instagramUrl === 'string' ? normalizeInstagramUrl(data.instagramUrl) : '',
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    },
  );
}

export async function saveProductToCloud(product: Product): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in as store owner first.');
  const safe = sanitizeProductPayload(product, uid);
  const path = `products/${safe.id}`;
  const ref = doc(db, 'products', safe.id);

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ...safe,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { id: _ignoreId, ...updatable } = safe;
      await updateDoc(ref, {
        ...updatable,
        ...(safe.imageUrl ? { imageUrl: safe.imageUrl } : { imageUrl: deleteField() }),
        ...(safe.svgStudioId ? { svgStudioId: safe.svgStudioId } : { svgStudioId: deleteField() }),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleProductStockInCloud(product: Product): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in as store owner first.');
  const safeId = sanitizeFirestoreId(product.id, 'nt-piece');
  const path = `products/${safeId}`;
  const ref = doc(db, 'products', safeId);

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await saveProductToCloud({ ...product, inStock: !product.inStock });
      return;
    }
    await updateDoc(ref, {
      inStock: !product.inStock,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductFromCloud(productId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in as store owner first.');
  const safeId = sanitizeFirestoreId(productId, 'nt-piece');
  const path = `products/${safeId}`;
  try {
    await deleteDoc(doc(db, 'products', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addCategoryToCloud(name: string, order: number): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in as store owner first.');
  const docId = categoryDocId(name);
  const path = `categories/${docId}`;
  const ref = doc(db, 'categories', docId);
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        name: clampStr(name, 80, 'Category'),
        order: Math.max(0, Math.min(10000, Math.round(order))),
        updatedBy: uid,
      });
    } else {
      await setDoc(ref, {
        name: clampStr(name, 80, 'Category'),
        order: Math.max(0, Math.min(10000, Math.round(order))),
        createdAt: serverTimestamp(),
        updatedBy: uid,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCategoryFromCloud(
  name: string,
  fallbackCategory: string,
  productsToMove: Product[],
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in as store owner first.');
  const docId = categoryDocId(name);
  const path = `categories/${docId}`;
  try {
    const existingProducts = await getDocs(query(collection(db, 'products'), limit(100)));
    const existingIds = new Set(existingProducts.docs.map((d) => d.id));
    const batch = writeBatch(db);
    batch.delete(doc(db, 'categories', docId));
    for (const prod of productsToMove) {
      const safeId = sanitizeFirestoreId(prod.id, 'nt-piece');
      if (existingIds.has(safeId)) {
        batch.update(doc(db, 'products', safeId), {
          category: clampStr(fallbackCategory, 80, 'Objects & Textiles'),
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function normalizeInstagramUrl(raw?: string): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';
  if (/^@[a-zA-Z0-9._]{1,60}$/.test(trimmed)) {
    return `https://instagram.com/${trimmed.slice(1)}`;
  }
  const withScheme = /^(https?:)?\/\//i.test(trimmed)
    ? trimmed
    : trimmed.includes('.')
    ? `https://${trimmed}`
    : `https://instagram.com/${trimmed.replace(/^@+/, '')}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, 300);
    }
  } catch {
    // Ignore malformed URLs
  }
  return '';
}

export async function saveStoreSettingsToCloud(settings: UpiSettings): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in as store owner first.');
  const path = 'settings/store';
  const ref = doc(db, 'settings', 'store');
  const normalizedIg = normalizeInstagramUrl(settings.instagramUrl);
  const payload = {
    upiId: clampStr(settings.upiId, 100, 'nitaara@upi'),
    payeeName: clampStr(settings.payeeName, 120, 'nitaara Home Atelier'),
    currencySymbol: settings.currencySymbol === '$' ? '$' : '₹',
    whatsappNumber: clampStr(settings.whatsappNumber.replace(/[^\d]/g, ''), 20, '919876543210'),
    instagramUrl: normalizedIg,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishCatalogSnapshotToCloud(
  productsToPublish: Product[],
  categoriesToPublish: ProductCategory[],
  settingsToPublish: UpiSettings,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('You must sign in as store owner first.');
  try {
    const [existingProducts, existingCategories] = await Promise.all([
      getDocs(query(collection(db, 'products'), limit(100))),
      getDocs(query(collection(db, 'categories'), limit(50))),
    ]);
    const existingProductIds = new Set(existingProducts.docs.map((d) => d.id));
    const existingCategoryIds = new Set(existingCategories.docs.map((d) => d.id));
    const batch = writeBatch(db);

    const publishIds = new Set(productsToPublish.map((p) => sanitizeFirestoreId(p.id, 'nt-piece')));
    for (const docSnap of existingProducts.docs) {
      if (!publishIds.has(docSnap.id)) {
        batch.delete(docSnap.ref);
      }
    }

    for (const prod of productsToPublish) {
      const safe = sanitizeProductPayload(prod, uid);
      const ref = doc(db, 'products', safe.id);
      if (existingProductIds.has(safe.id)) {
        const { id: _ignoreId, ...updatable } = safe;
        batch.update(ref, {
          ...updatable,
          ...(safe.imageUrl ? { imageUrl: safe.imageUrl } : { imageUrl: deleteField() }),
          ...(safe.svgStudioId ? { svgStudioId: safe.svgStudioId } : { svgStudioId: deleteField() }),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, {
          ...safe,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    const targetCategoryIds = new Set(categoriesToPublish.map((c) => categoryDocId(c)));
    for (const catSnap of existingCategories.docs) {
      if (!targetCategoryIds.has(catSnap.id)) {
        batch.delete(catSnap.ref);
      }
    }

    categoriesToPublish.forEach((catName, idx) => {
      const catId = categoryDocId(catName);
      const ref = doc(db, 'categories', catId);
      if (existingCategoryIds.has(catId)) {
        batch.update(ref, {
          name: clampStr(catName, 80, 'Category'),
          order: idx,
          updatedBy: uid,
        });
      } else {
        batch.set(ref, {
          name: clampStr(catName, 80, 'Category'),
          order: idx,
          createdAt: serverTimestamp(),
          updatedBy: uid,
        });
      }
    });

    batch.set(doc(db, 'settings', 'store'), {
      upiId: clampStr(settingsToPublish.upiId, 100, 'nitaara@upi'),
      payeeName: clampStr(settingsToPublish.payeeName, 120, 'nitaara Home Atelier'),
      currencySymbol: settingsToPublish.currencySymbol === '$' ? '$' : '₹',
      whatsappNumber: clampStr(settingsToPublish.whatsappNumber.replace(/[^\d]/g, ''), 20, '919876543210'),
      instagramUrl: normalizeInstagramUrl(settingsToPublish.instagramUrl),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}
