import { Component, inject, PLATFORM_ID, AfterViewInit, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule , isPlatformBrowser} from '@angular/common';
import { Servicelogin } from './servicelogin';
import { Router } from '@angular/router';
import {AuthServiceMenu} from '@app/auth/auth-service-menu';

declare var $: any;
declare var bootstrap: any;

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
  srvmenu = inject(AuthServiceMenu);
  router = inject(Router);

  deferredPrompt: any = null;
  showInstall = false;
  installToast: any;

  private platformId = inject(PLATFORM_ID);
  private scripts: HTMLScriptElement[] = [];

  ngAfterViewInit(){
    if (isPlatformBrowser(this.platformId)) {
      $(document).ready(()=>{
        setTimeout(()=>{
          this.reInitjs();
        },100)
      });
    }
  }

  reInitjs():void{
    const helper = (window as any).Helpers;
    helper.initPasswordToggle();
  }

  constructor(){
    this.loginForm = this.fb.group({
      email: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
    if (isPlatformBrowser(this.platformId)) {
      const user = localStorage.getItem("user")!;
      if(user){
        localStorage.removeItem("user");
      }
    }
  }

  async onSubmit(){
    if(this.loginForm.invalid){
      return;
    }
    const {email,password} = this.loginForm.value;
    var req = await this.service.onLogin(email,password);
    if((req as any)['status'] == true){
      const user = (req as any);
      delete user.data.user.username;
      this.srvmenu.setMenu(user.data.user);
      localStorage.setItem("user",JSON.stringify(user.data.user));
      //this.router.navigate(['welcome']);
      window.location.reload();
    }else{
      alert("ERROR LOGIN");
    }
  }

  @HostListener('window:beforeinstallprompt', ['$event'])
  onBeforeInstallPrompt(event: any) {
    console.log('onbeforeInstallPromp');
    this.deferredPrompt = event;
    this.showInstall = true;

    const el = document.getElementById('pwaInstallToast');
    this.installToast = new bootstrap.Toast(el, { autohide: false });
    this.installToast.show();
  }

  installPwa() {
    if (!this.deferredPrompt) return;

    this.deferredPrompt.prompt();

    this.deferredPrompt.userChoice.then(() => {
      this.deferredPrompt = null;
      this.installToast?.hide();
    });
  }

  @HostListener('window:appinstalled')
  onInstalled() {
    this.installToast?.hide();
  }


}
