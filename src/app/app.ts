import { Component, signal, OnInit,HostListener, inject } from '@angular/core';
import { RouterOutlet} from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { OverlayComponent } from './overlay/overlay-component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,OverlayComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('angularpwa');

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
}
