// UI-only examples; these are not submitted reports or API contract fields.
export const reportStatuses = ['open','in_review','resolved'];
export const reportCategories = ['contact','address','service','duplicate'];
export const exampleReports = Object.freeze([
  {id:'EX-001',kind:'hospitals',record:'Demo Hospital 01',category:'contact',status:'open',descriptionEn:'Example: the listed contact information may be outdated. Compare with an official source before changing it.',descriptionBn:'উদাহরণ: যোগাযোগের তথ্য পুরোনো হতে পারে। পরিবর্তনের আগে অফিসিয়াল উৎসের সঙ্গে মিলিয়ে দেখুন।'},
  {id:'EX-002',kind:'ambulances',record:'Demo Ambulance 01',category:'service',status:'in_review',descriptionEn:'Example: the listed service description may need correction. Confirm the details with an authorized provider.',descriptionBn:'উদাহরণ: সেবার বিবরণ সংশোধনের প্রয়োজন হতে পারে। অনুমোদিত প্রদানকারীর কাছে যাচাই করুন।'},
  {id:'EX-003',kind:'hospitals',record:'Demo Hospital 02',category:'address',status:'open',descriptionEn:'Example: the address may be incomplete. Check a reliable source before publication.',descriptionBn:'উদাহরণ: ঠিকানা অসম্পূর্ণ হতে পারে। প্রকাশের আগে নির্ভরযোগ্য উৎস যাচাই করুন।'},
  {id:'EX-004',kind:'hospitals',record:'Demo Hospital 03',category:'duplicate',status:'resolved',descriptionEn:'Example of a resolved report state only. No real report was investigated or closed.',descriptionBn:'শুধু নিষ্পত্তি হওয়া রিপোর্টের অবস্থার উদাহরণ। কোনো বাস্তব রিপোর্ট তদন্ত বা বন্ধ করা হয়নি।'},
].map(Object.freeze));
export function summarizeReports(rows) {
  const counts={open:0,in_review:0,resolved:0};
  for(const row of rows) if(reportStatuses.includes(row.status)) counts[row.status]++;
  return counts;
}
export function filterReports(rows,{q='',kind='',status='',category=''}={}) {
  const query=q.trim().toLowerCase();
  return rows.filter(r=>(!kind||r.kind===kind)&&(!status||r.status===status)&&(!category||r.category===category)&&(!query||[r.id,r.record,r.descriptionEn,r.descriptionBn].some(x=>x.toLowerCase().includes(query))));
}
