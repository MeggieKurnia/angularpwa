import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet  } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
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
            console.log('FCM SW registered:', reg);
          })
          .catch(err => {
            console.error('SW register failed:', err);
          });
      });
    }
  }
}
