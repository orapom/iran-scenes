// one tap to the clipboard; where the browser refuses, the old way over the text box
export async function copy(text, area) { try { await navigator.clipboard.writeText(text); return true; } catch { area?.select(); return document.execCommand('copy'); } }
