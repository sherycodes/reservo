import { ReactNode } from 'react';

export interface User {
  _id: string;
  email: string;
}

export interface ApiErrorBody {
  message?: string | string[];
}

export interface Credentials {
  email: string;
  password: string;
}

export interface AuthFormProps {
  title: string;
  description: string;
  submitLabel: string;
  pendingLabel: string;
  passwordHint?: string;
  footer: ReactNode;
  onSubmit: (credentials: Credentials) => Promise<void>;
}
