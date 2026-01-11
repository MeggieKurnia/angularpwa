import { Component, inject, PLATFORM_ID, AfterViewInit, HostListener, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule , isPlatformBrowser} from '@angular/common';
import { Servicelogin } from './servicelogin';
import { Router } from '@angular/router';
import { OverlayService } from '../overlay/overlay-service';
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
  isloading = signal(false);
  service = inject(Servicelogin)
  loginForm: FormGroup;
  srvmenu = inject(AuthServiceMenu);
  router = inject(Router);
  overlay = inject(OverlayService);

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
          const elements = document.querySelectorAll('.lg-badge-container');

          // loop dan remove masing-masing
          elements.forEach(el => el.remove());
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
    this.overlay.show();
    const {email,password} = this.loginForm.value;
    var req = await this.service.onLogin(email,password);
    if((req as any)['status'] == true){
      const user = (req as any);
      delete user.data.user.username;
      this.srvmenu.setMenu(user.data.user);
      localStorage.setItem("user",JSON.stringify(user.data.user));
      //this.router.navigate(['welcome']);
      setTimeout(()=>{
        this.overlay.hide();
        window.location.reload();
      },1000);
    }else{
      alert("ERROR LOGIN");
    }
  }

  @HostListener('window:beforeinstallprompt', ['$event'])
  onBeforeInstallPrompt(event: any) {
    this.deferredPrompt = event;
    this.showInstall = true;

    const el = document.getElementById('pwaInstallToast');
    this.installToast = new bootstrap.Toast(el, { autohide: false });
    this.installToast?.show();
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
