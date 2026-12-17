
import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext, createSelector } from '@ngxs/store';

import { Pollution } from '../../models/pollution';
import {
  AddFavorite,
  RemoveFavorite,
  ClearFavorites,
  ToggleFavorite
} from './favorites.actions';

/**
 * Structure des données conservées dans le State des favoris.
 */
export interface FavoritesStateModel {
  items: Pollution[];
}

@State<FavoritesStateModel>({
  name: 'favorites',
  defaults: {
    items: []
  }
})
@Injectable()
export class FavoritesState {

  /**
   * Retourne la liste des favoris.
   */
  @Selector()
  static items(state: FavoritesStateModel): Pollution[] {
    return state.items;
  }

  /**
   * Retourne le nombre de favoris pour le badge de navigation.
   */
  @Selector()
  static countFavorites(state: FavoritesStateModel): number {
    return state.items.length;
  }

  /**
   * Sélecteur mémorisé permettant de vérifier si une pollution
   * précise figure dans les favoris.
   */
  static isFavorite(pollutionId: number) {
    return createSelector(
      [FavoritesState],
      (state: FavoritesStateModel) =>
        state.items.some(item => item.id === pollutionId)
    );
  }

  /**
   * Ajoute une pollution sans créer de doublon.
   * Une pollution sans identifiant ne peut pas être enregistrée.
   */
  @Action(AddFavorite)
  addFavorite(
    ctx: StateContext<FavoritesStateModel>,
    action: AddFavorite
  ): void {
    const state = ctx.getState();
    const pollution = action.pollution;

    if (pollution.id === undefined) {
      return;
    }

    const existeDeja = state.items.some(
      item => item.id === pollution.id
    );

    if (!existeDeja) {
      ctx.setState({
        ...state,
        items: [...state.items, pollution]
      });
    }
  }

  /**
   * Retire une pollution des favoris.
   */
  @Action(RemoveFavorite)
  removeFavorite(
    ctx: StateContext<FavoritesStateModel>,
    action: RemoveFavorite
  ): void {
    const state = ctx.getState();

    ctx.setState({
      ...state,
      items: state.items.filter(
        item => String(item.id) !== String(action.pollutionId)
      )
    });
  }

  /**
   * Vide complètement la liste des favoris.
   */
  @Action(ClearFavorites)
  clearFavorites(
    ctx: StateContext<FavoritesStateModel>
  ): void {
    ctx.setState({
      ...ctx.getState(),
      items: []
    });
  }

  /**
   * Ajoute ou retire une pollution selon son état actuel.
   */
  @Action(ToggleFavorite)
  toggleFavorite(
    ctx: StateContext<FavoritesStateModel>,
    action: ToggleFavorite
  ): void {
    const state = ctx.getState();
    const pollution = action.pollution;

    if (pollution.id === undefined) {
      return;
    }

    const existeDeja = state.items.some(
      item => item.id === pollution.id
    );

    ctx.setState({
      ...state,
      items: existeDeja
        ? state.items.filter(item => item.id !== pollution.id)
        : [...state.items, pollution]
    });
  }
}
