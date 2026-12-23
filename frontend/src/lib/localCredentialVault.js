const DB_NAME = "gamma-private-vault";
const STORE_NAME = "records";
const KEY_ID = "device-key";
const RECORD_ID = "tastytrade-connection";

function openVault() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Browser vault is unavailable"));
  });
}

async function withStore(mode, callback) {
  const db = await openVault();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, mode);
      const result = callback(transaction.objectStore(STORE_NAME));
      transaction.oncomplete = () => resolve(result);
      transaction.onerror = () => reject(transaction.error || new Error("Browser vault operation failed"));
      transaction.onabort = () => reject(transaction.error || new Error("Browser vault operation aborted"));
    });
  } finally {
    db.close();
  }
}

async function encryptionKey() {
  const current = await withStore("readonly", (store) => store.get(KEY_ID));
  if (current?.result) return current.result;
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  await withStore("readwrite", (store) => store.put(key, KEY_ID));
  return key;
}

export async function saveLocalTastytradeCredentials(credentials) {
  const key = await encryptionKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(JSON.stringify(credentials));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data);
  await withStore("readwrite", (store) => store.put({ iv: [...iv], encrypted: [...new Uint8Array(encrypted)] }, RECORD_ID));
}

export async function loadLocalTastytradeCredentials() {
  const record = await withStore("readonly", (store) => store.get(RECORD_ID));
  if (!record?.result) return null;
  const key = await encryptionKey();
  const value = record.result;
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(value.iv) }, key, new Uint8Array(value.encrypted),
  );
  const parsed = JSON.parse(new TextDecoder().decode(decrypted));
  return typeof parsed?.client_id === "string" && typeof parsed?.client_secret === "string" && typeof parsed?.refresh_token === "string" ? parsed : null;
}

export async function clearLocalTastytradeCredentials() {
  await withStore("readwrite", (store) => store.delete(RECORD_ID));
}
