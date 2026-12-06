import { initializeApp, getApps } from 'firebase/app';
import {
  getDatabase,
  ref,
  set,
  get,
  update,
  remove,
  onValue,
  onDisconnect,
  serverTimestamp
} from 'firebase/database';

const STORAGE_FB_CONFIG_KEY = 'mochi_firebase_config_v1';
const LOCAL_ROOMS_PREFIX = 'mochi_local_room_';
const DEVICE_ID_STORAGE_KEY = 'mochi_device_id';

let firebaseApp = null;
let rtdb = null;
let activeMode = 'unconfigured'; // 'firebase' | 'local' | 'unconfigured'
let sessionWriteBlocked = false;

// Định danh duy nhất cho từng trình duyệt/thiết bị (điện thoại vs máy tính bảng)
export function getOrCreateDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (!id) {
      id = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(DEVICE_ID_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return `dev_mem_${Math.random().toString(36).slice(2, 10)}`;
  }
}

// Chặn toàn bộ thao tác ghi/auto-save lên Firebase khi thiết bị này bị thay thế bởi thiết bị khác
export function setSessionWriteBlocked(blocked) {
  sessionWriteBlocked = Boolean(blocked);
}

export function isSessionWriteBlocked() {
  return sessionWriteBlocked;
}

// Mã hóa / giải mã token đồng bộ nhanh ?joinSync=<base64url({ roomId, role, name })> hỗ trợ tiếng Việt UTF-8
export function encodeJoinSyncToken({ roomId, role, name }) {
  try {
    const payload = JSON.stringify({
      roomId: String(roomId || '').trim().toUpperCase(),
      role: role === 'player2' ? 'player2' : 'player1',
      name: String(name || '').trim()
    });
    const utf8 = unescape(encodeURIComponent(payload));
    return btoa(utf8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  } catch {
    return '';
  }
}

export function decodeJoinSyncToken(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    let b64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const jsonStr = decodeURIComponent(escape(atob(b64)));
    const parsed = JSON.parse(jsonStr);
    const roomId = String(parsed?.roomId || '').trim().toUpperCase();
    const rawRole = String(parsed?.role || '').trim();
    const role =
      rawRole === 'p2' || rawRole === 'player2'
        ? 'player2'
        : rawRole === 'p1' || rawRole === 'player1'
        ? 'player1'
        : null;
    const name = String(parsed?.name || '').trim();
    if (!roomId || !role) return null;
    return { roomId, role, name };
  } catch {
    return null;
  }
}

const localChannel =
  typeof window !== 'undefined' && 'BroadcastChannel' in window
    ? new BroadcastChannel('mochi_coop_local_channel')
    : null;

const localSubscribers = new Map();

if (localChannel) {
  localChannel.onmessage = (event) => {
    const { roomId, data } = event.data || {};
    if (roomId && localSubscribers.has(roomId)) {
      localSubscribers.get(roomId).forEach((cb) => cb(data));
    }
  };
}

// Cấu hình Firebase mặc định của dự án petgame-ee3e9
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDiVowc1HIkK1krv4wWSwsUb2-QaVNJAvY',
  authDomain: 'petgame-ee3e9.firebaseapp.com',
  databaseURL: 'https://petgame-ee3e9-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'petgame-ee3e9',
  storageBucket: 'petgame-ee3e9.firebasestorage.app',
  messagingSenderId: '307758124213',
  appId: '1:307758124213:web:06db0997e2187b553182fc'
};

// Đọc config từ .env, localStorage hoặc cấu hình mặc định petgame-ee3e9
export function getResolvedFirebaseConfig() {
  const envConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
  };

  if (envConfig.apiKey && envConfig.databaseURL) {
    return { config: envConfig, source: 'env' };
  }

  try {
    const raw = localStorage.getItem(STORAGE_FB_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.apiKey && parsed.databaseURL) {
        return { config: parsed, source: 'localStorage' };
      }
    }
  } catch {
    // ignore parse error
  }

  return { config: DEFAULT_FIREBASE_CONFIG, source: 'default' };
}

export function saveFirebaseConfigToLocal(configObj) {
  if (!configObj) {
    localStorage.removeItem(STORAGE_FB_CONFIG_KEY);
    firebaseApp = null;
    rtdb = null;
    activeMode = 'local';
    return;
  }
  localStorage.setItem(STORAGE_FB_CONFIG_KEY, JSON.stringify(configObj));
  initFirebaseClient(true);
}

