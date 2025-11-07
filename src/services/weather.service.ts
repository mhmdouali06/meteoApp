import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, throwError, timeout, retry } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private http = inject(HttpClient);
  private readonly base = 'https://api.open-meteo.com/v1/forecast';

  private readonly hourlyList = [
    'temperature_2m',
    'apparent_temperature',
    'precipitation_probability',
    'relative_humidity_2m',
    'weather_code',
    'wind_speed_10m',
  ];

  private defaultOpts = {
    forecast_days: 3,
    timezone: 'Africa/Casablanca',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
  };

  getForCity(city: any, opts?: Partial<any>): Observable<any> {
    const o = { ...this.defaultOpts, ...(opts || {}) };

    let params = new HttpParams()
      .set('latitude', String(city.latitude))
      .set('longitude', String(city.longitude))
      .set('current_weather', 'true')
      .set('hourly', this.hourlyList.join(','))
      .set('forecast_days', String(o.forecast_days))
      .set('timezone', o.timezone)
      .set('temperature_unit', o.temperature_unit)
      .set('wind_speed_unit', o.wind_speed_unit);

    return this.http.get<any>(this.base, { params }).pipe(
      timeout(10000),
      retry({ count: 1, delay: 300 }),
      map((raw) => this.normalize(raw)),
      catchError((err) => {
        console.error('[WeatherService] error', err);
        return throwError(() => new Error('Weather API error'));
      })
    );
  }

  /**
   * Same thing, by raw coordinates
   */
  getByCoords(lat: number, lon: number, opts?: Partial<any>) {
    return this.getForCity(
      { name: 'Custom', latitude: lat, longitude: lon },
      opts
    );
  }

  /**
   * Minimal normalization so you get predictable fields
   */
  private normalize(raw: any): any {
    const current = raw?.current_weather
      ? {
          time: raw.current_weather.time,
          temperature: raw.current_weather.temperature,
          weathercode: raw.current_weather.weathercode,
          windspeed: raw.current_weather.windspeed,
          winddirection: raw.current_weather.winddirection,
        }
      : undefined;

    const hourly = raw?.hourly
      ? {
          time: raw.hourly.time || [],
          temperature_2m: raw.hourly.temperature_2m || [],
          apparent_temperature: raw.hourly.apparent_temperature || [],
          precipitation_probability: raw.hourly.precipitation_probability || [],
          relative_humidity_2m: raw.hourly.relative_humidity_2m || [],
          weather_code: raw.hourly.weather_code || [],
          wind_speed_10m: raw.hourly.wind_speed_10m || [],
        }
      : undefined;

    return {
      latitude: raw?.latitude,
      longitude: raw?.longitude,
      timezone: raw?.timezone,
      current,
      hourly,
      current_weather: raw?.current_weather,
      hourly_units: raw?.hourly_units,
      hourly_raw: raw?.hourly,
    };
  }
}
