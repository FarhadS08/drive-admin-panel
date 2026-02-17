/**
 * Firebase/Firestore mock for testing API routes.
 *
 * Each test can populate `firestoreData` before calling a route handler.
 * The mock simulates `collection`, `query`, `where`, `getDocs`, `doc`,
 * `getDoc`, `setDoc`, `deleteDoc`, `addDoc`, `updateDoc`, `writeBatch`,
 * `runTransaction`, and `serverTimestamp`.
 */

// In-memory Firestore data: { [collectionName]: { [docId]: { ...fields } } }
export let firestoreData = {};

export function resetFirestore(initial = {}) {
  firestoreData = JSON.parse(JSON.stringify(initial));
}

// ---- helpers ----

function collectionRef(collectionPath) {
  return { _path: collectionPath, _type: 'collection' };
}

function docRef(collectionPath, docId) {
  return { _path: collectionPath, _id: docId, _type: 'doc', id: docId };
}

function docSnapshot(collectionPath, docId) {
  const col = firestoreData[collectionPath] || {};
  const data = col[docId];
  return {
    exists: () => !!data,
    id: docId,
    data: () => (data ? { ...data } : undefined),
  };
}

// ---- Firestore API mocks ----

export function collection(_db, path) {
  return collectionRef(path);
}

// `doc` can be called as doc(db, col, id) or doc(collectionRef, id) or doc(db, col) for auto-id
export function doc(...args) {
  if (args.length === 3) {
    // doc(db, collectionPath, docId)
    return docRef(args[1], args[2]);
  }
  if (args.length === 2 && typeof args[1] === 'string' && args[0]?._type === 'collection') {
    // doc(collectionRef, docId)
    return docRef(args[0]._path, args[1]);
  }
  if (args.length === 1 && args[0]?._type === 'collection') {
    // doc(collectionRef) – auto-ID
    const id = `auto_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    return docRef(args[0]._path, id);
  }
  // fallback: doc(db, collectionPath) – shouldn't normally happen for reads
  return docRef(args[1], '__unknown__');
}

export function query(colRef, ...filters) {
  return { _type: 'query', _path: colRef._path, _filters: filters };
}

export function where(field, op, value) {
  return { _type: 'where', field, op, value };
}

function matchesFilter(docData, filter) {
  const val = docData[filter.field];
  switch (filter.op) {
    case '==':
      return val === filter.value;
    case '!=':
      return val !== filter.value;
    case 'in':
      return Array.isArray(filter.value) && filter.value.includes(val);
    default:
      return true;
  }
}

export async function getDocs(queryOrCol) {
  const path = queryOrCol._path;
  const col = firestoreData[path] || {};
  const filters = queryOrCol._filters || [];

  const docs = Object.entries(col)
    .filter(([, data]) => filters.every((f) => matchesFilter(data, f)))
    .map(([id, data]) => ({
      id,
      data: () => ({ ...data }),
      exists: () => true,
    }));

  return {
    empty: docs.length === 0,
    docs,
    size: docs.length,
  };
}

export async function getDoc(ref) {
  return docSnapshot(ref._path, ref._id);
}

export async function setDoc(ref, data, options) {
  if (!firestoreData[ref._path]) firestoreData[ref._path] = {};
  if (options?.merge) {
    firestoreData[ref._path][ref._id] = {
      ...(firestoreData[ref._path][ref._id] || {}),
      ...data,
    };
  } else {
    firestoreData[ref._path][ref._id] = { ...data };
  }
}

export async function deleteDoc(ref) {
  if (firestoreData[ref._path]) {
    delete firestoreData[ref._path][ref._id];
  }
}

export async function addDoc(colRef, data) {
  const id = `auto_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  if (!firestoreData[colRef._path]) firestoreData[colRef._path] = {};
  firestoreData[colRef._path][id] = { ...data };
  return { id };
}

export async function updateDoc(ref, data) {
  if (!firestoreData[ref._path]) firestoreData[ref._path] = {};
  firestoreData[ref._path][ref._id] = {
    ...(firestoreData[ref._path][ref._id] || {}),
    ...data,
  };
}

export function serverTimestamp() {
  return { _type: 'serverTimestamp', toDate: () => new Date() };
}

export function writeBatch(_db) {
  const ops = [];
  return {
    set(ref, data, options) {
      ops.push({ type: 'set', ref, data, options });
    },
    update(ref, data) {
      ops.push({ type: 'update', ref, data });
    },
    delete(ref) {
      ops.push({ type: 'delete', ref });
    },
    async commit() {
      for (const op of ops) {
        if (op.type === 'set') await setDoc(op.ref, op.data, op.options);
        else if (op.type === 'update') await updateDoc(op.ref, op.data);
        else if (op.type === 'delete') await deleteDoc(op.ref);
      }
    },
  };
}

export async function runTransaction(_db, updateFn) {
  // Simplified: run with a transaction-like object that delegates to helpers
  const txn = {
    async get(ref) {
      return docSnapshot(ref._path, ref._id);
    },
    set(ref, data, options) {
      // Synchronous accumulation, applied immediately for simplicity
      if (!firestoreData[ref._path]) firestoreData[ref._path] = {};
      if (options?.merge) {
        firestoreData[ref._path][ref._id] = {
          ...(firestoreData[ref._path][ref._id] || {}),
          ...data,
        };
      } else {
        firestoreData[ref._path][ref._id] = { ...data };
      }
    },
    update(ref, data) {
      if (!firestoreData[ref._path]) firestoreData[ref._path] = {};
      firestoreData[ref._path][ref._id] = {
        ...(firestoreData[ref._path][ref._id] || {}),
        ...data,
      };
    },
  };
  await updateFn(txn);
}

// The `db` export that route files import
export const db = { _type: 'mockFirestore' };
