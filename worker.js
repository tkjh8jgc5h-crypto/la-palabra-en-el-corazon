import { onRequest } from './functions/api/[[path]].js';
export default {async fetch(request,env,ctx){const p=new URL(request.url).pathname;if(p==='/api'||p.startsWith('/api/'))return onRequest({request,env,waitUntil:ctx.waitUntil.bind(ctx)});return env.ASSETS.fetch(request);}};
