type Data=Record<string,any>;
function ProfileIcon({financial=false}:{financial?:boolean}) {
 return <span className="customer-panel-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" focusable="false">{financial?<><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 8V6a2 2 0 0 1 2-2h13M16 11h5v5h-5a2 2 0 0 1 0-5Z"/></>:<><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>}</svg></span>;
}
export function CustomerProfileSummary({data,loading=false}:{data:Data|null;loading?:boolean}){
 const f=data?.financialProfile;
 return <div className="customer-summary" aria-busy={loading}>
  <section className="card customer-profile-panel" aria-label="Customer Profile"><div className="customer-panel-heading"><ProfileIcon/><h2>Customer Profile</h2>{!data&&!loading&&<small>Awaiting lookup</small>}</div><CustomerProfileFields data={data}/></section>
  <section className="card customer-financial-panel" aria-label="Financial Summary — Simulated"><div className="customer-panel-heading"><ProfileIcon financial/><h2 aria-label="Financial Summary — Simulated">Financial Summary</h2><span className="badge">Simulated</span></div>
   <FinancialProfileFields profile={f} empty={!data}/>
   {f?.data_source==='DECLARED_DEMO'&&<small>Declared correction · v{f.version}</small>}
  </section>
 </div>;
}
const shown=(value:unknown)=>value===null||value===undefined||value===''?'Not supplied':String(value);
const money=(value:unknown)=>{
 if(value===null||value===undefined||value==='')return 'Not supplied';
 const [whole,fraction='']=String(value).split('.');
 return '₹'+BigInt(whole).toLocaleString('en-IN')+'.'+fraction.padEnd(2,'0');
};
const dateOnly=(value:unknown)=>{
 if(!value)return 'Not supplied';
 const text=String(value).slice(0,10);
 return /^\d{4}-\d{2}-\d{2}$/.test(text)?text.split('-').reverse().join('/'):'Not supplied';
};
export function CustomerProfileFields({data}:{data:Data|null}){
 const c=data?.customer||{},a=data?.address,e=data?.employment;
 const fields=[['Name',shown(c.name)],['Customer reference',shown(c.code)],['Mobile number',shown(c.mobile)],['Email',shown(c.email)],['Date of birth',dateOnly(c.dateOfBirth)],['Aadhaar',shown(c.aadhaarMasked)],['PAN',shown(c.panMasked)],['Country',shown(a?.country)],['City / state',a?.city||a?.state?shown(a?.city)+' / '+shown(a?.state):'Not supplied'],['Employment',shown(e?.employment_type?.replaceAll('_',' '))],['Employer / business',shown(e?.employer)],['Occupation',shown(e?.occupation)],['Address',shown(a?.address)]];
 // Retain additional supported source fields rather than silently dropping them.
 if(a?.postal_code)fields.push(['Postal code',a.postal_code]);
 if(e?.city)fields.push(['Employment city',e.city]);
 if(e?.start_date)fields.push(['Employment start date',dateOnly(e.start_date)]);
 return <dl className="customer-fields">{fields.map(([label,value])=><div className={label==='Address'?'customer-field customer-field-wide':'customer-field'} key={label}><dt>{label}</dt><dd>{data?value:'—'}</dd></div>)}</dl>;
}
export function FinancialProfileFields({profile:f,empty=false}:{profile?:Data;empty?:boolean}){
 const fields=[['Net monthly income',money(f?.net_income)],['Other monthly income',money(f?.other_income)],['Existing loan EMI / month',money(f?.total_existing_emi)],['Other monthly obligations',money(f?.other_obligations)],['Illustrative credit score',shown(f?.score)]];
 if(f?.turnover!==null&&f?.turnover!==undefined)fields.push(['Turnover',money(f.turnover)]);
 return <dl className="customer-financial-fields">{fields.map(([label,value])=><div className="customer-field" key={label}><dt>{label}</dt><dd>{empty?'—':value}</dd></div>)}</dl>;
}
