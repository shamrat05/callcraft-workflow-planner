const fields = {request:160,source:100,destination:100,owner:100,nextAction:200,reply:600};
export function validatePlan(input) {
 const data={};
 for(const [key,limit] of Object.entries(fields)){
  const value=input?.[key];
  if(typeof value!=='string'||!value.trim()||value.trim().length>limit)throw new RangeError(`Check ${key}.`);
  data[key]=value.trim();
 }
 if(!['enquiry','approval','support'].includes(input.type))throw new RangeError('Choose a request type.');
 return {...data,type:input.type};
}
export function createPlanRunner(){
 let record=null;
 const snapshot=()=>record?structuredClone(record):null;
 return{
  run(input,{failConnection=false}={}){
   const plan=validatePlan(input);
   const key=JSON.stringify(plan);
   if(record?.key===key)return{record:snapshot(),duplicate:true};
   record={id:'WF-001',key,plan,status:failConnection?'failed':'ready',attempts:1,taskCount:failConnection?0:1,events:['Request captured','Rules checked',failConnection?'Connection test failed':'Reply and task prepared']};
   return{record:snapshot(),duplicate:false};
  },
  retry(){if(!record||record.status!=='failed')throw new Error('No failed connection to retry.');record.status='ready';record.attempts++;record.taskCount=1;record.events.push('Connection restored','Original task prepared');return snapshot();},
  stop(){if(!record||['stopped','complete'].includes(record.status))throw new Error('No active workflow.');record.status='stopped';record.taskCount=0;record.events.push('Follow-up stopped');return snapshot();},
  complete(){if(record?.status!=='ready')throw new Error('No prepared task.');record.status='complete';record.events.push('Task marked complete');return snapshot();},
  reset(){record=null;},inspect:snapshot,
 };
}
export function planMarkdown(input){
 const plan=validatePlan(input);
 const line=value=>value.replaceAll('\r','').replaceAll('\n',' ');
 return `# ${line(plan.request)}\n\nPrepared with CallCraft Studio's workflow planner.\n\n## The route\n\n- Trigger: ${line(plan.source)} receives a ${plan.type} request.\n- Destination: ${line(plan.destination)}\n- Responsible team: ${line(plan.owner)}\n- Next action: ${line(plan.nextAction)}\n\n## Reply for approval\n\n${plan.reply}\n\n## Operating rules\n\n- Keep one record for a repeated request. Confirm the repeat identifier before building.\n- Keep the original request if a connection fails. Alert the responsible team.\n- Retry the original action after restoring the connection, or hand over manually.\n- Let the owner stop further follow-up.\n\n## Before connecting the tools\n\nConfirm account access, field mapping, permissions, expected volume, message approval and acceptance checks.\n\nhttps://callcraftstudio.com/tools/workflow-planner/\n`;
}
