import { AngularNodeAppEngine,createNodeRequestHandler, writeResponseToNodeResponse, isMainModule } from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import sharp from 'sharp';
import { existsSync } from 'fs';
import cookieParser from 'cookie-parser';
import { environment } from './environments/environment';
const bwipjs = require('bwip-js');
const app = express();
const angularApp = new AngularNodeAppEngine();

/* Paths */
const browserDistFolder = join(import.meta.dirname, '../browser');

const cust = express.Router();
app.use(express.json());
app.use(cookieParser());

/* API Proxy */
app.post('/api/:type', async (req, res) => {
  try {
    const type = req.params.type;
    let url = null;

    let header:Record<string, string> = { 'Content-Type': 'application/json'};
    if (type === 'login') url = 'auth/generate-token';
    if (type == 'postfcm'){
      const tx = req.cookies?.sess_express;
      const xx = tx.split(".");
      const decodedPayload = JSON.parse(atob(xx[1]));
      url = 'auth/fcm-token';
      req.body['user_id'] = decodedPayload['user_id'];
      req.body['outlet_id'] = decodedPayload['outlet_id'];
    }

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
      }else if(ex[1] == 'rack'){
          if(ex[2] == 'create') url = "rack/create";
          if(ex[2] == 'edit'){
            url = "rack/update/"+req.body['id'];
            method = "PUT";
          }
          req.body['max_load'] = parseInt(req.body['max_load']);
      }else if(ex[1] == 'user'){
        if(ex[2] == 'create'){
          url = "user/create";
          req.body['service'] = '*';
          req.body['exp_flag'] = 'Y';
          req.body['client_type'] = 'INT';
          req.body['outlet_id'] = parseInt(req.body['outlet_id']);
          req.body['role_id'] = parseInt(req.body['role_id']);
        }
        if(ex[2] == 'edit'){
          url = "user/update/"+req.body['id'];
          req.body['role_id'] = parseInt(req.body['role_id']);
          delete req.body['id'];
          delete req.body['username'];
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
      }else if(ex[1] == 'menu'){
        delete req.body['outlet_id'];
        req.body['sort_order'] = 1;
        req.body['parent_id'] = parseInt(req.body['parent_id']);
        if(ex[2] == 'create') url = "menu/create";
        if(ex[2] == 'edit'){
          url = "menu/update/"+req.body['menu_id'];
          method = "PUT";
        }
      }else if(ex[1] == 'role'){
        delete req.body['outlet_id'];
        if(ex[2] == 'create') url = "role/menu/create";
        if(ex[2] == 'update'){
          url = "role/menu/update/"+req.body['role_id'];
          method = "PUT";
        }
      }else if(ex[1] == 'order'){
        if(ex[2] == 'create') url = "order/create";
        if(ex[2] == 'update'){
          url = "order/update/"+req.body['order_number'];
          method = 'PUT';
        }
        delete req.body['outlet_id'];
        req.body['created_by'] = decodedPayload['username'];
        req.body['customer_id'] = req.body['customer_id'] == '' ? null : req.body['customer_id'];
      }else if(ex[1] == 'orderdetail'){
        req.body['created_by'] = decodedPayload['username'];
        method = "PUT";
        url = "order/update/"+req.body['order_number'];
      }


      header['Authorization'] = `Bearer ${req.cookies?.sess_express}`;
    }
    if(type == 'validate'){
      const tokenkey = getTokenKey();
      header['Authorization'] = `Bearer ${tokenkey}`;
      url = 'customer/validate';
    }

    if (!url) return res.status(404).json({ status: false, message: 'Unknown API' });
    //console.log(url,req.body);
    const backendResponse = await requestHttpBackend(url,method,req.body, header);
    const typeResponse = backendResponse.headers.get("content-type");
    let js;
    if(typeResponse && typeResponse.includes("application/json")){
      js = await backendResponse.json();  
    }else{
      const d = await backendResponse.text();
      js = JSON.parse(d);
    }
    if (type === 'login' && js?.status) {
      let exp = new Date();
      exp.setDate(exp.getDate() + 30);
      if(js.data.user['has_outlet']!=false){
        exp = new Date(parseInt(js.data['expires_in']) * 1000);
      }
      console.log(exp,js.data);
      res.cookie('sess_express', js.data['access_token'], {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        expires: exp,
      });
      const token = js.data['access_token'];
      const parts = token.split('.');
      const decodedPayload = JSON.parse(atob(parts[1]));
      //js.data.user = decodedPayload;
    }

    return res.status(200).json(js);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ status: false, error: true });
  }
});

