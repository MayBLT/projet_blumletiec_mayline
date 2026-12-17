import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';

import { provideRouter } from '@angular/router';
import { provideClientHydration } from '@angular/platform-browser';

import {
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';

import { provideStore } from '@ngxs/store';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';

import { routes } from './app.routes';
import { AuthState } from './states/auth/auth.state';
import { FavoritesState } from './states/favorites/favorites.state';
import { authInterceptor } from './interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(),

    // Configure les requêtes HTTP et l'intercepteur JWT.
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor])
    ),

    // Enregistre les States et active leur persistance.
    provideStore(
      [AuthState, FavoritesState],
      withNgxsStoragePlugin({
        keys: ['auth', 'favorites'],
      })
    ),
  ],
};