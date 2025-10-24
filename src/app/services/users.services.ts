import { Injectable } from '@angular/core';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  website?: string;
  company?: string;
}

const PRISTINE_KEY = 'users_pristine_v1';
const PRISTINE_TS_KEY = 'users_pristine_ts_v1';
const PRISTINE_TTL_MS = 60 * 60 * 1000; // 1h

@Injectable({ providedIn: 'root' })
export class UsersService {
  private _working$ = new BehaviorSubject<User[]>([]);
  working$ = this._working$.asObservable();

  constructor(private http: HttpClient) {}

  async loadInitial(): Promise<void> {
    const now = Date.now();
    const ts = Number(localStorage.getItem(PRISTINE_TS_KEY) || 0);
    const cached = localStorage.getItem(PRISTINE_KEY);

    let pristine: User[];

    if (cached && ts && now - ts < PRISTINE_TTL_MS) {
      pristine = JSON.parse(cached);
    } else {
      const apiUsers = await firstValueFrom(
        this.http.get<any[]>('https://jsonplaceholder.typicode.com/users')
      );
      pristine = apiUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        city: u.address?.city,
        website: u.website,
        company: u.company?.name,
      }));
      localStorage.setItem(PRISTINE_KEY, JSON.stringify(pristine));
      localStorage.setItem(PRISTINE_TS_KEY, String(now));
    }

   
    this._working$.next(pristine.map((x) => ({ ...x })));
  }

  add(user: Omit<User, 'id'>) {
    const arr = [...this._working$.value];
    const nextId = (arr.reduce((m, u) => Math.max(m, u.id), 0) || 0) + 1;
    arr.unshift({ id: nextId, ...user });
    this._working$.next(arr);
  }

  update(id: number, changes: Partial<User>) {
    const arr = this._working$.value.map((u) =>
      u.id === id ? { ...u, ...changes } : u
    );
    this._working$.next(arr);
  }

  delete(id: number) {
    const arr = this._working$.value.filter((u) => u.id !== id);
    this._working$.next(arr);
  }

  async resetToPristine() {
    await this.loadInitial();
  }
}
