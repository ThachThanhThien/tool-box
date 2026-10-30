import {Component, Injector, OnDestroy, OnInit} from '@angular/core';
import {DatePipe, NgIf} from "@angular/common";
import {PageHeaderComponent} from "../../../shared/components/page-header/page-header.component";
import * as moment from "moment";
import {AppBaseComponent} from "../../../shared/components/app-base/app-base.component";
import {RouterLink} from "@angular/router";

export interface WorldClockItem {
  city: string;
  country: string;
  timeZone: string;
  timeStr: string;
  dateStr: string;
  offsetStr: string;
}

@Component({
  selector: 'app-current-time',
  standalone: true,
  imports: [
    DatePipe,
    PageHeaderComponent,
    RouterLink,
    NgIf
  ],
  templateUrl: './current-time.component.html',
  styleUrl: './current-time.component.scss'
})
export class CurrentTimeComponent extends AppBaseComponent implements OnInit, OnDestroy {
  currentTime = new Date();
  weekNumber = 0;
  localTimeZone = '';
  localUtcOffset = '';

  // Live Unix Timestamp
  epochSeconds = 0;
  epochMillis = 0;

  worldClocks: WorldClockItem[] = [];

  private timerInterval: any;

  constructor(injector: Injector) {
    super(injector);
  }

  ngOnInit() {
    this.localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';

    this.tick();
    this.timerInterval = setInterval(() => {
      this.tick();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  private tick() {
    this.currentTime = new Date();
    this.weekNumber = moment(this.currentTime).isoWeek();
    this.epochMillis = this.currentTime.getTime();
    this.epochSeconds = Math.floor(this.epochMillis / 1000);

    const offsetMinutes = -this.currentTime.getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? '+' : '-';
    const hours = Math.floor(Math.abs(offsetMinutes) / 60);
    const mins = Math.abs(offsetMinutes) % 60;
    this.localUtcOffset = `UTC${sign}${hours < 10 ? '0' + hours : hours}:${mins < 10 ? '0' + mins : mins}`;

    this.updateWorldClocks();
  }

  private updateWorldClocks() {
    const zones = [
      { city: 'UTC / GMT', country: 'Coordinated Universal', timeZone: 'UTC' },
      { city: 'San Francisco', country: 'United States (PT)', timeZone: 'America/Los_Angeles' },
      { city: 'New York', country: 'United States (ET)', timeZone: 'America/New_York' },
      { city: 'London', country: 'United Kingdom (GMT/BST)', timeZone: 'Europe/London' },
      { city: 'Tokyo', country: 'Japan (JST)', timeZone: 'Asia/Tokyo' }
    ];

    this.worldClocks = zones.map(z => {
      const now = new Date();
      const timeFmt = new Intl.DateTimeFormat('en-US', {
        timeZone: z.timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }).format(now);

      const dateFmt = new Intl.DateTimeFormat('en-US', {
        timeZone: z.timeZone,
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      }).format(now);

      // Offset string
      const offsetPart = new Intl.DateTimeFormat('en-US', {
        timeZone: z.timeZone,
        timeZoneName: 'shortOffset'
      }).formatToParts(now).find(p => p.type === 'timeZoneName')?.value || '';

      return {
        city: z.city,
        country: z.country,
        timeZone: z.timeZone,
        timeStr: timeFmt,
        dateStr: dateFmt,
        offsetStr: offsetPart
      };
    });
  }

  openCalendar() {
    this.router?.navigate(['calendar']);
  }
}
