import fs from "fs";
import path from "path";
import { parse } from "csv-parse";

import fetch from "node-fetch";

async function importTasks() {
  const csvFilePath = path.resolve("./tasks.csv");

  console.log("Preparando para importar as tasks...");

  const parser = fs.createReadStream(csvFilePath).pipe(
    parse({
      columns: true,
      skip_empty_lines: true,
      trim: true,
    })
  );

  let count = 0;

  for await (const task of parser) {
    try {
      const response = await fetch("http://localhost:3370/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
        }),
      });

      if (!response.ok) {
        console.error(`Erro ao importar a task "${task.title}".`);
        continue;
      }

      const createdTask = await response.json();
      count++;
      console.log(
        `Task "${createdTask.title}" importada com sucesso! (ID: ${createdTask.id})`
      );
    } catch (error) {
      console.error(`Falha ao enviar a task "${task.title}"`, error);
    }
  }

  console.log(
    `Importação concluída! ${count} task(s) foram importadas com sucesso.`
  );
}

importTasks();
