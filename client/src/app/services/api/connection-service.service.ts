import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ConnectionService {
  private readonly http = inject(HttpClient);

  private apiUrl = '/api/healthcheck/ping';

  checkConnection(): Observable<any> {
    return this.http
      .get(this.apiUrl)
      .pipe(catchError((err) => throwError(() => new Error('Server unreachable:' + err))));
  }
}
