self.addEventListener('notificationclick', function(event) {
  console.log('Notif click',event);
  event.notification.close();
  let num = event?.data?.order_number;
  if(!num){
    num = event.notification.data?.FCM_MSG?.data?.order_number;

  }
  // Fokus atau buka tab
  event.waitUntil(
    clients.matchAll({ type: 'window',includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({
            type: 'NAVIGATE',
            url: `/order-detail/${num}`
          });
          return;
        }
      }
      // If the app is not open, open a new window to the specified URL
      if (clients.openWindow) {
        console.log("OPEN NEW TAB");
        return clients.openWindow(`/order-detail/${num}`);
      }
    })
  );
});

importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyC_rMU37aJQrw8RxSP8bpV6woPiMa4j3rs",
  authDomain: "ccbbaa-11704.firebaseapp.com",
  projectId: "ccbbaa-11704",
  messagingSenderId: "668694374896",
  appId: "1:668694374896:web:43e71322dd37e419d81535"
});

const messaging = firebase.messaging();