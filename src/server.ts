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

    let header:Record<string, string> = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
    if (type === 'login') url = 'gen-token';

    const u = type.substring(0,4);
    let method = "POST";
    if(u == "form"){
      const ex = type.split("-");
      // 0-> form 
      // 1-> module
      // 2-> create / update

      const t = req.cookies?.sess_express;
      const x = t.split(".");
      const decodedPayload = JSON.parse(atob(x[1]));
      if(ex[1] != 'outlet'){
        req.body['outlet_id'] = decodedPayload['outlet_id'] != 0 ? parseInt(decodedPayload['outlet_id']): parseInt(req.body['outlet_id']);
        //req.body['username'] = decodedPayload['username'];
      }

      if(ex[1] == 'outlet'){
        if(ex[2] == 'create') url = "outlet/create";
        if(ex[2] == 'edit'){
          url ="outlet/update/"+req.body['id'];
          method = "PUT";
        }
        delete req.body['outlet_id'];
      }else if(ex[1] == 'customer'){
        if(ex[2] == 'create') url = "customer/create";
        if(ex[2] == 'edit'){
          url = "customer/update/"+req.body['id'];
          method = "PUT";
        }
      }else if(ex[1] == 'rak'){
          if(ex[2] == 'create') url = "rack/create";
          if(ex[2] == 'edit'){
            url = "rack/update/"+req.body['id'];
            method = "PUT";
          }
      }else if(ex[1] == 'user'){
        if(ex[2] == 'create'){
          url = "user/create";
          req.body['service'] = '*';
          req.body['exp_flag'] = 'Y';
          req.body['active_flag'] = 'Y';
          req.body['client_type'] = 'INT';
          req.body['outlet_id'] = parseInt(req.body['outlet_id']);
        }
        if(ex[2] == 'edit'){
          url = "customer/update/"+req.body['id'];
          method = "PUT";
        }
      }else if(ex[1] == 'service'){
        if(ex[2] == 'create') url = "service/create";
        if(ex[2] == 'edit'){
          url = "service/update/"+req.body['id'];
          method = "PUT";
        }
        req.body['price'] = parseInt(req.body['price']);
        req.body['duration'] = parseInt(req.body['duration']);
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
        maxAge: 30 * 24 * 60 * 60 * 1000,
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
  const avail = ['outlet','customer','rak','user','service','menu'];
  if(avail.includes(req.params.param)){
    if(req.params.param == 'outlet'){
      endpoint = 'outlet/view';
    }else if(req.params.param == 'customer'){
      endpoint = 'customer/view';
    }else if(req.params.param == 'rak'){
      endpoint = 'rack/view';
    }else if(req.params.param == 'user'){
      endpoint = 'user/view';
    }else if(req.params.param == 'service'){
      endpoint = 'service/view';
    }else if(req.params.param == 'menu'){
      endpoint = 'role/menu/view';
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
    let data = await requestHttpBackend(endpoint,'POST',{}, header);
   
    const resp = await data.json();
    if(u['outlet_id'] == 0){
      resp.hasoutlet=0;
    }
    if(typeof resp['status'] !== 'undefined'){
      res.status(resp['code']).json(resp);
    }else{
      res.status(200).json({status:false});
    }
  }
});

app.get('/api/master/:param', async(req,res)=>{
  try{
    const p = req.params.param;
    const ex = p.split("-");
    const token = req.cookies?.sess_express;
    const sp = token.split(".");
    const u = JSON.parse(atob(sp[1]));
    const header = {
      'Content-Type':'application/json',
      'Authorization':'Bearer '+token
    };
    let endpoint = req.params.param;
    if(ex.length > 1){
      endpoint = ex[0]+"/"+ex[1];
    }
    let body;
    if(ex[0] == 'outlet'){
      body = {active_flag:'Y'};
    }
    const data = await requestHttpBackend(endpoint,'POST',body, header);
    
    const resp = await data.json();
    res.status(resp['code']).json(resp);
  }catch(er){
    res.status(500).json({status:false});
  }
});

app.get('/api/get/:slug',async(req,res)=>{
  const slug = req.params.slug;
  const ex = slug.split("-");
  if(["outlet","customer","rak","user","service"].includes(ex[1])){
    const id = ex[2];
    let endpoint = "";
    if(ex[1] == "outlet") endpoint = "outlet/view/"+id;
    if(ex[1] == "customer") endpoint = "customer/view/"+id;
    if(ex[1] == "rak") endpoint = "rack/view/"+id;
    if(ex[1] == "user") endpoint = "user/view/"+id;
    if(ex[1] == "service") endpoint = "service/view/"+id;

    const token = req.cookies?.sess_express;

    const header = {
                    'Content-Type':'application/json',
                    'Authorization':'Bearer '+token
                  };
    //let data;
    // if(ex[1] == 'rak'){
    //   const t = token.split(".");
    //   const x = JSON.parse(atob(t[1]));
    //   data = await requestHttpBackend(endpoint,'GET',{outlet_id:parseInt(x.outlet_id),username:x.username,rack_id:parseInt(id)}, header);
    // }else if(ex[1] == 'user'){
    //   data = await requestHttpBackend(endpoint,'POST',{user_id:parseInt(id)},header);
    // }else{
    const data = await requestHttpBackend(endpoint,'GET',null, header);
    //}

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
  if(["customer","outlet","rak","user","service"].includes(t)){
    const token = req.cookies?.sess_express;
    if(t == 'rak'){
      t = 'rack';
    }
    const endpoint = t+'/remove/'+req.params.param;
    const header = {
      'Authorization':'Bearer '+token
    };
    const resp = await requestHttpBackend(endpoint,'DELETE',null,header);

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

app.get('/cekoutlet',(req,res)=>{
    if (req.cookies?.sess_express) {
      const t = req.cookies?.sess_express;
      const x = t.split(".");
      const decodedPayload = JSON.parse(atob(x[1]));
      if(decodedPayload['outlet_id'] == 0){
        res.json({ status: true });
      }else{
        res.json({ status: false });
      }
    }else{
      res.json({ status: false });
    }
})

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
  console.log(url,opt);
  return await fetch(url,opt);
}
