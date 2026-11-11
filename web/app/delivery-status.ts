type Delivery = {state?:string;receipt_reference?:string|null};

/** Submission is saved before delivery; only the local receipt confirms delivery. */
export function deliveryStatus(delivery?:Delivery):{description:string;confirmed:boolean} {
    switch(delivery?.state) {
        case 'QUEUED':
        case 'IN_PROGRESS': return {description:'delivery pending.',confirmed:false};
        case 'RETRY_WAIT': return {description:'delivery waiting for retry.',confirmed:false};
        case 'UNKNOWN_RECEIPT': return {description:'delivery awaiting receipt confirmation.',confirmed:false};
        case 'SIMULATED_PENDING': return {description:'delivery confirmation pending with the local simulator.',confirmed:false};
        case 'SIMULATED_SENT': return delivery.receipt_reference
            ? {description:'delivery confirmed by the local simulator.',confirmed:true}
            : {description:'delivery confirmation unavailable.',confirmed:false};
        case 'EXHAUSTED': return {description:'delivery retries exhausted.',confirmed:false};
        case 'BLOCKED': return {description:'delivery blocked.',confirmed:false};
        default: return {description:'delivery status unavailable.',confirmed:false};
    }
}
