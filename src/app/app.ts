import { Component, signal, OnInit,HostListener, inject } from '@angular/core';
import { RouterOutlet,Router, NavigationEnd  } from '@angular/router';
import { filter } from 'rxjs/operators';
declare var bootstrap: any;

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('angularpwa');
  deferredPrompt: any = null;
  showInstall = false;
  installToast: any;
  currentUrl = '';
  route = inject(Router);

  constructor(){
    this.route.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.currentUrl = e.urlAfterRedirects;
      });
  }

  ngOnInit(){
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/firebase-messaging-sw.js')
          .then(reg => {
            console.log("FW OK");
          })
          .catch(err => {
            console.error('SW register failed:', err);
          });
      });
    }
  }

  @HostListener('window:beforeinstallprompt', ['$event'])
  onBeforeInstallPrompt(event: any) {
    if(this.currentUrl == '/login'){
      console.log('onbeforeInstallPromp');
      this.deferredPrompt = event;
      this.showInstall = true;

      const el = document.getElementById('pwaInstallToast');
      this.installToast = new bootstrap.Toast(el, { autohide: false });
      this.installToast.show();
    }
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
