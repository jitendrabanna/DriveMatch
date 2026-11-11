type Data=Record<string,any>;
export function CustomerProfileSummary({data}:{data:Data}){
 const f=data.financialProfile;
 return <div className="two-col customer-summary">
  <section className="card" aria-label="Customer Profile"><h2>Customer Profile</h2><CustomerProfileFields data={data}/></section>
  <section className="card" aria-label="Financial Summary — Simulated"><h2>Financial Summary — Simulated</h2>
   {f.data_source==='DECLARED_DEMO'&&<small>Declared correction · v{f.version}</small>}
   <FinancialProfileFields profile={f}/>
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

export function CustomerProfileFields({data}:{data:Data}){
 const c=data.customer||{},a=data.address,e=data.employment;
 return <dl>
  <dt>Name</dt><dd>{shown(c.name)}</dd><dt>Customer reference</dt><dd>{shown(c.code)}</dd>
  <dt>Mobile number</dt><dd>{shown(c.mobile)}</dd><dt>Email</dt><dd>{shown(c.email)}</dd><dt>Date of birth</dt><dd>{dateOnly(c.dateOfBirth)}</dd>
  {c.aadhaarMasked&&<><dt>Aadhaar</dt><dd>{c.aadhaarMasked}</dd></>}{c.panMasked&&<><dt>PAN</dt><dd>{c.panMasked}</dd></>}
  <dt>Address</dt><dd>{shown(a?.address)}</dd><dt>City / state</dt><dd>{shown(a?.city)} / {shown(a?.state)}</dd>
  {a?.postal_code&&<><dt>Postal code</dt><dd>{a.postal_code}</dd></>}{a?.country&&<><dt>Country</dt><dd>{a.country}</dd></>}
  <dt>Employment</dt><dd>{shown(e?.employment_type?.replaceAll('_',' '))}</dd><dt>Employer / business</dt><dd>{shown(e?.employer)}</dd><dt>Occupation</dt><dd>{shown(e?.occupation)}</dd>
  {e?.city&&<><dt>Employment city</dt><dd>{e.city}</dd></>}{e?.start_date&&<><dt>Employment start date</dt><dd>{dateOnly(e.start_date)}</dd></>}
 </dl>;
}

export function FinancialProfileFields({profile:f}:{profile:Data}){
 return <dl>
  <dt>Net monthly income</dt><dd>{money(f.net_income)}</dd><dt>Other monthly income</dt><dd>{money(f.other_income)}</dd>
  <dt>Existing loan EMI / month</dt><dd>{money(f.total_existing_emi)}</dd><dt>Other monthly obligations</dt><dd>{money(f.other_obligations)}</dd>
  <dt>Illustrative credit score</dt><dd>{shown(f.score)}</dd>
  {f.turnover!==null&&f.turnover!==undefined&&<><dt>Turnover</dt><dd>{money(f.turnover)}</dd></>}
 </dl>;
}
