import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Heart, Search, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { categories, dishes, filterDishes, money, type Dish } from '../lib/catalog';
import { readFavorites, writeFavorites } from '../lib/storage';

function DishDialog({dish,close,images}:{dish:Dish|null;close:()=>void;images:Record<string,string>}) {
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{if(dish&&!dialog.current?.open)dialog.current?.showModal();},[dish]);
  return <dialog ref={dialog} className="modal dish-modal" onClose={close} aria-labelledby="dish-dialog-title">{dish&&<>
    <form method="dialog" className="modal-close"><button className="icon-button" aria-label="Close dish details"><X size={22}/></button></form>
    <img src={images[dish.image]} alt={dish.name} width="720" height="520"/>
    <div className="modal-content"><p className="eyebrow">{dish.category}</p><h2 id="dish-dialog-title">{dish.name}</h2><p className="gold-text">{money(dish.price)}</p><p>{dish.description}</p>
      <dl className="facts"><div><dt>Ingredients</dt><dd>{dish.ingredients.join(', ')}</dd></div><div><dt>Listed allergens</dt><dd>{dish.allergens.join(', ')||'None listed'}</dd></div><div><dt>Dietary notes</dt><dd>{dish.tags.join(', ')||'No dietary tags'}</dd></div></dl>
      <p className="small muted">Fictional menu. For a real visit, always confirm allergens and cross-contact with the restaurant.</p>
    </div></>}</dialog>;
}

export default function MenuExplorer({images}:{images:Record<string,string>}) {
  const [query,setQuery]=useState(''),[category,setCategory]=useState(''),[tag,setTag]=useState(''),[sort,setSort]=useState('featured');
  const [onlySaved,setOnlySaved]=useState(false),[saved,setSaved]=useState<string[]>([]),[notice,setNotice]=useState('');
  const [selected,setSelected]=useState<Dish|null>(null);
  const reduce=useReducedMotion();
  const visible=filterDishes({query,category,tag,sort,saved:onlySaved?saved:undefined});
  useEffect(()=>{
    try{setSaved(readFavorites());}catch{setNotice('Saved favorites could not be loaded on this browser.');}
    const id=new URLSearchParams(location.search).get('dish');
    if(id){const url=new URL(location.href);url.searchParams.delete('dish');history.replaceState(history.state,'',url);}
    setSelected(dishes.find(d=>d.id===id)||null);
  },[]);
  function toggle(dish:Dish){
    const next=saved.includes(dish.id)?saved.filter(id=>id!==dish.id):[...saved,dish.id];
    try{writeFavorites(next);setSaved(next);setNotice(next.includes(dish.id)?dish.name+' saved.':dish.name+' removed.');}
    catch{setNotice('Favorites could not be saved. Browser storage may be unavailable.');}
  }
  function reset(){setQuery('');setCategory('');setTag('');setSort('featured');setOnlySaved(false);}
  return <>
    <div className="chip-row" role="group" aria-label="Menu categories">{['',...categories].map(c=><button type="button" key={c} className="chip" aria-pressed={category===c} onClick={()=>setCategory(c)}>{c||'All dishes'}</button>)}</div>
    <div className="filters">
      <label className="search-label"><span>Search dishes</span><div><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. scallops" type="search"/></div></label>
      <label>Dietary preference<select value={tag} onChange={e=>setTag(e.target.value)}><option value="">Any preference</option>{['Vegetarian','Vegan','Gluten free'].map(t=><option key={t}>{t}</option>)}</select></label>
      <label>Sort by<select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured first</option><option value="asc">Price: low to high</option><option value="desc">Price: high to low</option></select></label>
      <button className="button outline" type="button" aria-pressed={onlySaved} onClick={()=>setOnlySaved(!onlySaved)}><Heart size={17}/> Favorites ({saved.length})</button>
    </div>
    <div className="results"><p aria-live="polite">{visible.length} {visible.length===1?'dish':'dishes'}</p><button type="button" className="text-link" onClick={reset}>Reset filters</button></div>
    <p className="small muted menu-notice" aria-live="polite">{notice}</p>
    {visible.length===0?<div className="empty"><h2>No dishes found</h2><p>Try another ingredient or clear your filters.</p><button className="button gold" onClick={reset} type="button">Clear filters</button></div>:
    <motion.div className="dish-grid" initial={reduce?false:{opacity:.96,y:4}} animate={{opacity:1,y:0}} transition={{duration:reduce?0:.25}}>
      {visible.map(d=><article className="dish-card" key={d.id}>
        <div className="card-image"><button type="button" className="dish-photo" aria-label={'Details for '+d.name} onClick={()=>setSelected(d)}><img src={images[d.image]} alt={d.name} loading="lazy" width="480" height="350"/><span className="dish-arrow"><ArrowUpRight size={19}/></span></button>
        <button type="button" className="icon-button favorite" aria-label={'Favorite '+d.name} aria-pressed={saved.includes(d.id)} onClick={()=>toggle(d)}><Heart size={20} fill={saved.includes(d.id)?'currentColor':'none'}/></button></div>
        <div className="dish-body"><p className="eyebrow">{d.category}</p><div className="dish-title"><h2>{d.name}</h2><span>{money(d.price)}</span></div><p>{d.description}</p>{d.tags.length>0&&<p className="small muted">{d.tags.join(' · ')}</p>}</div>
      </article>)}
    </motion.div>}
    <DishDialog dish={selected} images={images} close={()=>setSelected(null)}/>
  </>;
}
