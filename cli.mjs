import {readFile} from 'node:fs/promises';
import {planMarkdown,createPlanRunner} from './src/workflow-plan.mjs';
const [path,...options]=process.argv.slice(2);
if(!path||options.some(value=>!['--test-failure','--json'].includes(value))){
 console.error('Usage: node cli.mjs <workflow.json|-> [--test-failure] [--json]');process.exitCode=1;
}else{
 try{
  let source;if(path==='-'){source='';for await(const chunk of process.stdin)source+=chunk;}else source=await readFile(path,'utf8');
  const input=JSON.parse(source);
  if(options.includes('--test-failure')){
   const runner=createPlanRunner();runner.run(input,{failConnection:true});
   console.log(JSON.stringify({failed:runner.inspect(),recovered:runner.retry()},null,2));
  }else if(options.includes('--json'))console.log(JSON.stringify(createPlanRunner().run(input).record,null,2));
  else process.stdout.write(planMarkdown(input));
 }catch(error){console.error(error instanceof SyntaxError?'The input must be valid JSON.':error.message);process.exitCode=1;}
}
