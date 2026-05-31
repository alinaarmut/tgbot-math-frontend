import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { FormulaItem, FormulasService } from '../services/formulas.service';

interface EditBuffer {
  description: string;
  topic: string;
  class: number;
}

@Component({
  selector: 'app-formulas',
  imports: [FormsModule, RouterLink],
  templateUrl: './formulas.html',
  styleUrl: './formulas.scss',
})
export class Formulas implements OnInit {
  items = signal<FormulaItem[]>([]);
  loading = signal(true);
  error = signal('');

  editingId = signal<number | null>(null); // -1 = новая строка
  buffer = signal<EditBuffer>({ description: '', topic: '', class: 0 });

  constructor(
    private formulasService: FormulasService,
    private auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.formulasService.getAll().subscribe({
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

  startEdit(item: FormulaItem): void {
    this.editingId.set(item.id);
    this.buffer.set({ description: item.description, topic: item.topic, class: item.class });
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  save(item: FormulaItem): void {
    this.formulasService.update(item.id, this.buffer()).subscribe({
      next: () => {
        this.items.update((list) =>
          list.map((f) => (f.id === item.id ? { ...f, ...this.buffer() } : f)),
        );
        this.editingId.set(null);
      },
      error: () => this.error.set('Ошибка сохранения'),
    });
  }

  delete(id: number): void {
    this.formulasService.delete(id).subscribe({
      next: () => this.items.update((list) => list.filter((f) => f.id !== id)),
      error: () => this.error.set('Ошибка удаления'),
    });
  }

  addRow(): void {
    this.editingId.set(-1);
    this.buffer.set({ description: '', topic: '', class: 0 });
  }

  saveNew(): void {
    const b = this.buffer();
    this.formulasService.create(b).subscribe({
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
