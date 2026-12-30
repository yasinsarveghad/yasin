import { WorkerEntrypoint } from 'cloudflare:workers';
import {createKaiCore} from './core.mjs';
import {retrieveKaiKnowledge,getKaiCatalogItem} from './knowledge.mjs';
import {cardsForQuery,handleKaiAction} from './cards.mjs';
const ask=createKaiCore({retrieve:retrieveKaiKnowledge,catalogItem:getKaiCatalogItem});
export class KaiService extends WorkerEntrypoint {
 async ask(input){const result=await ask(input,this.env);return {...result,cards:cardsForQuery(input,result)};}
 async act(input){return handleKaiAction(input);}
}
export default {fetch(){return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});}};
