import * as SQLite from "expo-sqlite"; 

let database: SQLite.SQLiteDatabase | null = null;

export async function banco() {
  // Evita recriar o banco várias vezes
  if (!database) {
    database = await SQLite.openDatabaseAsync("list.db");

    // Ativa o suporte a chaves estrangeiras
    await database.execAsync("PRAGMA foreign_keys = ON;");

  }

  return database;
}


