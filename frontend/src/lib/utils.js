/** Fusionne des classes CSS (évite les undefined) */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
