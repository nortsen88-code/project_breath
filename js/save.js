const KEY='breath-save';
export function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}}
export function store(flags,seen,at){try{localStorage.setItem(KEY,JSON.stringify({flags:[...flags],seen:[...seen],at}))}catch{}}
export function wipe(){try{localStorage.removeItem(KEY)}catch{}}
