importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyC_rMU37aJQrw8RxSP8bpV6woPiMa4j3rs",
  authDomain: "ccbbaa-11704.firebaseapp.com",
  projectId: "ccbbaa-11704",
  messagingSenderId: "668694374896",
  appId: "1:668694374896:web:43e71322dd37e419d81535"
});

firebase.messaging();

self.addEventListener('notificationclick', function(event) {
  console.log('Notification clicked:', event.notification, event.data);
  event.notification.close();
  let num = event?.data?.order_number;
  if(!num){
    num = event.notification.data?.order_number;

  }
  // Fokus atau buka tab
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus().then(()=> setTimeout(()=>{
              client.navigate(`/order-detail/${num}`)
            },500)
          );
        }
      }
      // If the app is not open, open a new window to the specified URL
      if (clients.openWindow) {
        return clients.openWindow(`/order-detail/${num}`);
      }
    })
  );
});