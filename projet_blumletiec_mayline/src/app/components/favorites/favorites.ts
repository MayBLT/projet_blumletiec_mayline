import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Store } from '@ngxs/store';
import { FavoritesState } from '../../states/favorites/favorites.state';
import {
  ToggleFavorite,
  ClearFavorites
} from '../../states/favorites/favorites.actions';

import { Pollution } from '../../models/pollution';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './favorites.html',
  styleUrl: './favorites.css',
})
export class Favorites {

  private readonly store = inject(Store);

  // Récupère la liste réactive des favoris depuis NGXS.
  favoris = this.store.selectSignal(FavoritesState.items);

  /**
   * Retire une pollution de la liste des favoris.
   */
  retirerFavori(pollution: Pollution): void {
    this.store.dispatch(new ToggleFavorite(pollution));
  }

  /**
   * Vide tous les favoris après confirmation.
   */
  viderFavoris(): void {
    if (this.favoris().length === 0) {
      return;
    }

    if (confirm('Voulez-vous vraiment supprimer tous vos favoris ?')) {
      this.store.dispatch(new ClearFavorites());
    }
  }
}