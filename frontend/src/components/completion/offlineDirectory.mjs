export const SNAPSHOT_KEY = 'abhoy.demo.directory.v1';
export const MAX_AGE = 24 * 60 * 60 * 1000;
const clean = (v, max) => typeof v === 'string' && v.length <= max;
export async function collectDirectory({getHospitals,getAmbulances,getHotlines}, now=Date.now()) {
  const entries=[];
  for (const [kind, load] of [['hospital',getHospitals],['ambulance',getAmbulances]]) {
    let total=null, count=0; const seen=new Set();
    for(let page=1;page<=10;page++){
      const result=await load({page,limit:100});
      const p=result?.meta?.pagination;
      if(result?.success!==true || result.meta.data_mode!=='demo' || !Array.isArray(result.data) ||
         !p || p.page!==page || p.limit!==100 || !Number.isInteger(p.total) || p.total<0 || p.total>1000 ||
         p.total_pages!==Math.ceil(p.total/100) || (total!==null && total!==p.total)) throw Error('Incomplete demo directory');
      total=p.total;
      for(const r of result.data){
        if(r?.is_demo!==true || r.calling_enabled!==false || r.public_phone!==null ||
           !clean(r.id,50) || seen.has(r.id) || !clean(r.name_en,200) || !r.name_en ||
           !clean(r.area,150) || !clean(r.district,150) ||
           (r.name_bn!=null && !clean(r.name_bn,200))) throw Error('Unsafe demo record');
        seen.add(r.id); count++;
        entries.push({kind,name:r.name_en,bn:r.name_bn??'',area:r.area,district:r.district});
      }
      if(page>=p.total_pages) break;
    }
    if(count!==total) throw Error('Incomplete demo directory');
  }
  const h=await getHotlines();
  if(h?.success!==true || h.meta?.data_mode!=='demo' || !Array.isArray(h.data) || h.data.length!==0) throw Error('Unsafe hotline directory');
  return {version:1,savedAt:now,entries};
}
