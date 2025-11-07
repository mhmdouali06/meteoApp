import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonList,
} from '@ionic/angular/standalone';
import { WeatherService } from 'src/services/weather.service';
import { MA_CITIES } from '../data/cities.ms';
import { FormsModule } from '@angular/forms';
import {
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    // IonSpinner,
    CommonModule,
    FormsModule,
  ],
})
export class HomePage implements OnInit {
  private weather = inject(WeatherService);
  cities = MA_CITIES;
  selected?: any;
  data?: any;
  loading = false;
  error?: string;

  ngOnInit() {
    this.onSelect(
      this.cities.find((c) => c.name === 'Oujda') ?? this.cities[0]
    );
  }

  onSelect(city: any) {
    this.selected = city;
    this.loading = true;
    this.error = undefined;
    this.weather.getForCity(city).subscribe({
      next: (res) => {
        this.data = res;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load weather';
        this.loading = false;
      },
    });
  }
}
