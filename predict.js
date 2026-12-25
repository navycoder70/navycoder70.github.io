export function predict(model,lags,index,offer=null){
 if(!Number.isInteger(index)||index<0||index>=50000||lags.length!==600000)throw Error('Invalid series')
 const s=Math.floor(index/500),p=index%500
 return model.calendar.map(([sin,cos,holiday],week)=>{
 const rate=offer??((156+week+3*p+s)%9===0?10+(p%4)*5:0)
 const x=[s,s%5,p,p%10,sin,cos,Number(rate>0),rate,holiday,lags[12*index+week]]
 let total=0
 for(let tree of model.trees){
 while(Array.isArray(tree))tree=x[tree[0]]<=tree[1]?tree[2]:tree[3]
 total+=tree
 }
 return total
 })
}
