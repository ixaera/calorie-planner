import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly days = DAYS;

  weeklyAverage = signal<number | null>(null);
  dailyCalories = signal<number[]>([]);
  lockedDays = signal<boolean[]>(Array(7).fill(false));
  lockTooltipIndex = signal<number | null>(null);
  inputError = signal('');

  private tooltipTimer: ReturnType<typeof setTimeout> | null = null;

  generate() {
    const val = this.weeklyAverage();

    if (val === null || val === undefined || isNaN(val)) {
      this.inputError.set('Please enter a number.');
      this.dailyCalories.set([]);
      return;
    }
    if (val <= 0) {
      this.inputError.set('Value must be greater than 0.');
      this.dailyCalories.set([]);
      return;
    }
    if (val > 15000) {
      this.inputError.set('Value must be 15,000 or less.');
      this.dailyCalories.set([]);
      return;
    }

    this.inputError.set('');
    this.lockedDays.set(Array(7).fill(false));
    this.lockTooltipIndex.set(null);
    this.dailyCalories.set(Array(7).fill(Math.round(val)));
  }

  toggleLock(index: number) {
    const locked = [...this.lockedDays()];
    if (locked[index]) {
      locked[index] = false;
      this.lockedDays.set(locked);
      return;
    }

    const lockedCount = locked.filter(Boolean).length;
    if (lockedCount >= 5) {
      this.lockTooltipIndex.set(index);
      if (this.tooltipTimer) clearTimeout(this.tooltipTimer);
      this.tooltipTimer = setTimeout(() => this.lockTooltipIndex.set(null), 2500);
      return;
    }

    locked[index] = true;
    this.lockedDays.set(locked);
  }

  updateDay(index: number, value: number) {
    const target = this.weeklyAverage()!;
    const locked = this.lockedDays();
    const current = this.dailyCalories();

    let lockedSum = 0;
    const flexIndices: number[] = [];
    for (let i = 0; i < 7; i++) {
      if (i === index) continue;
      if (locked[i]) {
        lockedSum += current[i];
      } else {
        flexIndices.push(i);
      }
    }

    const updated = [...current];
    updated[index] = value;

    if (flexIndices.length === 0) {
      this.dailyCalories.set(updated);
      return;
    }

    const remaining = Math.round(target) * 7 - value - lockedSum;
    const base = Math.floor(remaining / flexIndices.length);
    const extra = remaining % flexIndices.length;

    flexIndices.forEach((i, pos) => {
      updated[i] = base + (pos < extra ? 1 : 0);
    });

    this.dailyCalories.set(updated);
  }
}
