export const invalidIdentifierMessage:string;
export const customerNotFoundMessage:string;
export const customerNotUniqueMessage:string;
export const customerLookupUnavailableMessage:string;
export function normalizeCustomerIdentifier(input:string):{type:'MOBILE'|'AADHAAR'|'PAN';value:string}|null;
export function maskCustomerIdentifier(type:'AADHAAR'|'PAN',input:string|null|undefined):string|null;
