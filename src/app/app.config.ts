  import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection, isDevMode } from '@angular/core';
  import { provideRouter } from '@angular/router';

  import { routes } from './app.routes';
  import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
  import { provideServiceWorker } from '@angular/service-worker';
  import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
  import { importProvidersFrom } from '@angular/core';
  import { authIntercepInterceptor } from './auth-intercep-interceptor';
  import { provideAnimations } from '@angular/platform-browser/animations';
  import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
  import { provideMessaging, getMessaging } from '@angular/fire/messaging';
  import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
  import { environment } from '../environments/environment';

  export const appConfig: ApplicationConfig = {
    providers: [
      provideBrowserGlobalErrorListeners(),
      provideHttpClient(
        withFetch(),
        withInterceptors([authIntercepInterceptor])
      ),
      provideCharts(withDefaultRegisterables()),
      provideFirebaseApp(() => initializeApp(environment.firebase)),
      provideMessaging(() => getMessaging()),
      provideAnimations(),
      provideZonelessChangeDetection(),
      provideRouter(routes), provideClientHydration(withEventReplay()), provideServiceWorker('ngsw-worker.js', {
              enabled: !isDevMode(),
              registrationStrategy: 'registerWhenStable:30000'
            })
    ]
  };
