import { Component, effect, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const STORAGE_KEY = 'calorie-planner-state';

interface StoredState {
  weeklyAverage: number | null;
  dailyCalories: number[];
  lockedDays: boolean[];
}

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

  constructor() {
    this.restoreState();

    // Persist to sessionStorage on every state change so a closed/reopened
    // tab (within the same session) comes back exactly as it was left.
    effect(() => {
      const state: StoredState = {
        weeklyAverage: this.weeklyAverage(),
        dailyCalories: this.dailyCalories(),
        lockedDays: this.lockedDays()
      };
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Storage unavailable (e.g. private browsing) — fail silently.
      }
    });
  }

  private restoreState() {
    let raw: string | null;
    try {
      raw = sessionStorage.getItem(STORAGE_KEY);
    } catch {
      return;
    }
    if (!raw) return;

    try {
      const state = JSON.parse(raw) as StoredState;
      const validAverage = state.weeklyAverage === null || typeof state.weeklyAverage === 'number';
      const validDaily = Array.isArray(state.dailyCalories) &&
        (state.dailyCalories.length === 0 || state.dailyCalories.length === 7);
      const validLocked = Array.isArray(state.lockedDays) && state.lockedDays.length === 7;

      if (validAverage && validDaily && validLocked) {
        this.weeklyAverage.set(state.weeklyAverage);
        this.dailyCalories.set(state.dailyCalories);
        this.lockedDays.set(state.lockedDays);
      }
    } catch {
      // Corrupt data — ignore and start fresh.
    }
  }

  reset() {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage unavailable — nothing to clear.
    }
    this.weeklyAverage.set(null);
    this.dailyCalories.set([]);
    this.lockedDays.set(Array(7).fill(false));
    this.lockTooltipIndex.set(null);
    this.inputError.set('');
  }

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
