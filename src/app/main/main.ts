import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ObjectItem, ObjectsService } from '../services/objects.service';

interface EditBuffer {
  key: string;
  topic: string;
  class: number;
}

@Component({
  selector: 'app-main',
  imports: [FormsModule, RouterLink],
  templateUrl: './main.html',
  styleUrl: './main.scss',
})
export class Main implements OnInit {
  objects = signal<ObjectItem[]>([]);
  loading = signal(true);
  error = signal('');

  editingId = signal<number | null>(null); // -1 = новая строка
  buffer = signal<EditBuffer>({ key: '', topic: '', class: 0 });

  constructor(
    private objectsService: ObjectsService,
    private auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.objectsService.getObjects().subscribe({
      next: (data) => {
        this.objects.set(data ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Ошибка загрузки данных');
        this.loading.set(false);
      },
    });
  }

  startEdit(item: ObjectItem): void {
    this.editingId.set(item.id);
    this.buffer.set({ key: item.key, topic: item.topic, class: item.class });
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  save(item: ObjectItem): void {
    this.objectsService.update(item.id, this.buffer()).subscribe({
      next: () => {
        this.objects.update((list) =>
          list.map((o) =>
            o.id === item.id ? { ...o, ...this.buffer(), keyUrl: o.keyUrl } : o,
          ),
        );
        this.editingId.set(null);
      },
      error: () => this.error.set('Ошибка сохранения'),
    });
  }

  delete(id: number): void {
    this.objectsService.delete(id).subscribe({
      next: () => this.objects.update((list) => list.filter((o) => o.id !== id)),
      error: () => this.error.set('Ошибка удаления'),
    });
  }

  addRow(): void {
    this.editingId.set(-1);
    this.buffer.set({ key: '', topic: '', class: 0 });
  }

  saveNew(): void {
    const b = this.buffer();
    this.objectsService.create(b).subscribe({
      next: (res) => {
        this.objects.update((list) => [
          ...list,
          { id: res.id, description: '', keyUrl: '', ...b },
        ]);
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
