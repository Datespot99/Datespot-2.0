// The name and mobile number entered at sign-up are kept on this device so the payment
// step can attach them to the screenshot without asking the visitor again.
export type Member = { name: string; phone: string };

const MEMBER_KEY = 'ds_member_v1';

export function saveMember(member: Member) {
  try { window.localStorage.setItem(MEMBER_KEY, JSON.stringify(member)); }
  catch { /* Storage may be disabled in private browsing. */ }
}

export function loadMember(): Member | null {
  try {
    const raw = window.localStorage.getItem(MEMBER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Member>;
    const name = String(parsed.name || '').trim().replace(/\s+/g, ' ');
    const phone = String(parsed.phone || '').replace(/\D/g, '');
    if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone)) return null;
    return { name, phone };
  } catch {
    return null;
  }
}
