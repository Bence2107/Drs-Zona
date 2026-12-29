import { Injectable, inject } from '@angular/core';
import { apiBrandsGetAllGet$Json } from '../../api/functions';
import { map } from 'rxjs/operators';
import { BrandListDto } from '../../api/models/brand-list-dto';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ApiConfiguration } from '../../api/api-configuration';

@Injectable({
  providedIn: 'root',
})
export class BrandsService {
  protected readonly http = inject(HttpClient);
  protected readonly apiConfig = inject(ApiConfiguration);

  getAllBrands(): Observable<BrandListDto[]> {
    return apiBrandsGetAllGet$Json(this.http, this.apiConfig.rootUrl).pipe(
      map((response) => {
        const body = response.body as any;
        return body.value as BrandListDto[];
      }),
    );
  }
}
