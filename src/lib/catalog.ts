export const categories = ['Starters', 'Mains', 'Seafood', 'Pasta', 'Desserts', 'Beverages', "Chef’s Specials"] as const;
export type Category = typeof categories[number];
export interface Dish {
  id: string; name: string; description: string; category: Category; price: number;
  image: string; ingredients: string[]; allergens: string[]; tags: string[]; featured?: boolean;
}
export const dishes: Dish[] = [
  {id:'duck',name:'Seared Duck Breast',description:'Pink-centered duck, slow plum reduction and garden herbs.',category:'Mains',price:1250,image:'duck',ingredients:['Duck','Plum','Baby herbs','Sea salt'],allergens:[],tags:['Gluten free'],featured:true},
  {id:'scallops',name:'Brown Butter Scallops',description:'Caramelized scallops, cauliflower silk and toasted brown butter.',category:'Seafood',price:980,image:'scallops',ingredients:['Scallop','Cauliflower','Butter','Lemon'],allergens:['Molluscs','Milk'],tags:['Gluten free'],featured:true},
  {id:'pasta',name:'Truffle Tagliatelle',description:'Hand-cut ribbons, roasted mushrooms and aged Parmigiano.',category:'Pasta',price:890,image:'pasta',ingredients:['Wheat','Egg','Mushroom','Truffle','Parmigiano'],allergens:['Wheat','Egg','Milk'],tags:[],featured:true},
  {id:'cacao',name:'Dark Cacao Crémeux',description:'Single-origin Philippine cacao, amber caramel and a crisp chocolate shard.',category:'Desserts',price:420,image:'cacao',ingredients:['Cacao','Cream','Sugar','Egg'],allergens:['Milk','Egg'],tags:['Vegetarian','Gluten free']},
  {id:'spritz',name:'Calamansi & Thyme Spritz',description:'Bright Philippine citrus, thyme and fine bubbles. Alcohol-free.',category:'Beverages',price:310,image:'spritz',ingredients:['Calamansi','Thyme','Sugar','Soda'],allergens:[],tags:['Vegan','Vegetarian','Gluten free']},
  {id:'starter',name:'Garden Cauliflower',description:'Roasted cauliflower with lemon oil and herbs from the garden.',category:'Starters',price:460,image:'garden',ingredients:['Cauliflower','Lemon','Olive oil','Garden herbs'],allergens:[],tags:['Vegan','Vegetarian','Gluten free']},
  {id:'special',name:'Market Fish, Sarciado',description:'Day-boat fish, slow-cooked tomatoes and a bright ginger broth.',category:'Chef’s Specials',price:1100,image:'fish',ingredients:['Fish','Tomato','Ginger','Spring onion'],allergens:['Fish'],tags:['Gluten free']},
];
export const money = (price:number) => new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',maximumFractionDigits:0}).format(price);
export function filterDishes({query='',category='',tag='',sort='featured',saved}: {query?:string;category?:string;tag?:string;sort?:string;saved?:string[]}) {
  const needle=query.trim().toLocaleLowerCase('en-PH');
  return dishes.filter(d=>(!category||d.category===category)&&(!tag||d.tags.includes(tag))&&(!saved||saved.includes(d.id))&&[d.name,...d.ingredients].some(v=>v.toLocaleLowerCase('en-PH').includes(needle)))
    .sort((a,b)=>sort==='asc'?a.price-b.price:sort==='desc'?b.price-a.price:Number(Boolean(b.featured))-Number(Boolean(a.featured)));
}
export const gallery = [
  {id:'interior',label:'The main dining room',category:'Interiors'},
  {id:'duck',label:'Plum-glazed duck breast',category:'Cuisine'},
  {id:'ambiance',label:'Tables set for the evening',category:'Ambiance'},
  {id:'chef',label:'Chef Mara in the kitchen',category:'Behind the Scenes'},
  {id:'cacao',label:'Cacao crémeux',category:'Cuisine'},
  {id:'plating',label:'Finishing a plate by hand',category:'Behind the Scenes'},
  {id:'spritz',label:'Calamansi and thyme spritz',category:'Cuisine'},
  {id:'scallops',label:'Brown butter scallops',category:'Cuisine'}
];
export const testimonials = [
  ['The duck alone would bring us back. But it was the way the evening unfolded that made it unforgettable.','Alessandra M.'],
  ['The room feels intimate without ever feeling formal. Each course gave us something new to talk about.','Luis R.'],
  ['We came to celebrate a birthday. We left talking about the scallops and the care in every little detail.','Camille T.']
];