export function initFirebaseClient(forceReinit = false) {
  if (rtdb && !forceReinit) {
    return { db: rtdb, mode: 'firebase' };
  }

  const { config } = getResolvedFirebaseConfig();
  if (!config || !config.databaseURL) {
    activeMode = 'local';
    return { db: null, mode: 'local' };
  }

  try {
    const existingApps = getApps();
    if (existingApps.length > 0 && !forceReinit) {
      firebaseApp = existingApps[0];
    } else {
      firebaseApp = initializeApp(config, `mochi-app-${Date.now()}`);
    }
    rtdb = getDatabase(firebaseApp);
    activeMode = 'firebase';
    return { db: rtdb, mode: 'firebase' };
  } catch (err) {
    console.warn('Không thể khởi tạo Firebase, chuyển sang chế độ Local Co-op:', err);
    activeMode = 'local';
    return { db: null, mode: 'local', error: err.message };
  }
}

export function getConnectionMode() {
  if (activeMode === 'unconfigured') {
    initFirebaseClient();
  }
  return activeMode;
}

// Helpers cho chế độ Local Storage + BroadcastChannel (khi chưa nhập Firebase Config)
function readLocalRoom(roomId) {
  try {
    const raw = localStorage.getItem(`${LOCAL_ROOMS_PREFIX}${roomId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalRoom(roomId, roomData) {
  localStorage.setItem(`${LOCAL_ROOMS_PREFIX}${roomId}`, JSON.stringify(roomData));
  if (localSubscribers.has(roomId)) {
    localSubscribers.get(roomId).forEach((cb) => cb(roomData));
  }
  if (localChannel) {
    localChannel.postMessage({ roomId, data: roomData });
  }
}

function deepMerge(target, source) {
  const output = { ...(target || {}) };
  if (!source) return output;
  Object.keys(source).forEach((key) => {
    const val = source[key];
    if (
      val !== null &&
      typeof val === 'object' &&
      !Array.isArray(val) &&
      typeof output[key] === 'object' &&
      output[key] !== null &&
      !Array.isArray(output[key])
    ) {
      output[key] = deepMerge(output[key], val);
    } else {
      output[key] = val;
    }
  });
  return output;
}

// Tạo phòng mới
export async function createRoomInDB(roomId, initialData) {
  const { db, mode } = initFirebaseClient();
  const cleanId = roomId.trim().toUpperCase();

  if (mode === 'firebase' && db) {
    const roomRef = ref(db, `rooms/${cleanId}`);
    const snap = await get(roomRef);
    if (snap.exists()) {
      throw new Error('Mã phòng này đã tồn tại, hãy thử tạo mã mới nhé!');
    }
    await set(roomRef, initialData);
    return initialData;
  }

  writeLocalRoom(cleanId, initialData);
  return initialData;
}

// Kiểm tra và tham gia phòng
export async function joinRoomInDB(roomId, playerName, preferredRole = null) {
  const { db, mode } = initFirebaseClient();
  const cleanId = roomId.trim().toUpperCase();
  const now = Date.now();

  if (mode === 'firebase' && db) {
    const roomRef = ref(db, `rooms/${cleanId}`);
    const snap = await get(roomRef);
    if (!snap.exists()) {
      throw new Error(`Không tìm thấy phòng "${cleanId}". Hãy kiểm tra lại mã phòng nha!`);
    }
    const data = snap.val();
    const p1 = data.players?.player1;
    const p2 = data.players?.player2;

    let assignedRole = null;
    if (preferredRole === 'player1' && p1) {
      assignedRole = 'player1';
    } else if (preferredRole === 'player2' && p2) {
      assignedRole = 'player2';
    } else if (p1 && p1.name?.toLowerCase() === playerName.trim().toLowerCase()) {
      assignedRole = 'player1';
    } else if (p2 && p2.name?.toLowerCase() === playerName.trim().toLowerCase()) {
      assignedRole = 'player2';
    } else if (!p2) {
      assignedRole = 'player2';
    } else {
      throw new Error('Phòng này đã đủ 2 chủ nhân mất rồi! Hãy nhập đúng tên của bạn trong phòng để vào lại nhé.');
    }

    const playerPayload = {
      name: playerName.trim() || (assignedRole === 'player1' ? 'Chủ nhỏ 1' : 'Chủ nhỏ 2'),
      joinedAt: data.players?.[assignedRole]?.joinedAt || now,
      online: true,
      lastSeen: now
    };

    const logs = Array.isArray(data.logs) ? [...data.logs] : [];
    if (!p2 && assignedRole === 'player2') {
      logs.unshift({
        id: `log_join_${now}`,
        actor: playerPayload.name,
        action: `đã dọn vào Nhà Chung cùng ${p1?.name || 'Chủ nhỏ 1'}! 🎉`,
        petComment: `Hurray! Đủ 2 chủ nhân rồi, từ nay gấp đôi pate nha!`,
        timestamp: now
      });
    }

    await update(roomRef, {
      [`players/${assignedRole}`]: playerPayload,
      logs: logs.slice(0, 20)
    });

    return { role: assignedRole, roomData: data };
  }

  // Local mode
  const localData = readLocalRoom(cleanId);
  if (!localData) {
    throw new Error(`Chưa có phòng "${cleanId}" trên thiết bị này. Hãy bấm Tạo Nhà Mới hoặc cấu hình Firebase để nối 2 máy khác nhau!`);
  }
  const p1 = localData.players?.player1;
  const p2 = localData.players?.player2;
  let assignedRole = 'player2';

  if (preferredRole === 'player1' || (p1 && p1.name?.toLowerCase() === playerName.trim().toLowerCase())) {
    assignedRole = 'player1';
  } else if (p2 && p2.name?.toLowerCase() !== playerName.trim().toLowerCase()) {
    throw new Error('Phòng đã đủ 2 người chơi!');
  }

  localData.players = localData.players || {};
  localData.players[assignedRole] = {
    name: playerName.trim() || 'Chủ nhỏ 2',
    joinedAt: localData.players?.[assignedRole]?.joinedAt || now,
    online: true,
    lastSeen: now
  };

  if (!p2 && assignedRole === 'player2') {
    localData.logs = [
      {
        id: `log_join_${now}`,
        actor: playerName.trim(),
        action: `đã dọn vào Nhà Chung cùng ${p1?.name || 'Chủ nhỏ 1'}! 🎉`,
        petComment: 'Ủa đủ hai chủ rồi nè, mau chơi tung bóng với con đi!',
        timestamp: now
      },
      ...(localData.logs || [])
    ].slice(0, 20);
  }

  writeLocalRoom(cleanId, localData);
  return { role: assignedRole, roomData: localData };
}

// Lắng nghe dữ liệu phòng realtime
export function subscribeToRoom(roomId, callback) {
  const { db, mode } = initFirebaseClient();
  const cleanId = roomId.trim().toUpperCase();

  if (mode === 'firebase' && db) {
    const roomRef = ref(db, `rooms/${cleanId}`);
    const unsub = onValue(
      roomRef,
      (snapshot) => {
        if (snapshot.exists()) {
          callback(snapshot.val());
        } else {
          callback(null);
        }
      },
      (error) => {
        console.warn('Lỗi lắng nghe Firebase room:', error);
      }
    );
    return unsub;
  }

  // Local mode
  if (!localSubscribers.has(cleanId)) {
    localSubscribers.set(cleanId, new Set());
  }
  const setForRoom = localSubscribers.get(cleanId);
  setForRoom.add(callback);

  const initial = readLocalRoom(cleanId);
  if (initial) {
    setTimeout(() => callback(initial), 0);
  }

  const onStorage = (e) => {
    if (e.key === `${LOCAL_ROOMS_PREFIX}${cleanId}` && e.newValue) {
      try {
        callback(JSON.parse(e.newValue));
      } catch {
        // ignore
      }
    }
  };
  window.addEventListener('storage', onStorage);

  return () => {
    setForRoom.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}

// Đọc 1 lần snapshot hiện tại của phòng (dùng để kiểm tra ?joinSync, chọn vai trò đã có, hoặc tải lại khi giành quyền phiên)
export async function fetchRoomSnapshot(roomId) {
  if (!roomId) return null;
  const { db, mode } = initFirebaseClient();
  const cleanId = roomId.trim().toUpperCase();

  if (mode === 'firebase' && db) {
    const snap = await get(ref(db, `rooms/${cleanId}`));
    return snap.exists() ? snap.val() : null;
  }
  return readLocalRoom(cleanId);
}

// Khóa phiên chủ động theo vai trò: /rooms/{roomId}/activeSession/{role}
export async function claimActiveSession(roomId, playerRole, deviceId = getOrCreateDeviceId()) {
  if (!roomId || !playerRole) return;
  const { db, mode } = initFirebaseClient();
  const cleanId = roomId.trim().toUpperCase();
  sessionWriteBlocked = false;

  if (mode === 'firebase' && db) {
    const sessionRef = ref(db, `rooms/${cleanId}/activeSession/${playerRole}`);
    await set(sessionRef, {
      deviceId,
      updatedAt: serverTimestamp()
    });
    return;
  }

  const current = readLocalRoom(cleanId) || {};
  const next = JSON.parse(JSON.stringify(current));
  next.activeSession = next.activeSession || {};
  next.activeSession[playerRole] = { deviceId, updatedAt: Date.now() };
  writeLocalRoom(cleanId, next);
}

// Lắng nghe quyền phiên hoạt động của vai trò hiện tại để phát hiện thiết bị khác vừa mở cùng tài khoản
export function subscribeToActiveSession(roomId, playerRole, callback) {
  if (!roomId || !playerRole) return () => {};
  const { db, mode } = initFirebaseClient();
  const cleanId = roomId.trim().toUpperCase();

  if (mode === 'firebase' && db) {
    const sessionRef = ref(db, `rooms/${cleanId}/activeSession/${playerRole}`);
    return onValue(
      sessionRef,
      (snap) => {
        callback(snap.exists() ? snap.val() : null);
      },
      (err) => {
        console.warn('Lỗi lắng nghe activeSession:', err);
      }
    );
  }

  const onStorage = (e) => {
    if (e.key === `${LOCAL_ROOMS_PREFIX}${cleanId}` && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        callback(parsed?.activeSession?.[playerRole] || null);
      } catch {
        // ignore
      }
    }
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

// Kiểm tra trạng thái Online chuẩn cho nhiều thiết bị cùng 1 tài khoản (presence/{role}/devices)
export function isPlayerOnlineFromRoomData(roomData, playerRole) {
  if (!roomData || !playerRole) return false;
  const devices = roomData?.presence?.[playerRole]?.devices;
  if (devices && typeof devices === 'object') {
    return Object.values(devices).some(Boolean);
  }
  return Boolean(roomData?.players?.[playerRole]?.online);
}

// Cập nhật từng phần dữ liệu phòng (Partial Update)
export async function updateRoomFields(roomId, updates) {
  if (sessionWriteBlocked) return;
  const { db, mode } = initFirebaseClient();
  const cleanId = roomId.trim().toUpperCase();

  if (mode === 'firebase' && db) {
    const roomRef = ref(db, `rooms/${cleanId}`);
    await update(roomRef, updates);
    return;
  }

  // Local mode: xử lý cả đường dẫn có dấu '/' như 'pet/hunger' hoặc object lồng nhau
  const current = readLocalRoom(cleanId) || {};
  const next = JSON.parse(JSON.stringify(current));

  Object.entries(updates).forEach(([pathKey, value]) => {
    if (pathKey.includes('/')) {
      const parts = pathKey.split('/');
      let cursor = next;
      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        if (!cursor[part] || typeof cursor[part] !== 'object') {
          cursor[part] = {};
        }
        cursor = cursor[part];
      }
      cursor[parts[parts.length - 1]] = value;
    } else if (
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof next[pathKey] === 'object' &&
      next[pathKey] !== null &&
      !Array.isArray(next[pathKey])
    ) {
      next[pathKey] = deepMerge(next[pathKey], value);
    } else {
      next[pathKey] = value;
    }
  });

  writeLocalRoom(cleanId, next);
}

// Reset RIÊNG duy nhất node lá của Tiệm Sushi Mochi (rooms/{roomId}/minigames/sushiEmpire)
// TUYỆT ĐỐI KHÔNG động vào node cha rooms/{roomId} hay các mini-game/dữ liệu khác!
export async function resetSushiEmpireNode(roomId, freshState) {
  if (sessionWriteBlocked || !roomId || !freshState) return;
  const { db, mode } = initFirebaseClient();
  const cleanId = roomId.trim().toUpperCase();

  if (mode === 'firebase' && db) {
    const sushiRef = ref(db, `rooms/${cleanId}/minigames/sushiEmpire`);
    await set(sushiRef, freshState);
    return;
  }

  const current = readLocalRoom(cleanId) || {};
  const next = JSON.parse(JSON.stringify(current));
  if (!next.minigames || typeof next.minigames !== 'object') {
    next.minigames = {};
  }
  next.minigames.sushiEmpire = freshState;
  writeLocalRoom(cleanId, next);
}

// Ghi nhận Live Presence đa thiết bị (.info/connected + onDisconnect().remove() theo deviceId)
export function setupLivePresence(roomId, playerRole, initialRoom = 'living') {
  const { db, mode } = initFirebaseClient();
  const cleanId = roomId.trim().toUpperCase();
  const deviceId = getOrCreateDeviceId();

  if (mode === 'firebase' && db && playerRole) {
    const connectedRef = ref(db, '.info/connected');
    const devicePresenceRef = ref(db, `rooms/${cleanId}/presence/${playerRole}/devices/${deviceId}`);
    const playerStatusRef = ref(db, `rooms/${cleanId}/players/${playerRole}`);

    const unsub = onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        onDisconnect(devicePresenceRef).remove().catch(() => {});
        set(devicePresenceRef, true).catch(() => {});
        if (!sessionWriteBlocked) {
          update(playerStatusRef, {
            online: true,
            currentRoom: initialRoom,
            lastSeen: Date.now()
          }).catch(() => {});
        }
      }
    });

    return () => {
      unsub();
      remove(devicePresenceRef).catch(() => {});
    };
  }

  // Trong chế độ Local Demo: cập nhật online true và cho phép giả lập Co-op 2 người
  if (playerRole && !sessionWriteBlocked) {
    updateRoomFields(cleanId, {
      [`presence/${playerRole}/devices/${deviceId}`]: true,
      [`players/${playerRole}/online`]: true,
      [`players/${playerRole}/currentRoom`]: initialRoom,
      [`players/${playerRole}/lastSeen`]: Date.now()
    });
  }

  return () => {};
}

// Cập nhật phòng hiện tại của người chơi lên node Presence
export function updatePlayerCurrentRoom(roomId, playerRole, currentRoom) {
  if (!roomId || !playerRole || !currentRoom) return;
  updateRoomFields(roomId, {
    [`players/${playerRole}/currentRoom`]: currentRoom,
    [`players/${playerRole}/lastSeen`]: Date.now()
  }).catch(() => {});
}

// Ghi nhận trạng thái đang trực Siêu Thị Mochi Tycoon (kèm onDisconnect().set(false) cho Ca Trực Đôi x2)
export function setupMartPresence(roomId, playerRole) {
  if (!roomId || !playerRole) return () => {};
  const { db, mode } = initFirebaseClient();
  const cleanId = roomId.trim().toUpperCase();

  if (mode === 'firebase' && db) {
    const martRef = ref(db, `rooms/${cleanId}/minigames/supermarketTycoon/activeInMart/${playerRole}`);
    onDisconnect(martRef).set(false).catch(() => {});
    set(martRef, true).catch(() => {});

    return () => {
      set(martRef, false).catch(() => {});
    };
  }

  updateRoomFields(cleanId, {
    [`minigames/supermarketTycoon/activeInMart/${playerRole}`]: true
  }).catch(() => {});

  return () => {
    updateRoomFields(cleanId, {
      [`minigames/supermarketTycoon/activeInMart/${playerRole}`]: false
    }).catch(() => {});
  };
}

// Mã hóa nhẹ XOR + Base64 để tùy chọn đồng bộ Gemini API Key trong phòng kín của 2 người
export function encodeSharedApiKey(apiKey, roomId) {
  if (!apiKey) return '';
  const salt = (roomId || 'MOCHI').toUpperCase();
  const xored = Array.from(apiKey).map((ch, idx) =>
    String.fromCharCode(ch.charCodeAt(0) ^ salt.charCodeAt(idx % salt.length))
  );
  return btoa(xored.join(''));
}

export function decodeSharedApiKey(encoded, roomId) {
  if (!encoded) return '';
  try {
    const salt = (roomId || 'MOCHI').toUpperCase();
    const raw = atob(encoded);
    return Array.from(raw)
      .map((ch, idx) =>
        String.fromCharCode(ch.charCodeAt(0) ^ salt.charCodeAt(idx % salt.length))
      )
      .join('');
  } catch {
    return '';
  }
}
