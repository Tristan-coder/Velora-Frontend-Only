export const keys = { favorites:'velora:favorites:v1', bookings:'velora:reservations:v1', preferences:'velora:preferences:v1', current:'velora:confirmation:v1' } as const;
export function resetVelora() {
  [keys.favorites,keys.bookings,keys.preferences].forEach(key=>localStorage.removeItem(key));
  sessionStorage.removeItem(keys.current);
}
