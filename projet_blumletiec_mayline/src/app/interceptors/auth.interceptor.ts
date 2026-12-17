
import {
  HttpBackend,
  HttpClient,
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';

import { inject } from '@angular/core';
import { Store } from '@ngxs/store';

import { catchError, switchMap, throwError } from 'rxjs';

import { AuthState } from '../states/auth/auth.state';
import { RefreshTokens, Logout } from '../states/auth/auth.actions';
import { ReponseRenouvellement } from '../services/inscription';
import { environment } from '../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(Store);

  // Client HTTP indépendant pour éviter de rappeler cet intercepteur
  // lors de la demande de renouvellement.
  const httpBackend = inject(HttpBackend);
  const httpSansIntercepteur = new HttpClient(httpBackend);

  const accessToken = store.selectSnapshot(AuthState.accessToken);

  // Ne modifie pas les requêtes lorsqu'aucun token n'est disponible.
  if (!accessToken) {
    return next(req);
  }

  // N'ajoute pas de token aux requêtes de connexion.
  if (
    req.url.endsWith('/users/login') ||
    req.url.endsWith('/auth/login') ||
    req.url.endsWith('/utilisateur/login')
  ) {
    return next(req);
  }

  // Ajoute le token d'accès à la requête.
  const requeteAuthentifiee = req.clone({
    setHeaders: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return next(requeteAuthentifiee).pipe(
    catchError((erreur: HttpErrorResponse) => {

      // Seule une erreur 401 déclenche le renouvellement.
      if (erreur.status !== 401) {
        return throwError(() => erreur);
      }

      const refreshToken = store.selectSnapshot(AuthState.refreshToken);

      // Sans refresh token, l'utilisateur doit se reconnecter.
      if (!refreshToken) {
        store.dispatch(new Logout());
        return throwError(() => erreur);
      }

      // Demande un nouvel access token au backend.
      return httpSansIntercepteur.post<ReponseRenouvellement>(
        `${environment.apiUrl}/auth/refresh`,
        { refreshToken }
      ).pipe(
        switchMap((reponse) => {

          // Met à jour les tokens dans le Store NGXS.
          return store.dispatch(
            new RefreshTokens({
              accessToken: reponse.accessToken,
              refreshToken: reponse.refreshToken,
            })
          ).pipe(
            switchMap(() => {

              // Relance la requête initiale avec le nouveau token.
              const nouvelleRequete = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${reponse.accessToken}`,
                },
              });

              return next(nouvelleRequete);
            })
          );
        }),

        catchError((erreurRenouvellement) => {

          // Si le refresh token est invalide ou expiré,
          // on déconnecte l'utilisateur.
          store.dispatch(new Logout());

          return throwError(() => erreurRenouvellement);
        })
      );
    })
  );
};
