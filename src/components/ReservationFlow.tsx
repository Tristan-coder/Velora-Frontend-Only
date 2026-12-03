import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, Users } from 'lucide-react';
import type { ZodError } from 'zod';
import { availability, createBooking, dateLabel, detailsSchema, guestSchema, occasions, timeLabel, today } from '../lib/reservation';
import { saveBooking } from '../lib/storage';

const steps=['Dining details','Guest information','Review'];
type Errors=Record<string,string>;
function issues(error:ZodError):Errors {
  return Object.fromEntries(error.issues.map(issue=>[String(issue.path[0]),issue.message]));
}
function ErrorMessage({field,errors}:{field:string;errors:Errors}) {
  return errors[field]?<small className="field-error" id={field+'-error'}>{errors[field]}</small>:null;
}
export default function ReservationFlow(){
  const [step,setStep]=useState(0),[attempt,setAttempt]=useState(0),[errors,setErrors]=useState<Errors>({});
  const [date,setDate]=useState(''),[time,setTime]=useState(''),[count,setCount]=useState('2'),[occasion,setOccasion]=useState(occasions[0]);
  const [guest,setGuest]=useState({guestName:'',email:'',phone:'',specialRequests:''});
  const [terms,setTerms]=useState(false);
  const [minDate,setMinDate]=useState('');
  const lock=useRef(false), heading=useRef<HTMLHeadingElement>(null),form=useRef<HTMLFormElement>(null);
  useEffect(()=>setMinDate(today()),[]);
  useEffect(()=>{if(attempt&&Object.keys(errors).length)form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();},[attempt,errors]);
  const available=availability(date,Number(count));
  function attrs(field:string){return {id:field,'aria-labelledby':field==='terms'?undefined:field+'-label','aria-invalid':Boolean(errors[field]),'aria-describedby':errors[field]?field+'-error':undefined} as const;}
  function go(next:number){setStep(next);setErrors({});requestAnimationFrame(()=>heading.current?.focus());}
  function show(errors:Errors){setErrors(errors);setAttempt(n=>n+1);}
  function submit(e:SubmitEvent<HTMLFormElement>){
    e.preventDefault();
    if(lock.current)return;
    const details=detailsSchema.safeParse({date,time,guestCount:Number(count),occasion});
    if(step===0||step===2){
      let invalid:Errors=details.success?{}:issues(details.error);
      if(date&&date<today())invalid.date='Choose today or a future dining date.';
      if(time&&!available.includes(time as (typeof available)[number]))invalid.time='That time is unavailable. Choose a different time or date.';
      if(!details.success||Object.keys(invalid).length){setStep(0);show(invalid);return;}
      if(step===0){go(1);return;}
    }
    const contact=guestSchema.safeParse(guest);
    if(!contact.success){setStep(1);show(issues(contact.error));return;}
    if(step===1){go(2);return;}
    if(!terms){show({terms:'Accept the demo terms to continue.'});return;}
    if(!details.success)return;
    try{
      lock.current=true;
      saveBooking(createBooking({...details.data,...contact.data}));
      location.assign('/reservation/confirmation/');
    }catch{
      lock.current=false;show({submit:'The reservation was not saved. Check that this browser allows site storage, or reset the demo data and try again.'});
    }
  }
  function updateGuest(field:keyof typeof guest,value:string){setGuest({...guest,[field]:value});}
  function fillDemo(){setGuest({guestName:'Alex Reyes',email:'alex@example.com',phone:'09170000000',specialRequests:''});setErrors({});}
  return <div className="booking-card">
    <ol className="steps" aria-label="Reservation steps">{steps.map((label,i)=><li key={label} aria-current={i===step?'step':undefined} className={i<=step?'active':''}><span>{i<step?<Check size={16}/>:i+1}</span><small>{label}</small></li>)}</ol>
    <form ref={form} onSubmit={submit} noValidate>
      <p className="eyebrow">STEP {step+1} OF 3</p><h2 ref={heading} tabIndex={-1}>{steps[step]}</h2>
      {step===0&&<>
        <div className="form-grid">
          <label htmlFor="date"><span id="date-label">Dining date</span><input {...attrs('date')} type="date" min={minDate} value={date} required onChange={e=>{setDate(e.target.value);setTime('');setErrors({});}}/><ErrorMessage field="date" errors={errors}/></label>
          <label htmlFor="guestCount"><span id="guestCount-label">Number of guests</span><input {...attrs('guestCount')} type="number" min="1" max="8" value={count} required onChange={e=>{setCount(e.target.value);setTime('');setErrors({});}}/><ErrorMessage field="guestCount" errors={errors}/></label>
        </div>
        <p className="small muted">For parties of 9 or more, <a className="underlined" href="/contact/">visit Contact</a>.</p>
        <fieldset className="times" aria-describedby={errors.time?'time-error':'time-note'}>
          <legend>Available times <span className="muted small">· Manila time</span></legend>
          <p className="small muted" id="time-note">{!date?'Choose a dining date to see available times.':available.length?'Availability is simulated and is not shared with other guests.':'No demo times are available for this selection. We’re closed on Mondays.'}</p>
          <div className="time-grid">{available.map(slot=><label className="time" key={slot}><input name="time" type="radio" value={slot} checked={time===slot} aria-invalid={Boolean(errors.time)} onChange={()=>{setTime(slot);setErrors({});}}/><span>{timeLabel(slot)}</span></label>)}</div>
          <ErrorMessage field="time" errors={errors}/>
        </fieldset>
        <label htmlFor="occasion"><span id="occasion-label">Occasion</span><select {...attrs('occasion')} value={occasion} onChange={e=>setOccasion(e.target.value)}>{occasions.map(o=><option key={o}>{o}</option>)}</select><ErrorMessage field="occasion" errors={errors}/></label>
      </>}
      {step===1&&<>
        <div className="field-intro"><p className="small muted">Use fictional details for this demo.</p><button type="button" className="text-link" onClick={fillDemo}>Use sample guest</button></div>
        <div className="form-grid">
          <label htmlFor="guestName"><span id="guestName-label">Guest name</span><input {...attrs('guestName')} maxLength={80} autoComplete="off" value={guest.guestName} required onChange={e=>updateGuest('guestName',e.target.value)}/><ErrorMessage field="guestName" errors={errors}/></label>
          <label htmlFor="email"><span id="email-label">Email address</span><input {...attrs('email')} maxLength={120} type="email" autoComplete="off" value={guest.email} required onChange={e=>updateGuest('email',e.target.value)}/><ErrorMessage field="email" errors={errors}/></label>
          <label htmlFor="phone"><span id="phone-label">Phone number</span><input {...attrs('phone')} maxLength={30} type="tel" autoComplete="off" value={guest.phone} required onChange={e=>updateGuest('phone',e.target.value)}/><ErrorMessage field="phone" errors={errors}/></label>
        </div>
        <label htmlFor="specialRequests"><span id="specialRequests-label">Special requests (optional)</span><textarea {...attrs('specialRequests')} maxLength={350} rows={3} value={guest.specialRequests} onChange={e=>updateGuest('specialRequests',e.target.value)}/></label>
      </>}
      {step===2&&<>
        <div className="booking-summary"><p><CalendarDays size={18}/>{dateLabel(date)}</p><p><Clock3 size={18}/>{timeLabel(time)} · Manila time</p><p><Users size={18}/>{count} {count==='1'?'guest':'guests'} · {occasion}</p></div>
        <dl className="facts"><div><dt>Guest</dt><dd>{guest.guestName}</dd></div><div><dt>Email</dt><dd>{guest.email}</dd></div><div><dt>Phone</dt><dd>{guest.phone}</dd></div>{guest.specialRequests&&<div><dt>Requests</dt><dd>{guest.specialRequests}</dd></div>}</dl>
        <label className="checkbox" htmlFor="terms"><input {...attrs('terms')} type="checkbox" checked={terms} onChange={e=>setTerms(e.target.checked)}/><span>I understand this is a demo, no real table is booked, and the details are saved on this device only.</span></label><ErrorMessage field="terms" errors={errors}/>
      </>}
      {Object.keys(errors).length>0&&<p role="alert" className="error-banner">{errors.submit||'Check the highlighted fields before continuing.'}</p>}
      <div className="button-row booking-actions">
        {step>0&&<button type="button" className="button outline" onClick={()=>go(step-1)}><ArrowLeft size={18}/> Back</button>}
        <button type="submit" className="button gold">{step===2?'Confirm demo reservation':'Continue'} <ArrowRight size={18}/></button>
      </div>
    </form>
  </div>;
}
