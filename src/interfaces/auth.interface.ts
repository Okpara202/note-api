// Body sent to POST /api/auth/register and /api/auth/login.
export interface IRegisterInput {
  email: string;
  password: string;
}

export interface ILoginInput {
  email: string;
  password: string;
}

// What we store inside the JWT.
export interface IAuthPayload {
  userId: string;
  email: string;
}

// What register/login send back to the client.
export interface IAuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
  };
}
