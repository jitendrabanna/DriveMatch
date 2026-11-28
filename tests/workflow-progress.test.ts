import {test} from 'node:test';
import assert from 'node:assert/strict';
import {workflowAvailability} from '../web/app/workflow-progress';
test('Navigation needs saved milestones, never a lookup result or a guessed route',()=>{
 assert.deepEqual(workflowAvailability(null),[true,false,false,false,false]);
 assert.deepEqual(workflowAvailability({customerReady:true,financialProfile:{}}),[true,false,false,false,false]);
 const p={app:{id:'saved'},customerReady:false};
 assert.deepEqual(workflowAvailability(p),[true,false,false,false,false]);
 assert.deepEqual(workflowAvailability({...p,customerReady:true}),[true,true,false,false,false]);
 assert.deepEqual(workflowAvailability({...p,customerReady:true,quote:{id:'quote'}}),[true,true,true,false,false]);
 const lead={...p,app:{id:'saved',dm_reference:'DM-test'},customerReady:true,quote:{id:'quote'},requirements:[]};
 assert.deepEqual(workflowAvailability(lead),[true,true,true,true,true]);
 assert.deepEqual(workflowAvailability(lead,true),[true,false,false,false,false]);
 assert.deepEqual(workflowAvailability({...lead,app:{...lead.app,last_submitted_at:'saved'}}),[true,true,true,true,true,true]);
});
