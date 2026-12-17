
import { State, Action, StateContext, Selector } from '@ngxs/store';
import { Injectable } from '@angular/core';

import { Login, Logout, RefreshTokens } from './auth.actions';
import { AuthStateModel, UserProfile } from './auth.models';

@State<AuthStateModel>({
  name: 'auth',
  defaults: {
    user: null,
    isAuthenticated: false,
    accessToken: null,
    refreshToken: null,
  },
})
@Injectable()
export class AuthState {

  @Selector()
  static user(state: AuthStateModel): UserProfile | null {
    return state.user;
  }

  @Selector()
  static isAuthenticated(state: AuthStateModel): boolean {
    return state.isAuthenticated;
  }

  @Selector([AuthState.user])
  static username(user: UserProfile | null): string | null {
    return user ? user.nom : null;
  }

  @Selector()
  static accessToken(state: AuthStateModel): string | null {
    return state.accessToken;
  }

  @Selector()
  static refreshToken(state: AuthStateModel): string | null {
    return state.refreshToken;
  }

  // Enregistre les informations et les tokens après connexion.
  @Action(Login)
  login(ctx: StateContext<AuthStateModel>, action: Login): void {
    const user: UserProfile = {
      id: action.payload.id ?? 0,
      email: action.payload.email,
      nom: action.payload.nom,
      role: action.payload.role ?? 'user',
    };

    ctx.patchState({
      user,
      isAuthenticated: true,
      accessToken: action.payload.accessToken,
      refreshToken: action.payload.refreshToken,
    });
  }

  // Met à jour les tokens après leur renouvellement.
  @Action(RefreshTokens)
  refreshTokens(
    ctx: StateContext<AuthStateModel>,
    action: RefreshTokens
  ): void {
    ctx.patchState({
      accessToken: action.payload.accessToken,
      refreshToken: action.payload.refreshToken,
    });
  }

  // Déconnecte l'utilisateur et efface ses tokens.
  @Action(Logout)
  logout(ctx: StateContext<AuthStateModel>): void {
    ctx.patchState({
      user: null,
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,
    });
  }
}
