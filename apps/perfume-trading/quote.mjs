const cents=n=>Math.round((n+Number.EPSILON)*100)/100;
export function calculateQuote(items,lots,terms){
 if(!Array.isArray(items)||!Array.isArray(lots)||new Set(items.map(x=>x.lotId)).size!==items.length)throw Error('Datos de cotización no válidos.');
 const {discount,shipping,tax,rate}=terms; if(![discount,shipping,tax,rate].every(Number.isFinite)||discount<0||discount>100||shipping<0||tax<0||tax>100||rate<=0)throw Error('Revisa descuento, transporte, impuesto y tipo de cambio.');
 let subtotal=0;for(const item of items){const lot=lots.find(l=>l.id===item.lotId);if(!lot||!Number.isInteger(item.qty)||item.qty<1||item.qty>lot.stock||!Number.isFinite(lot.priceEUR)||lot.priceEUR<0)throw Error('Cantidad o lote fuera de los límites de muestra.');subtotal+=cents(lot.priceEUR*item.qty)}
 subtotal=cents(subtotal);const discountValue=cents(subtotal*discount/100),shippingValue=items.length?cents(shipping):0,taxable=cents(subtotal-discountValue+shippingValue),taxValue=cents(taxable*tax/100),total=cents(taxable+taxValue);return {subtotal,discountValue,shippingValue,taxValue,total,displayTotal:cents(total*rate)};
}
export function setQuantity(items,lots,id,qty){const lot=lots.find(l=>l.id===id);if(!lot||!Number.isInteger(qty)||qty<1||qty>lot.stock)throw Error('Cantidad entre 1 y el stock de muestra.');return items.some(x=>x.lotId===id)?items.map(x=>x.lotId===id?{...x,qty}:x):[...items,{lotId:id,qty}]}
