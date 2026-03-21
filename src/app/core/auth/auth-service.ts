import { computed, inject, Injectable, signal } from '@angular/core';
import { ApiService } from '../services/api-service';
import { Router } from '@angular/router';
import { User } from '../models/auth/user';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly api = inject(ApiService);

  readonly currentUser = signal<User | null>(null);

  readonly isAuthenticated = computed(() => !!this.currentUser());

  constructor() {
    const token = localStorage.getItem('jwtToken');

    if(token) {
      this.refreshUser();
    }
  }

  login(credentials: LoginCredentials) : Observable<UserResponse> {
    return this.api.post<UserResponse>('/user/login', {user: credentials})
      .pipe(
        tap(
          res => this.setAuth(res.user)
        )
      );
  }
  register(credentials: RegisterCredentials) : Observable<UserResponse> {
    return this.api.post<UserResponse>('/user', {user: credentials})
      .pipe(
        tap(
          res => this.setAuth(res.user)
        )
      );
  }
  logout() : Observable<void> {
    return this.api.get<void>('/user/logout').pipe(
      tap(
        _ => this.purgeAuth()
      )
    );
  }
  refreshUser(): void {
    const accessToken = localStorage.getItem("jwtToken");
    const refreshToken = localStorage.getItem("refreshToken");
    const refreshRequest = { accessToken, refreshToken } as UserRefreshRequest;
    this.api.post<UserResponse>('/user/refresh', refreshRequest).subscribe({
      next: (res) => this.setAuth(res.user),
      error: () => this.purgeAuth() // Token invalid/expired
    });
  }

  private setAuth(user: User) : void {
    localStorage.setItem('jwtToken', user.token);
    localStorage.setItem('refreshToken', user.refreshToken!);
    this.currentUser.set(user);
  }

  private purgeAuth() : void {
    localStorage.removeItem('jwtToken');
    this.currentUser.set(null);
  }
}

interface LoginCredentials {
    email: string, 
    password: string
}
interface RegisterCredentials {
    username: string, 
    email: string, 
    password: string
}
interface UserResponse {
  user: User;
}
interface UserRefreshRequest {
  accessToken: string;
  refreshToken: string;
}