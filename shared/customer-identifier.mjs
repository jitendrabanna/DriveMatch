// Identifiers stay strings so leading zeroes are never lost. No fuzzy matching.
// Pure input/display contract shared with the browser; no server dependencies.
export const invalidIdentifierMessage='Enter a 10-digit mobile number, 12-digit Aadhaar number or valid PAN (for example, DEMOA0001A).';
export const customerNotFoundMessage='No customer record found. Check the entered details and try again.';
export const customerNotUniqueMessage='This identifier is not unique. Enter another mobile, Aadhaar or PAN number.';
export const customerLookupUnavailableMessage='Customer lookup is temporarily unavailable. Press Enter to try again.';
export function normalizeCustomerIdentifier(input) {
 if(input.length>40)return null;
 const text=input.trim();
 if (/^[a-z]{5}[0-9]{4}[a-z]$/i.test(text)) return {type:'PAN',value:text.toUpperCase()};
 // Common pasted numeric separators, including non-breaking spaces and dashes.
 if (!/^[0-9+\s()\-\u2010-\u2015]+$/.test(text)) return null;
 const digits=text.replace(/[\s()\-\u2010-\u2015]/g,'');
 if (/^\+91[0-9]{10}$/.test(digits)) return {type:'MOBILE',value:digits.slice(3)};
 if (/^[0-9]{10}$/.test(digits)) return {type:'MOBILE',value:digits};
 if (/^[0-9]{12}$/.test(digits)) return {type:'AADHAAR',value:digits};
 return null;
}

export function maskCustomerIdentifier(type,input) {
 if(!input)return null;
 const normalized=normalizeCustomerIdentifier(input);
 if(normalized?.type!==type)return null;
 return (type==='AADHAAR'?'•••• •••• ':'••••••')+normalized.value.slice(-4);
}
