import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlanRunner,validatePlan,planMarkdown} from '../src/workflow-plan.mjs';
const input={type:'enquiry',request:'Website enquiry',source:'Website form',destination:'Team inbox',owner:'Sales',nextAction:'Review the request',reply:'Thanks for your enquiry.'};
test('planner rejects invalid routes before preparing work',()=>{
 for(const changed of [{type:'unknown'},{request:''},{owner:null},{reply:'a'.repeat(601)}])assert.throws(()=>validatePlan({...input,...changed}),RangeError);
 const runner=createPlanRunner();assert.throws(()=>runner.run({...input,source:''}),RangeError);assert.equal(runner.inspect(),null);
});
test('failed connections keep one request; retry prepares one task and repeat cannot duplicate it',()=>{
 const runner=createPlanRunner();const failed=runner.run(input,{failConnection:true});assert.equal(failed.record.status,'failed');assert.equal(failed.record.taskCount,0);
 const ready=runner.retry();assert.equal(ready.taskCount,1);assert.equal(ready.attempts,2);
 const repeated=runner.run(input);assert.equal(repeated.duplicate,true);assert.equal(repeated.record.taskCount,1);assert.equal(repeated.record.attempts,2);
 assert.throws(()=>runner.retry());
});
test('stop prevents follow-up and returned records cannot mutate the runner',()=>{
 const runner=createPlanRunner();const result=runner.run(input);result.record.plan.owner='Changed';assert.equal(runner.inspect().plan.owner,'Sales');
 assert.equal(runner.stop().taskCount,0);assert.equal(runner.run(input).record.status,'stopped');assert.throws(()=>runner.complete());
 runner.reset();assert.equal(runner.inspect(),null);runner.run(input);assert.equal(runner.complete().status,'complete');assert.throws(()=>runner.stop());
});
test('download retains the actual task and approval/recovery checks without invented delivery',()=>{
 const text=planMarkdown({...input,request:'Purchase approval',type:'approval',owner:'Operations'});
 assert.match(text,/Purchase approval/);assert.match(text,/Responsible team: Operations/);assert.match(text,/Retry the original action/);assert.match(text,/Reply for approval/);assert.match(text,/https:\/\/callcraftstudio.com\/tools\/workflow-planner\//);
});