app.get('/api/listof/:param', async(req,res)=>{
  var endpoint = '';
  const avail = ['outlet','customer','rack','user','service','menu','role','order'];
  if(avail.includes(req.params.param)){
    if(req.params.param == 'outlet'){
      endpoint = 'outlet';
    }else if(req.params.param == 'customer'){
      endpoint = 'customer';
    }else if(req.params.param == 'rack'){
      endpoint = 'rack';
    }else if(req.params.param == 'user'){
      endpoint = 'user';
    }else if(req.params.param == 'service'){
      endpoint = 'service';
    }else if(req.params.param == 'menu'){
      endpoint = 'menu';
    }else if(req.params.param == 'role'){
      endpoint = 'role';
    }else if(req.params.param == 'order'){
      let q:any = '';
      if(typeof req.query['search'] !== 'undefined'){
        if(req.query['search']){
          q = '?search='+req.query['search'];
        }
      }
      if(typeof req.query['page'] !== 'undefined'){
        if(req.query['page']){
          if(q){
            q +='&page='+req.query['page'];
          }else{
            q = '?page='+req.query['page'];
          }
        }
      }

      if(typeof req.query['status'] !== 'undefined'){
        if(req.query['status'] != ''){
          if(q.indexOf("?") !== -1){
            q+='&status='+req.query['status'];
          }else{
            q = '?status='+req.query['status'];
          }
        }
      }

      if(typeof req.query['limit'] !== 'undefined'){
        if(q.indexOf("?") !== -1){
          q+='&limit='+req.query['limit'];
        }else{
          q = '?limit='+req.query['limit'];
        }
      }
      endpoint = q ? 'order-list'+q : 'order-list';
    }
  }
  if(!endpoint){
    res.status(404).json({status:false});
  }else{
    const token = req.cookies?.sess_express;
    const header = {
      'Content-Type':'application/json',
      'Authorization':'Bearer '+token
    };
    const t = token.split(".");
    const u = JSON.parse(atob(t[1]));
    let data = await requestHttpBackend(endpoint,'POST',{}, header);
    const typeResponse = data.headers.get("content-type");
    let js;
    if(typeResponse && typeResponse.includes("application/json")){
      js = await data.json();
    }else{
      const d = await data.text();
      js = JSON.parse(d);
    }
    if(typeof js['status'] !== 'undefined'){
      if(js['code'] == 200){
        if(u['outlet_id'] == 0){
          js.hasoutlet=0;
        }
        js.userdata=u['user_id'];
      }
      res.status(200).json(js);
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
    let endpoint = p;
    let method = 'POST';
    let body: any = {};
    if(ex.length > 1){
      if(p == 'role-menu-view'){
        method = 'GET';
        endpoint = 'bypass/endpoint/menu';
        body = null;
      }else if(p == 'get-endpoint-rak'){
        body = null;
        endpoint = 'bypass/endpoint/rack';
        method = 'GET';
      }else if(p == 'get-endpoint-service'){
        method = 'GET';
        endpoint = 'bypass/endpoint/service';
        body = null;
      }else{
        endpoint = ex.join('/');
      }
    }else{
      if(ex[0] == 'outlet') endpoint = "outlet";
      if(ex[0] == 'idrole') endpoint = "role";
      if(ex[0] == 'service') endpoint = "service";
      if(ex[0] == 'rak') endpoint = "rack";
    }
    
    if(ex[0] == 'outlet'){
      body.active_flag = 'Y';
    }
    if(ex[0] == 'service'){
      body.is_active = 'Y';
    }
    const data = await requestHttpBackend(endpoint,method,body, header);
    const typeResponse = data.headers.get("content-type");
    let js;
    if(typeResponse && typeResponse.includes("application/json")){
      js = await data.json();  
    }else{
      const d = await data.text();
      console.log(d);
      js = JSON.parse(d);
    }
    if(typeof js['status'] !== 'undefined'){
      if(js['code'] == 200){
        if(u['outlet_id'] == 0){
          js.hasoutlet=0;
        }
      }
      res.status(200).json(js);
    }else{
      res.status(200).json({status:false});
    }
  }catch(er){
    console.log(er);
    res.status(500).json({status:false});
  }
});

app.get('/api/get/:slug',async(req,res)=>{
  const slug = req.params.slug;
  const ex = slug.split("-");
  if(["outlet","customer","rack","user","service","menu","role","order"].includes(ex[1])){
    const id = ex[2];
    let endpoint = "";
    if(ex[1] == "outlet") endpoint = "outlet/view/"+id;
    if(ex[1] == "customer") endpoint = "customer/view/"+id;
    if(ex[1] == "rack") endpoint = "rack/view/"+id;
    if(ex[1] == "user") endpoint = "user/view/"+id;
    if(ex[1] == "service") endpoint = "service/view/"+id;
    if(ex[1] == "menu") endpoint = "menu/view/"+id;
    if(ex[1] == "role") endpoint = "bypass/endpoint/role/menu/"+id;
    if(ex[1] == "order"){
        const ordnum = ex[2]+"-"+ex[3]+"-"+ex[4];
       endpoint = "order/"+ordnum+"/status"; 
    }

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
    const typeResponse = data.headers.get("content-type");
    let js;
    if(typeResponse && typeResponse.includes("application/json")){
      js = await data.json();  
    }else{
      const d = await data.text();
      if(!d.includes("404")){
        js = JSON.parse(d);
      }else{
        console.log(d);
        js = {status:false};
      }
    }
    if(typeof js['status'] !== 'undefined'){
      res.status(200).json(js);
    }else{
      res.status(200).json({status:false});
    }
  }else if(['service','rack','role'].includes(ex[2])){
    let id = ex[3];
    let endpoint = "";
    if(ex[2] == "rack") endpoint = "rack/view/"+id;
    if(ex[2] == "service") endpoint = "bypass/endpoint/service/"+id;
    if(ex[2] == "role") endpoint = "bypass/endpoint/role/menu/"+id;

    const token = req.cookies?.sess_express;

    const header = {
                    'Content-Type':'application/json',
                    'Authorization':'Bearer '+token
                  };
    const data = await requestHttpBackend(endpoint,'GET',null, header);
    const typeResponse = data.headers.get("content-type");
    let js;
    if(typeResponse && typeResponse.includes("application/json")){
      js = await data.json();  
    }else{
      const d = await data.text();
      if(!d.includes("404")){
        js = JSON.parse(d);
      }else{
        console.log(d);
        js = {status:false};
      }
    }
    if(typeof js['status'] !== 'undefined'){
      res.status(200).json(js);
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

app.get('/api/delete-fcm',async (req,res)=>{
  try{
    const token = req.cookies?.sess_express;
    if(token){
      const xx = token.split(".");
      const decodedPayload = JSON.parse(atob(xx[1]));
      const url = 'auth/delete-fcm-token/'+decodedPayload['user_id'];
      const header = {
        'Authorization':'Bearer '+token
      };
      const resp = await requestHttpBackend(url,'DELETE',null,header);
      const typeResponse = resp.headers.get("content-type");
      let js;
      if(typeResponse && typeResponse.includes("application/json")){
        js = await resp.json();
      }else{
        const d = await resp.text();
        if(!d.includes("404")){
          js = JSON.parse(d);
        }else{
          js = {status:false};
        }
      }
      if(typeof js['status'] !== 'undefined'){
        res.status(200).json(js);
      }else{
        res.status(500).json({status:false,code:500});
      }
    }else{
      res.status(200).json({status:false});
    }
  }catch (err) {
    console.log(err);
  };
})

//delete
app.delete('/api/delete/:type/:param',async(req,res)=>{
  let t = req.params.type;
  if(["customer","outlet","rack","user","service","menu","role"].includes(t)){
    const token = req.cookies?.sess_express;
    let endpoint = t+'/remove/'+req.params.param;
    if(t == "role") endpoint = "role/remove/"+req.params.param;
    const header = {
      'Authorization':'Bearer '+token
    };
    const resp = await requestHttpBackend(endpoint,'DELETE',null,header);
    const typeResponse = resp.headers.get("content-type");
    let js;
    if(typeResponse && typeResponse.includes("application/json")){
      js = await resp.json();  
    }else{
      const d = await resp.text();
      if(!d.includes("404")){
        js = JSON.parse(d);
      }else{
        js = {status:false};
      }
    }
    if(typeof js['status'] !== 'undefined'){
      res.status(200).json(js);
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
});

app.post('/menux',(req,res)=>{
  const token = req.cookies?.sess_express;
  const sp = token.split(".");
  const u = JSON.parse(atob(sp[1]));
  res.status(200).json({status:true});
});

app.post('/act', (req,res)=>{
  const token = req.cookies?.sess_express;
  const sp = token.split(".");
  const u = JSON.parse(atob(sp[1]));
  res.status(200).json({status:true});
});

app.post('/api/search/:type',async(req,res)=>{
  try{
  const param = req.params.type;
  let endpoint = '';
  let method = 'POST';
  let body = null;
  if(param == 'customer'){
      endpoint = "bypass/endpoint/customer?search="+req.body['v'];
      method = "GET";
      body = null;
  }else{
    body = {};
  }
  const token = req.cookies?.sess_express;
  const header = {
    'Content-Type':'application/json',
    'Authorization':'Bearer '+token
  };

  const resp: any = await requestHttpBackend(endpoint,method,body,header);
  const typeResponse = resp.headers.get("content-type");
  let js;
  if(typeResponse && typeResponse.includes("application/json")){
    js = await resp.json();  
  }else{
    const d = await resp.text();
    if(!d.includes("404")){
        js = JSON.parse(d);
    }else{
      js = {status:false};
    }
  }
  res.status(200).json(js);
  }catch (er){
    console.log(er);
    res.status(500).json({status:false,message:"internal server error"});
  }
});

app.get('/api/userdata',async(req,res)=>{
  try{
    const token = req.cookies?.sess_express;
    if(token){
      const sp = token.split(".");
      const u = JSON.parse(atob(sp[1]));
      res.status(200).send(u);
    }else{
      res.status(200).send(null);
    }
  }catch(er){
    console.log(er);
    res.status(500).send({status:false});
  }
});

app.get('/api/dashboard/:type/:api',async(req,res)=>{
  const type = req.params.type;
  const api = req.params.api;
  const token = req.cookies?.sess_express;
  const header = {
    'Content-Type':'application/json',
    'Authorization':'Bearer '+token
  };
  let endpoint = '';
  if(type == 'master'){
    if(api == 'total-outlet'){
      endpoint = 'dashboard/total/outlets';
    }else if(api == 'total-user-outlet'){
      endpoint = 'dashboard/total/users-outlet';
    }else if(api == 'filter-dashboard'){
      endpoint = 'dashboard/total/orders-outlet?outlet_code='+req.query['outlet_code']+'&year='+req.query['year']+'&status='+req.query['status'];
      console.log(endpoint);
    }
    const resp:any = await requestHttpBackend(endpoint,'GET',null,header);
    const js = await resp.json();
    console.log(js);
    res.status(200).json(js);
  }else{
    res.status(200).json({status:false});
  }
});

app.get('/api/barcode/:q', async (req, res) => {
    const id = req.params.q;
    const schema = req.protocol;
    const host = req.get('host');
    const text = schema+"://"+host+"/order-detail/"+id;
    try {
        const barcodePng = await bwipjs.toBuffer({
            bcid: 'qrcode',
            text: text,
            scale: 7,
            version: 5,
            includetext: false
        });

        // let logoPath = join(process.cwd(), 'dist/browser/assets/logo.png');
        // // Kalau di development
        // if (!existsSync(logoPath)) {
        //     logoPath = join(process.cwd(), 'src/assets/img/icons/brands/google.png');
        // }

        // const logoBuffer = await sharp(logoPath)
        //     .resize(40, 40)
        //     .png()
        //     .toBuffer();

        const finalImage = await sharp(barcodePng)
            //.composite([{ input: logoBuffer, gravity: 'center' }])
            .png()
            .toBuffer();
        const base64 = finalImage.toString('base64');

        res.json({
            base64: `data:image/png;base64,${base64}`,
            mime: 'image/png'
        });

    } catch (err) {
        console.error(err);
        res.status(500).send('Error generating barcode');
    }
});

// cust.get('/searchOutlet',async(req,res)=>{
//   const q = req.query['search'];
//   if(q){
//     if(q == 'tes'){
//       res.status(200).json({status:true,data:null});
//     }else{
//       res.status(200).json({status:true,data:[{outlet_id:1,outlet_name:'abc',address:'jalan x'},{outlet_id:2,outlet_name:'cba',address:'jalan b'}]});
//     }
//   }else{
//     res.status(200).json({status:true,data:null});
//   }
// });

cust.get('/searchOutlet',async(req,res)=>{
  const s = req.query['search'];
  const endpoint = `bypass/endpoint/find/outlet?search=${s}`;

  const resp: any = await requestHttpBackend(endpoint,'GET',null,{'Content-Type':'application/json','api-key':`${getTokenKey()}`});
  const typeResponse = resp.headers.get("content-type");
  let js;
  if(typeResponse && typeResponse.includes("application/json")){
    js = await resp.json();
  }else{
    const d = await resp.text();
    if(!d.includes("404")){
        js = JSON.parse(d);
    }else{
      js = {status:false};
    }
  }
  res.status(200).json(js);
});

cust.get('/service-type', async(req,res)=>{
  const id = req.query['id'];
  const endpoint = 'bypass/endpoint/service/'+id;
  const resp: any = await requestHttpBackend(endpoint,'GET',null,{'Content-Type':'application/json','api-key':`${getTokenKey()}`});
  const typeResponse = resp.headers.get("content-type");
  let js;
  console.log(resp);
  if(typeResponse && typeResponse.includes("application/json")){
    js = await resp.json();
  }else{
    const d = await resp.text();
    if(!d.includes("404")){
        js = JSON.parse(d);
    }else{
      js = {status:false};
    }
  }
  res.status(200).json(js);
});

cust.post('/get-history-order', async(req,res)=>{
  const phone = req.body['phone'];
  const outlet = req.body['outletid'];
  const resp: any = await requestHttpBackend('customer/validate','POST',{phone:phone,outlet_id:outlet},{'Content-Type':'application/json','api-key':`${getTokenKey()}`});
  const typeResponse = resp.headers.get("content-type");
  let js;
  if(typeResponse && typeResponse.includes("application/json")){
    js = await resp.json();
  }else{
    const d = await resp.text();
    if(!d.includes("404")){
        js = JSON.parse(d);
    }else{
      js = {status:false};
    }
  }
  res.status(200).json(js);
});

cust.post('/order',async(req,res)=>{
  const endpoint = 'bypass/endpoint/order';
  const resp: any = await requestHttpBackend(endpoint,'POST',req.body,{'Content-Type':'application/json','api-key':`${getTokenKey()}`});
  const typeResponse = resp.headers.get("content-type");
  let js;
  if(typeResponse && typeResponse.includes("application/json")){
    js = await resp.json();
  }else{
    const d = await resp.text();
    if(!d.includes("404")){
        js = JSON.parse(d);
    }else{
      js = {status:false};
    }
  }
  console.log(js);
  res.status(200).json(js);
});

cust.post('/regist',async(req,res)=>{
  req.body['is_active'] = 'P';
  const endpoint = 'bypass/endpoint/create-customer';
  const resp:any = await requestHttpBackend(endpoint,'POST',req.body,{'Content-Type':'application/json','api-key':`${getTokenKey()}`});
  const typeResponse = resp.headers.get("content-type");
  let js;
  if(typeResponse && typeResponse.includes("application/json")){
    js = await resp.json();
  }else{
    const d = await resp.text();
    if(!d.includes("404")){
        js = JSON.parse(d);
    }else{
      js = {status:false};
    }
  }
  res.status(200).json(js);
});

cust.post('/login', async(req,res)=>{
  const endpoint = 'customer/login';
  const resp:any = await requestHttpBackend(endpoint,'POST',req.body,{'Content-Type':'application/json','api-key':`${getTokenKey()}`})
  const typeResponse = resp.headers.get("content-type");
  let js;
  if(typeResponse && typeResponse.includes("application/json")){
    js = await resp.json();
    if(js.status){
      const url = 'customer/validate';
      const phone = js.data[0]['phone'];
      const req2:any = await requestHttpBackend(url,'POST',{phone:phone},{'Content-Type':'application/json','api-key':`${getTokenKey()}`}); 
      const res2 = await req2.json();
      res2['user'] = js.data;
      if(res2.status || res2.code == 404){
        res.status(200).send(res2);
        return;
      }else{
        res.status(200).send({status:false});
        return;
      }
    }
  }else{
    const d = await resp.text();
    if(!d.includes("404")){
        js = JSON.parse(d);
    }else{
      js = {status:false};
    }
  }
  res.status(200).json(js);
});

cust.get('/outlet', async(req,res)=>{
  const endpoint = `bypass/endpoint/find/outlet`;
  const resp:any = await requestHttpBackend(endpoint,'GET',null,{'Content-Type':'application/json','api-key':`${getTokenKey()}`})
  const typeResponse = resp.headers.get("content-type");
  let js;
  if(typeResponse && typeResponse.includes("application/json")){
    js = await resp.json();
  }else{
    const d = await resp.text();
    if(!d.includes("404")){
        js = JSON.parse(d);
    }else{
      js = {status:false};
    }
  }
  res.status(200).json(js);
});

app.use('/customer',cust);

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

function getTokenKey(){
  return 'yz0X+4bQ2odE3FtEzFVqFaNgvULoE+TEQkOZmeHD5vo3/g4nGAsWZC5tqkNWlzz2902PCGFFa1KQ2igvOFFku+iUDa29IgLNOFqpGMN2hZr95Kq50/lDRsNhA3k=';
}
