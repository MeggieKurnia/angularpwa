import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import * as bodyParser from 'body-parser';
import { join } from 'node:path';
import cookieParser from 'cookie-parser';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();

const angularApp = new AngularNodeAppEngine();
app.use(express.json());
app.use(cookieParser());


app.post("/api/:type",async (req,res)=>{
  const paramx = req.params.type;
  const host = "http://localhost:8080/api/v1/int-service/"; //backend golang
  var url = null;
  if(paramx == "login"){
    url = host+"gen-token";
  }
  if(url != null){
    const data = await fetch(url,{
      headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
      },
      method:"POST",
      body:JSON.stringify(req.body)
    });
    const js = await data.json();
    if(paramx == "login"){
      if(js['status'] == true){
        res.cookie('sess_express',js.data['access_token'],{
          httpOnly: true,
          secure: false,
          sameSite: 'lax',
          maxAge: js.data['expires_in'] * 1000
        });
      }
    }
    const code = res.statusCode;
    return res.status(code).json(js);
  }
  return res.status(401).send();
});

app.get("/api/:type",async (req,res)=>{
  res.status(200).send();
});

app.get("/me",(req, res)=>{
  if(req.cookies?.sess_express){
    res.json({status:true});  
  }else{
    res.json({status:false});
  }
});
/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  const cookie = req.cookies?.sess_express ?? null;
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
