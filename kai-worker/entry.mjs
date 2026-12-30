import { WorkerEntrypoint } from 'cloudflare:workers';
import {createKaiCore} from './core.mjs';
import {retrieveKaiKnowledge} from './knowledge.mjs';
const ask=createKaiCore({retrieve:retrieveKaiKnowledge});
export class KaiService extends WorkerEntrypoint {
 async ask(input){return ask(input,this.env);}
}
export default {fetch(){return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});}};
