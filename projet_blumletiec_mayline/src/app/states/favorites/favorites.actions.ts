
import { Pollution } from '../../models/pollution';

/**
 * Ajoute une pollution aux favoris.
 */
export class AddFavorite {
  static readonly type = '[Favorites] Add';

  constructor(public pollution: Pollution) {}
}

/**
 * Retire une pollution des favoris à partir de son identifiant.
 */
export class RemoveFavorite {
  static readonly type = '[Favorites] Remove';

  constructor(public pollutionId: number | string) {}
}

/**
 * Supprime tous les favoris.
 */
export class ClearFavorites {
  static readonly type = '[Favorites] Clear';
}

/**
 * Ajoute ou retire une pollution selon sa présence dans les favoris.
 */
export class ToggleFavorite {
  static readonly type = '[Favorites] Toggle';

  constructor(public pollution: Pollution) {}
}
