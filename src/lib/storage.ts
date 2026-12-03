import { z } from 'zod';
import { bookingSchema, type Booking } from './reservation';
import { keys } from "./demo-keys";
function read<T>(key:string, schema:z.ZodType<T>, fallback:T):T {
  const raw=localStorage.getItem(key);
  if(raw===null)return fallback;
  try { return schema.parse(JSON.parse(raw)); } catch { throw new Error('Saved demo data could not be read. You can reset it from the footer.'); }
}
export const readFavorites=()=>read(keys.favorites,z.array(z.string()),[]);
export const writeFavorites=(ids:string[])=>localStorage.setItem(keys.favorites,JSON.stringify(ids));
export const clearConfirmation=()=>sessionStorage.removeItem(keys.current);
export function saveBooking(booking:Booking) {
  const previous=read(keys.bookings,z.array(bookingSchema),[]);
  sessionStorage.setItem(keys.current,booking.id);
  try {localStorage.setItem(keys.bookings,JSON.stringify([booking,...previous].slice(0,40)));}
  catch(error) {clearConfirmation();throw error;}
}
export function currentBooking() {
  const id=sessionStorage.getItem(keys.current);
  return id ? read(keys.bookings,z.array(bookingSchema),[]).find(b=>b.id===id) : undefined;
}
