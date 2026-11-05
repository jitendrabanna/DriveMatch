import { Tx,requireValue } from './platform.js';

export function sampleFilename(typeCode:string,reference:string) {
    requireValue(['BOOKING','TOKEN','APPLICATION'].includes(typeCode) && /^DM-\d{4}-\d+$/.test(reference), 'Sample filename metadata is invalid.');
    return `${typeCode.toLowerCase()}-${reference}.pdf`;
}

// Identify registered samples from immutable bytes, never from the uploaded name.
// Do not disclose another purchase's reference or customer in recovery messages.
export async function sampleSourceIssue(tx:Tx,sha256:string,applicationId:string,documentTypeId:string,documentName:string,quoteId?:string) {
    const source=await tx.selectFrom('document_fixtures as f').innerJoin('document_types as t','t.id','f.document_type_id')
        .select(['f.application_id','f.document_type_id','f.quote_id','t.name']).where('f.sha256','=',sha256).executeTakeFirst();
    if(!source) return null;
    if(source.application_id!==applicationId) return 'This sample belongs to another purchase. Get demo sample documents for this lead, then choose replacement.';
    if(source.document_type_id!==documentTypeId) return `This is a ${source.name} file. Choose replacement and upload the ${documentName} sample for this purchase.`;
    if(source.quote_id && source.quote_id!==quoteId) return 'This sample belongs to an earlier quotation. Get new demo sample documents for this lead, then choose replacement.';
    return null;
}
