import { Component, inject, PLATFORM_ID, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule , isPlatformBrowser} from '@angular/common';
import { Servicelogin } from './servicelogin';
import { Router } from '@angular/router';


declare var $: any;
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements AfterViewInit{
  fb = inject(FormBuilder);
  service = inject(Servicelogin)
  loginForm: FormGroup;
  router = inject(Router);

  private platformId = inject(PLATFORM_ID);
  private scripts: HTMLScriptElement[] = [];

   ngAfterViewInit(){
    if (isPlatformBrowser(this.platformId)) {
    const scripts = [
      '/assets/vendor/js/helpers.js',
      '/assets/vendor/libs/jquery/jquery.js',
      '/assets/vendor/js/bootstrap.js',
      '/assets/js/main.js'
    ];

    // Fungsi untuk load script satu per satu
    const loadScript = (src: string) => {
      return new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        script.onload = () => resolve();
        script.onerror = () => reject(`Failed to load ${src}`);
        document.body.appendChild(script);
      });
    };

    // Load semua script berurutan
    scripts.reduce((p, src) => p.then(() => loadScript(src)), Promise.resolve())
      .then(() => {
        $(document).ready(() => {
          (window as any)['Helpers']?.setAutoUpdate(true);
          
        });
      })
      .catch(err => console.error(err));
  }
  }

  constructor(){
    this.loginForm = this.fb.group({
      email: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
    const user = localStorage.getItem("user")!;
    if(user){
      localStorage.removeItem("user");
    }
  }

  async onSubmit(){
    if(this.loginForm.invalid){
      return;
    }
    const {email,password} = this.loginForm.value;
    var req = await this.service.onLogin(email,password);
    if((req as any)['status'] == true){
      const user = (req as any).data;
      localStorage.setItem("user",JSON.stringify((req as any)['data']['user']));
      this.router.navigate(['welcome']);
    }else{
      alert("ERROR LOGIN");
    }
  }


}
