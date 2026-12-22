import {
  Injectable
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';

import {
  Observable,
  map,
  of,
  tap,
  shareReplay
} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PropertyService {


  private readonly API_URL =
'https://api.acchasolution.com/api/properties'

// 'http://localhost:5000/api/properties';


  // =========================================================
// FAST PROPERTY CACHE
// =========================================================

private propertiesCache: any | null = null;

private propertiesRequest$:
  Observable<any[]> | null = null;

constructor(
    private http: HttpClient
  ) {}


  // =========================================================
  // CREATE
  // =========================================================

addProperty
(
  propertyData: any
): 
Observable<any> 
{

  return this.http.post(
    this.API_URL,
    propertyData
  ).pipe(
    tap(() => {
      this.invalidateHomePropertiesCache();
    })
  );
}


  // =========================================================
  // UPDATE
  // =========================================================

updateProperty(
  id: string,
  propertyData: any
): Observable<any> {
  return this.http
    .put(
      `${this.API_URL}/${encodeURIComponent(id)}`,
      propertyData
    )
    .pipe(
      tap(() => {
        this.invalidateHomePropertiesCache();
      })
    );
}

  // =========================================================
// UPDATE OWN PROPERTY
// =========================================================

updateMyProperty(
  id: string,
  propertyData: any
): Observable<any> {
  return this.http
    .put(
      `${this.API_URL}/my-property/${encodeURIComponent(id)}`,
      propertyData
    )
    .pipe(
      tap(() => {
        this.invalidateHomePropertiesCache();
      })
    );
}


  // =========================================================
  // UPDATE RENTED OUT STATUS
  // =========================================================

updateRentedOutStatus(
  id: string,
  isRentedOut: boolean
): Observable<any> {
  return this.http
    .patch(
      `${this.API_URL}/${encodeURIComponent(id)}/rented-out`,
      { isRentedOut }
    )
    .pipe(
      tap(() => {
        this.invalidateHomePropertiesCache();
      })
    );
}

  // =========================================================
// GET PROPERTIES — PAGINATED
// =========================================================

getProperties(
  page: number = 1,
  limit: number = 20,
  filters: any = {}
): Observable<any> {

  let params =
    `?page=${page}&limit=${limit}`;

  Object.keys(filters || {}).forEach(key => {

    const value = filters[key];

    if (
      value !== undefined &&
      value !== null &&
      value !== ''
    ) {

      params +=
        `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;

    }

  });

  return this.http
    .get<any>(
      `${this.API_URL}${params}`
    )
    .pipe(

      map(response => {

        if (
          response &&
          Array.isArray(response.properties)
        ) {

          return response;

        }

        if (
          Array.isArray(response)
        ) {

          return {
            properties: response,
            pagination: null
          };

        }

        return {
          properties: [],
          pagination: null
        };

      })

    );

}


  // =========================================================
// FAST HOME PROPERTIES
// =========================================================
getHomeProperties(): Observable<any> {

if (this.propertiesCache) {
  return of(this.propertiesCache);
}

if (this.propertiesRequest$) {
  return this.propertiesRequest$;
}

if (typeof sessionStorage !== 'undefined') {
  try {
    const savedCache = sessionStorage.getItem(
      'accha_home_properties_cache'
    );

    if (savedCache) {
      this.propertiesCache = JSON.parse(savedCache);
      return of(this.propertiesCache);
    }
  } catch (error) {
    console.warn('Home property cache unavailable:', error);
  }
}

  this.propertiesRequest$ = this.http
    .get<any>(`${this.API_URL}/home`)
    .pipe(
      map(response => {

        let result: any;

        if (response && !Array.isArray(response)) {
          result = response;
        } else if (Array.isArray(response)) {
          result = {
            success: true,
            properties: response,
            curated: response,
            featured: []
          };
        } else {
          result = {
            success: false,
            properties: [],
            curated: [],
            featured: []
          };
        }

        this.propertiesCache = result;

        try {
  sessionStorage.setItem(
    'accha_home_properties_cache',
    JSON.stringify(result)
  );
} catch (error) {
  console.warn('Unable to save home property cache:', error);
}

        return result;
      }),
shareReplay({
  bufferSize: 1,
  refCount: true
})
    );

  return this.propertiesRequest$;
}


invalidateHomePropertiesCache(): void {
  this.propertiesCache = null;
  this.propertiesRequest$ = null;

  try {
    sessionStorage.removeItem(
      'accha_home_properties_cache'
    );
  } catch (error)
   {
    console.warn('Unable to clear home property cache:', error);
  }
}



  // =========================================================
  // GET BY ID / UNIQUE ID / MONGODB ID
  // =========================================================

  getPropertyById(
    id: string
  ): Observable<any> {

    const cleanId =
      String(id || '').trim();


    console.log(
      '🔎 GET PROPERTY BY ID:',
      cleanId
    );


    return this.http

      .get<any>(
        `${this.API_URL}/id/${encodeURIComponent(cleanId)}`
      )

      .pipe(

        map(response => {

          console.log(
            '📦 PROPERTY API RESPONSE:',
            response
          );


          if (
            response?.property
          ) {

            return response.property;

          }


          if (
            response?.data
          ) {

            return response.data;

          }


          return response;

        })

      );

  }


  // =========================================================
  // GET BY PERMALINK
  // =========================================================
// =========================================================
// GET BY TYPE + PERMALINK
// =========================================================

getPropertyByPermalink(
  permalink: string,
  type?: string
): Observable<any> {

  const slug = this.extractSlug(permalink);

  const typeSlug = String(type || '')
    .trim()
    .toLowerCase();

  console.log(
    '🔗 GET PROPERTY BY TYPE + SLUG:',
    typeSlug,
    slug
  );

  const url = typeSlug
    ? `${this.API_URL}/permalink/${encodeURIComponent(typeSlug)}/${encodeURIComponent(slug)}`
    : `${this.API_URL}/permalink/${encodeURIComponent(slug)}`;

  return this.http
    .get<any>(url)
    .pipe(
      map(response => {

        console.log(
          '📦 PERMALINK RESPONSE:',
          response
        );

        if (response?.property) {
          return response.property;
        }

        if (response?.data) {
          return response.data;
        }

        return response;
      })
    );
}


  incrementPropertyView(id: string): Observable<any> {
  return this.http.post(
    `${this.API_URL}/${encodeURIComponent(id)}/view`,
    {}
  );
}


  // =========================================================
  // DELETE
  // =========================================================

  deleteProperty(
    id: string
  ): Observable<any> {

    return this.http.delete(
      `${this.API_URL}/${encodeURIComponent(id)}`
    );

  }



  // =========================================================
// AI PROPERTY DESCRIPTION
// =========================================================

generateAIDescription(
  propertyData: any
): Observable<any> {

  return this.http.post(
// 'https://api.acchasolution.com/api/ai/generate-description',
'http://localhost:5000/api/ai/generate-description',

    propertyData
  );

}

  // =========================================================
  // EXTRACT SLUG
  // =========================================================

  private extractSlug(
    value: string
  ): string {

    if (!value) {

      return '';

    }


    let cleaned =
      String(value)
        .trim();


    // Full URL
    try {

      if (
        cleaned.startsWith('http://') ||
        cleaned.startsWith('https://')
      ) {

        const url =
          new URL(cleaned);

        cleaned =
          url.pathname;

      }

    }

    catch {

      // Continue

    }


    // Remove query/hash
    cleaned =
      cleaned
        .split('?')[0]
        .split('#')[0];


    // Remove beginning /
    cleaned =
      cleaned.replace(
        /^\/+/,
        ''
      );


    // Remove ending /
    cleaned =
      cleaned.replace(
        /\/+$/,
        ''
      );


    // Remove properties/
    cleaned =
      cleaned.replace(
        /^properties\//i,
        ''
      );


    return decodeURIComponent(
      cleaned
    );

  }



updatePropertyStatus(
  id: string,
  status: 'AVAILABLE' | 'RENTED_OUT' | 'SOLD_OUT'
): Observable<any> {
  return this.http
    .patch(
      `${this.API_URL}/${encodeURIComponent(id)}/status`,
      { status }
    )
    .pipe(
      tap(() => {
        this.invalidateHomePropertiesCache();
      })
    );
}



}