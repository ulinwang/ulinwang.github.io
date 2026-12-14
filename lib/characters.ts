export const characters = [
  { id:'bear', zh:'小熊', en:'Bear' },
  { id:'cat', zh:'哈基米老吴', en:'Hajimi Wu' },
  { id:'frog', zh:'奶蛙', en:'Milk Frog' },
] as const;
export type Character = typeof characters[number]['id'];
const key = 'island-character';

export function savedCharacter(): Character {
  try {
    const saved = localStorage.getItem(key);
    return characters.find(c => c.id===saved)?.id ?? 'bear';
  } catch { return 'bear'; }
}

export function rememberCharacter(id: Character) {
  try { localStorage.setItem(key,id); } catch {}
}
