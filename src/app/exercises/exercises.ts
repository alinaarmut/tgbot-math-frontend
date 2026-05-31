import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ExerciseItem, ExercisesService } from '../services/exercises.service';

type EditBuffer = Omit<ExerciseItem, 'id'>;

@Component({
  selector: 'app-exercises',
  imports: [FormsModule, RouterLink],
  templateUrl: './exercises.html',
  styleUrl: './exercises.scss',
})
export class Exercises implements OnInit {
  items = signal<ExerciseItem[]>([]);
  loading = signal(true);
  error = signal('');

  editingId = signal<number | null>(null); // -1 = новая строка
  buffer = signal<EditBuffer>({ topic: '', class: 0, objKey: '', answer: '', params: '', exType: '' });

  constructor(
    private exercisesService: ExercisesService,
    private auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.exercisesService.getAll().subscribe({
      next: (data) => {
        this.items.set(data ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Ошибка загрузки');
        this.loading.set(false);
      },
    });
  }

  startEdit(item: ExerciseItem): void {
    this.editingId.set(item.id);
    this.buffer.set({
      topic: item.topic,
      class: item.class,
      objKey: item.objKey,
      answer: item.answer,
      params: item.params,
      exType: item.exType,
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  save(item: ExerciseItem): void {
    this.exercisesService.update(item.id, this.buffer()).subscribe({
      next: () => {
        this.items.update((list) =>
          list.map((e) => (e.id === item.id ? { id: item.id, ...this.buffer() } : e)),
        );
        this.editingId.set(null);
      },
      error: () => this.error.set('Ошибка сохранения'),
    });
  }

  delete(id: number): void {
    this.exercisesService.delete(id).subscribe({
      next: () => this.items.update((list) => list.filter((e) => e.id !== id)),
      error: () => this.error.set('Ошибка удаления'),
    });
  }

  addRow(): void {
    this.editingId.set(-1);
    this.buffer.set({ topic: '', class: 0, objKey: '', answer: '', params: '', exType: '' });
  }

  saveNew(): void {
    const b = this.buffer();
    this.exercisesService.create(b).subscribe({
      next: (res) => {
        this.items.update((list) => [...list, { id: res.id, ...b }]);
        this.editingId.set(null);
      },
      error: () => this.error.set('Ошибка создания'),
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
