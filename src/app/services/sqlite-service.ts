import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteDBConnection } from '@capacitor-community/sqlite';

@Injectable({
  providedIn: 'root'
})
export class SqliteService {
  private db: SQLiteDBConnection | null = null;
  private dbName = 'app_db';

  constructor() {}

  async initDB(): Promise<void> {
    try {
      const platform = Capacitor.getPlatform();

     
      this.db = await CapacitorSQLite.createConnection({
        database: this.dbName,
        version: 1,
        encrypted: false,
        mode: 'no-encryption',
      });

      await this.db.open();

      const createTable = `
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT,
          phone TEXT
        );
      `;

      await this.db.execute(createTable);
    } catch (e) {
      console.error('Erro ao iniciar DB:', e);
    }
  }

  async getUsers(): Promise<any[]> {
    if (!this.db) await this.initDB();
    const result = await this.db!.query('SELECT * FROM users;');
    return result.values || [];
  }

  async addUser(u: { name: string; email?: string; phone?: string }): Promise<void> {
    if (!this.db) await this.initDB();
    await this.db!.run({
      statement: 'INSERT INTO users (name, email, phone) VALUES (?, ?, ?);',
      values: [u.name, u.email || '', u.phone || ''],
    });
  }

  async updateUser(id: number, u: { name: string; email?: string; phone?: string }): Promise<void> {
    if (!this.db) await this.initDB();
    await this.db!.run({
      statement: 'UPDATE users SET name=?, email=?, phone=? WHERE id=?;',
      values: [u.name, u.email || '', u.phone || '', id],
    });
  }

  async deleteUser(id: number): Promise<void> {
    if (!this.db) await this.initDB();
    await this.db!.run({
      statement: 'DELETE FROM users WHERE id=?;',
      values: [id],
    });
  }
}
