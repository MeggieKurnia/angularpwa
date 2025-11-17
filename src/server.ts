import { AngularNodeAppEngine,createNodeRequestHandler, writeResponseToNodeResponse, isMainModule } from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import cookieParser from 'cookie-parser';
import { environment } from './environments/environment';
const app = express();
const angularApp = new AngularNodeAppEngine();

/* Paths */
const browserDistFolder = join(import.meta.dirname, '../browser');

app.use(express.json());
app.use(cookieParser());

/* API Proxy */
app.post('/api/:type', async (req, res) => {
  try {
    const type = req.params.type;
    let url = null;

    const api = environment.url_api+':'+environment.portApi;
    let header:Record<string, string> = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
    if (type === 'login') url = 'gen-token';

    const u = type.substring(0,4);
    let method = "POST";
    if(u == "form"){
      const ex = type.split("-");
      // 0-> form 
      // 1-> module
      // 2-> create / update

      
      if(ex[1] == 'outlet'){
        if(ex[2] == 'create') url = "outlet/create";
        if(ex[2] == 'edit'){
          url ="outlet/update/"+req.body['id'];
          method = "PUT";
        }
      }else if(ex[1] == 'customer'){
        if(ex[2] == 'create') url = "customer/create";
        if(ex[2] == 'edit'){
          url = "customer/update/"+req.body['id'];
          method = "PUT";
        }
      }else if(ex[1] == 'rak'){
          const t = req.cookies?.sess_express;
          const x = t.split(".");
          const decodedPayload = JSON.parse(atob(x[1]));
          req.body['outlet_id'] = parseInt(decodedPayload['outlet_id']);
          req.body['username'] = decodedPayload['username'];
          if(ex[2] == 'create') url = "rack/create";
          if(ex[2] == 'edit'){
            url = "rack/update/"+req.body['id'];
            method = "PUT";
          }
      }  
      
      header['Authorization'] = `Bearer ${req.cookies?.sess_express}`;
    }
    if (!url) return res.status(404).json({ status: false, message: 'Unknown API' });

    const backendResponse = await requestHttpBackend(url,method,req.body, header);

    const js = await backendResponse.json();
    
    if (type === 'login' && js?.status) {
      res.cookie('sess_express', js.data['access_token'], {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: js.data['expires_in'] * 1000,
      });
      const token = js.data['access_token'];
      const parts = token.split('.');
      const decodedPayload = JSON.parse(atob(parts[1]));
      js.data.user = decodedPayload;
    }



    return res.status(200).json(js);
  } catch (err) {
    console.error('API Proxy Error:', err);
    return res.status(500).json({ status: false, error: true });
  }
});

app.get('/api/listof/:param', async(req,res)=>{
  var endpoint = '';
  const avail = ['outlet','customer','rak'];
  if(avail.includes(req.params.param)){
    if(req.params.param == 'outlet'){
      endpoint = 'outlet/view';
    }else if(req.params.param == 'customer'){
      endpoint = 'customer/view';
    }else if(req.params.param == 'rak'){
      endpoint = 'rack/view';
    }
  }
  if(!endpoint){
    res.status(200).json({status:false});
  }else{
    const token = req.cookies?.sess_express;
    const header = {
      'Content-Type':'application/json',
      'Authorization':'Bearer '+token
    };
    const t = token.split(".");
    const u = JSON.parse(atob(t[1]));
    const data = await requestHttpBackend(endpoint,'POST',{outlet_id:parseInt(u.outlet_id),username:u.username}, header);
  
    const resp = await data.json();

    if(typeof resp['status'] !== 'undefined'){
      res.status(resp['code']).json(resp);
    }else{
      res.status(200).json({status:false});
    }
  }
});

app.get('/api/get/:slug',async(req,res)=>{
  const slug = req.params.slug;
  const ex = slug.split("-");
  if(["outlet","customer","rak"].includes(ex[1])){
    const id = ex[2];
    let endpoint = "";
    if(ex[1] == "outlet") endpoint = "outlet/view/"+id;
    if(ex[1] == "customer") endpoint = "customer/view/"+id;
    if(ex[1] == "rak") endpoint = "rack/view";

    const token = req.cookies?.sess_express;

    const header = {
                    'Content-Type':'application/json',
                    'Authorization':'Bearer '+token
                  };
    let data;
    if(ex[1] == 'rak'){
      const t = token.split(".");
      const x = JSON.parse(atob(t[1]));
      data = await requestHttpBackend(endpoint,'POST',{outlet_id:parseInt(x.outlet_id),username:x.username,rack_id:parseInt(id)}, header);
    }else{
      data = await requestHttpBackend(endpoint,'GET',null, header);
    }
    const resp = await data.json();
    // console.log(resp);
    if(typeof resp['status'] !== 'undefined'){
      res.status(resp['code']).json(resp);
    }else{
      res.status(200).json({status:false});
    }
  }else{
    res.status(404).send();
  }
});

app.get('/logout',(req,res)=>{
  res.clearCookie('sess_express');
  res.status(200).json({status:true});
});

//delete
app.delete('/api/delete/:type/:param',async(req,res)=>{
  let t = req.params.type;
  if(["customer","outlet","rak"].includes(t)){
    const token = req.cookies?.sess_express;
    if(t == 'rak'){
      t = 'rack';
    }
    const endpoint = t+'/remove/'+req.params.param;
    const header = {
      'Authorization':'Bearer '+token
    };
    const resp = await requestHttpBackend(endpoint,'DELETE',null,header);
    // const r = await resp.text();
    // console.log(r);
    const js = await resp.json();
    if(typeof js['status'] !== 'undefined'){
      res.status(js['code']).json(js);
    }else{
      res.status(500).json({status:false,code:500});
    }
  }else{
    res.status(404).send();
  }
});

app.get('/me', (req, res) => {
  if (req.cookies?.sess_express) {
    return res.json({ status: true });
  }
  return res.json({ status: false });
});

app.use(express.static(browserDistFolder, {
  maxAge: '1y',
  index: false,
  redirect: false,
}));

app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = environment.port || 4000;
  app.listen(port, () => {
    console.log(`SSR + API server ready 👉 ${environment.url}:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);

async function requestHttpBackend(endpoint: string,method: string, body:any, headers: any){
  let u =  environment.url_api+':'+environment.portApi+environment.version_api;
  const url = u+endpoint;
  const opt: any = {
    method:method,
    headers:headers
  };

  if(body){ 
    opt.body = JSON.stringify(body);
  }
  console.log(opt);
  return await fetch(url,opt);
}
