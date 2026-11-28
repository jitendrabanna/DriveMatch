type SavedPurchase=Record<string,any>;

/** Navigation reflects saved milestones. It is not a replacement for server preflight. */
export function workflowAvailability(purchase:SavedPurchase|null|undefined,dirty=false):boolean[] {
    if(!purchase?.app?.id)return [true,false,false,false,false];
    const {app}=purchase;
    if(app.last_submitted_at||app.withdrawn_at)return [true,true,true,true,true,true];
    const customer=!!purchase.customerReady&&!dirty;
    return [true,customer,customer&&!!purchase.quote,customer&&!!app.dm_reference,customer&&!!app.dm_reference];
}
