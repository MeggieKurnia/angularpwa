  import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection, isDevMode } from '@angular/core';
  import { provideRouter } from '@angular/router';

  import { routes } from './app.routes';
  import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
  import { provideServiceWorker } from '@angular/service-worker';
  import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
  import { importProvidersFrom } from '@angular/core';
  import { authIntercepInterceptor } from './auth-intercep-interceptor';
  import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

  export const appConfig: ApplicationConfig = {
    providers: [
      provideBrowserGlobalErrorListeners(),
      provideHttpClient(
        withFetch(),
        withInterceptors([authIntercepInterceptor])
      ),
      provideAnimationsAsync(),
      provideZonelessChangeDetection(),
      provideRouter(routes), provideClientHydration(withEventReplay()), provideServiceWorker('ngsw-worker.js', {
              enabled: !isDevMode(),
              registrationStrategy: 'registerWhenStable:30000'
            })
    ]
  };
