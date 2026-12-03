import { z } from 'zod';
export const slots = ['17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','21:00'] as const;
export const occasions = ['Just dining','Birthday','Anniversary','Business dinner','Other'];
export const dateLabel=(date:string)=>new Intl.DateTimeFormat('en-PH',{dateStyle:'long',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
export const timeLabel=(time:string)=>{const [h,m]=time.split(':');return `${Number(h)%12||12}:${m} PM`};
export function today(now = new Date()) { return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).format(now); }
export function validDate(value:string) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const date = new Date(value+'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===value;
}
export function availability(date:string,count:number,now=new Date()) {
  if(!validDate(date)||date<today(now)||count<1||count>8||!Number.isInteger(count))return [];
  const day=new Date(date+'T00:00:00Z').getUTCDay();
  if(day===1)return [];
  return slots.filter(time=>{
    if(date===today(now)&&new Date(date+'T'+time+':00+08:00')<=now)return false;
    if((day===5||day===6)&&time==='19:00')return false;
    return count<=6 || !['18:30','19:30','20:30'].includes(time);
  });
}
export const detailsSchema=z.object({date:z.string().refine(validDate,'Enter a valid dining date.'),time:z.string().min(1,'Choose an available time.'),guestCount:z.number().int().min(1,'Choose at least 1 guest.').max(8,'For 9 or more guests, please use Contact.'),occasion:z.string().refine(v=>occasions.includes(v),'Choose an occasion.')});
export const guestSchema=z.object({guestName:z.string().trim().min(2,'Enter a name with at least 2 characters.').max(80),email:z.email('Enter a valid email address.').max(120),phone:z.string().trim().regex(/^[+\d().\s-]{7,30}$/,'Enter a valid phone number.').refine(v=>v.replace(/\D/g,'').length>=7,'Enter at least 7 digits.'),specialRequests:z.string().trim().max(350)});
export const bookingSchema=detailsSchema.extend(guestSchema.shape).extend({id:z.uuid(),reference:z.string().regex(/^VEL-DEMO-[A-F0-9]{12}$/),status:z.literal('demo-confirmed'),createdAt:z.iso.datetime()});
export type Booking=z.infer<typeof bookingSchema>;
export const inquirySchema=z.object({name:z.string().trim().min(2,'Enter your name.').max(80),email:z.email('Enter a valid email address.'),message:z.string().trim().min(10,'Enter at least 10 characters.').max(1000)});
export function createBooking(input:z.infer<typeof detailsSchema>&z.infer<typeof guestSchema>,now=new Date()):Booking {
  if(!availability(input.date,input.guestCount,now).includes(input.time as typeof slots[number]))throw new Error('That time is no longer available. Choose another time.');
  const id=crypto.randomUUID();
  return bookingSchema.parse({...input,id,reference:'VEL-DEMO-'+id.replace(/-/g,'').slice(0,12).toUpperCase(),status:'demo-confirmed',createdAt:now.toISOString()});
}
