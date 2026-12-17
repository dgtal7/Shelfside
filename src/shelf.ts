import {held} from './books.ts'

export const isFavorite=x=>held(x)&&!!x.favoriteAt

// Inventory is append-only in record order. Purchase dates can be unknown
// or decades earlier than the day an item was added.
export function shelfItems(items,showRecent=false){
 const added=items.filter(held).reverse()
 const favorites=added.filter(isFavorite).sort((a,b)=>String(b.favoriteAt).localeCompare(String(a.favoriteAt)))
 const featured=!showRecent&&favorites.length>0
 return {featured,count:favorites.length,items:(featured?favorites:added).slice(0,10)}
}
