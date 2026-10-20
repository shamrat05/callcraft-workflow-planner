import test from 'node:test';
import assert from 'node:assert/strict';
import{spawnSync}from'node:child_process';
import{readFileSync}from'node:fs';
const run=(args,input)=>spawnSync(process.execPath,['cli.mjs',...args],{cwd:new URL('../',import.meta.url),input,encoding:'utf8'});
test('file and stdin exports retain the selected process',()=>{
 const file=run(['examples/approval.json']);assert.equal(file.status,0);assert.match(file.stdout,/# Supplier onboarding/);
 const stdin=run(['-'],readFileSync(new URL('../examples/approval.json',import.meta.url),'utf8'));assert.equal(stdin.status,0);assert.equal(stdin.stdout,file.stdout);
});
test('failure report retains the original plan with one recovered task',()=>{
 const result=run(['examples/approval.json','--test-failure']);assert.equal(result.status,0);
 const report=JSON.parse(result.stdout);assert.equal(report.failed.taskCount,0);assert.equal(report.recovered.taskCount,1);assert.equal(report.recovered.id,report.failed.id);
});
test('malformed input and unsupported flags exit unsuccessfully without producing a brief',()=>{
 for(const args of [['-'],['examples/approval.json','--unknown']]){const result=run(args,'{');assert.equal(result.status,1);assert.equal(result.stdout,'');assert.ok(result.stderr.length>0);}
});
