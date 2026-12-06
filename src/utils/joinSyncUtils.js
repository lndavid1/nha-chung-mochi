// Tiện ích mã hóa / giải mã Link đăng nhập nhanh (?joinSync=...) dùng chung cho:
// SettingsModal (tạo link), App.jsx (tự động đọc URL) & Onboarding (dán link thủ công trên PWA/Tablet)

function normalizeRolePair(rawRole) {
  const r = String(rawRole || '').trim().toLowerCase();
  if (r === 'p2' || r === 'player2') {
    return { role: 'p2', playerRole: 'player2' };
  }
  if (r === 'p1' || r === 'player1') {
    return { role: 'p1', playerRole: 'player1' };
  }
  return null;
}

// Mã hóa payload { roomId, role, name } sang Base64url an toàn UTF-8 tiếng Việt
export function encodeJoinSyncToken({ roomId, role, name }) {
  try {
    const cleanRoom = String(roomId || '').trim().toUpperCase();
    const rolePair = normalizeRolePair(role) || { role: 'p1', playerRole: 'player1' };
    if (!cleanRoom) return '';
    const payload = JSON.stringify({
      roomId: cleanRoom,
      role: rolePair.role,
      name: String(name || '').trim()
    });
    const utf8 = unescape(encodeURIComponent(payload));
    return btoa(utf8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  } catch {
    return '';
  }
}

// Tạo đường link hoàn chỉnh chứa ?joinSync=...
export function createJoinSyncLink({ roomId, role, name }) {
  const token = encodeJoinSyncToken({ roomId, role, name });
  if (!token) return '';
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/nha-chung-mochi/';
  return `${origin}${pathname}?joinSync=${encodeURIComponent(token)}`;
}

function decodeRawBase64Token(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return null;
  try {
    let cleaned = rawToken.trim();
    try {
      cleaned = decodeURIComponent(cleaned);
    } catch {
      // keep raw if already decoded
    }
    cleaned = cleaned.replace(/[^A-Za-z0-9+/_=-]/g, '');
    if (cleaned.length < 8) return null;

    let b64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const jsonStr = decodeURIComponent(escape(atob(b64)));
    const parsed = JSON.parse(jsonStr);

    const roomId = String(parsed?.roomId || '').trim().toUpperCase();
    const rolePair = normalizeRolePair(parsed?.role);
    const name = String(parsed?.name || '').trim();
    if (!roomId || !rolePair) return null;

    return {
      roomId,
      role: rolePair.role, // 'p1' | 'p2'
      playerRole: rolePair.playerRole, // 'player1' | 'player2'
      name
    };
  } catch {
    return null;
  }
}

// Phân tích thông minh & chịu lỗi cho 3 trường hợp người dùng dán vào:
// 1. Dán nguyên URL đầy đủ (?joinSync=...)
// 2. Dán cả đoạn tin nhắn Zalo/Messenger có chữ thừa trước/sau link
// 3. Dán trực tiếp chuỗi mã token sau joinSync=
export function parseJoinSyncInput(rawText) {
  if (!rawText || typeof rawText !== 'string') return null;
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  // Trường hợp 1 & 2: trích đúng tham số joinSync=([^&\s#]+)
  const match = trimmed.match(/joinSync=([^&\s#]+)/i);
  if (match && match[1]) {
    const fromParam = decodeRawBase64Token(match[1]);
    if (fromParam) return fromParam;
  }

  // Trường hợp 3: fallback giải mã trực tiếp chuỗi mã
  return decodeRawBase64Token(trimmed);
}
