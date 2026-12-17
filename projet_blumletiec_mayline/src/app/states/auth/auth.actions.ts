export class Login {
  static readonly type = '[Auth] Login';

  constructor(
    public payload: {
      email: string;
      nom: string;
      id?: number;
      role?: string;
      accessToken: string;
      refreshToken: string;
    }
  ) {}
}

export class RefreshTokens {
  static readonly type = '[Auth] Refresh Tokens';

  constructor(
    public payload: {
      accessToken: string;
      refreshToken: string;
    }
  ) {}
}

export class Logout {
  static readonly type = '[Auth] Logout';
}