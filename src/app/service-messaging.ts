import { Injectable, inject } from '@angular/core';
import { Messaging, getToken } from '@angular/fire/messaging';

@Injectable({ providedIn: 'root' })
export class ServiceMessaging {
  msg = inject(Messaging);

  constructor() {}

  requestPermission() {
    return getToken(this.msg, {
      vapidKey: 'BD-dzxElx9qVm76K7pHG7DEpr4OtYdQKE_XuASQb9nlLDe3no3u-Q2qmUG4LItmNYHk6reLXnQqYUIcruW0bLeE'
    });
  }

}
