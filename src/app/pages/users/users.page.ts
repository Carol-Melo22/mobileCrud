import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Component, OnInit } from '@angular/core';
import { SqliteService } from '../../services/sqlite-service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


@Component({
  selector: 'app-users',
  standalone: true,
  templateUrl: './users.page.html',
  styleUrls: ['./users.page.scss'],
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ]
})

export class UsersPage implements OnInit {
  users: any[] = [];
  form: FormGroup;
  editingId: number | null = null;
  loading = false;

  constructor(
    private sqlite: SqliteService,
    private fb: FormBuilder,
    private alertCtrl: AlertController
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: [''],
      phone: ['']
    });
  }

  async ngOnInit() {
    this.loading = true;
    await this.sqlite.initDB();
    await this.loadUsers();
    this.loading = false;
  }

  async loadUsers() {
    this.users = await this.sqlite.getUsers();
  }

  async save() {
    if (this.form.invalid) return;
    const val = this.form.value;
    if (this.editingId) {
      await this.sqlite.updateUser(this.editingId, val);
      this.editingId = null;
    } else {
      await this.sqlite.addUser(val);
    }
    this.form.reset();
    await this.loadUsers();
  }

  edit(user: any) {
    this.editingId = user.id;
    this.form.patchValue({
      name: user.name,
      email: user.email,
      phone: user.phone
    });
  }

  async remove(user: any) {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar',
      message: `Excluir ${user.name}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Excluir', handler: async () => {
          await this.sqlite.deleteUser(user.id);
          await this.loadUsers();
        } }
      ]
    });
    await alert.present();
  }

  cancelEdit() {
    this.editingId = null;
    this.form.reset();
  }
}
