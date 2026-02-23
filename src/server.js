import http from "node:http";
import { randomUUID } from "node:crypto";

// Lista que vai guardar todas as tasks
const tasks = [];

// Função para ler o corpo da requisição (JSON)
async function readRequestBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const fullBody = Buffer.concat(chunks).toString();

  if (!fullBody) return {};

  try {
    return JSON.parse(fullBody);
  } catch (error) {
    console.error("JSON inválido recebido:", fullBody);
    return {};
  }
}

const server = http.createServer(async (req, res) => {
  const { method, url } = req;

  // =====================
  // Listar todas as tasks
  if (method === "GET" && url === "/tasks") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(tasks));
  }

  // =====================
  // Criar uma nova task
  if (method === "POST" && url === "/tasks") {
    try {
      const body = await readRequestBody(req);
      const now = new Date();

      const newTask = {
        id: randomUUID(),
        title: body.title || "Sem título",
        description: body.description || "",
        completed: false,
        completed_at: null,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      };

      tasks.push(newTask);

      res.writeHead(201, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(newTask));
    } catch (error) {
      console.error("Erro ao criar task:", error);
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "JSON inválido ou requisição incorreta" }));
    }
  }

  // =====================
  // Substituir completamente uma task
  if (method === "PUT" && url.startsWith("/tasks/")) {
    const taskId = url.split("/")[2];
    const taskIndex = tasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Task não encontrada" }));
    }

    const body = await readRequestBody(req);
    const now = new Date();

    tasks[taskIndex] = {
      ...tasks[taskIndex],
      title: body.title,
      description: body.description,
      completed: body.completed,
      updated_at: now.toISOString(),
      completed_at: body.completed ? now.toISOString() : null,
    };

    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(tasks[taskIndex]));
  }

  // =====================
  // Atualizar parcialmente uma task
  if (method === "PATCH" && url.startsWith("/tasks/")) {
    const taskId = url.split("/")[2];
    const taskIndex = tasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Task não encontrada" }));
    }

    const body = await readRequestBody(req);
    const now = new Date();

    tasks[taskIndex] = {
      ...tasks[taskIndex],
      ...body,
      updated_at: now.toISOString(),
      completed_at:
        body.completed === true
          ? now.toISOString()
          : body.completed === false
          ? null
          : tasks[taskIndex].completed_at,
    };

    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(tasks[taskIndex]));
  }

  // =====================
  // Remover uma task
  if (method === "DELETE" && url.startsWith("/tasks/")) {
    const taskId = url.split("/")[2];
    const taskIndex = tasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Task não encontrada" }));
    }

    tasks.splice(taskIndex, 1);
    res.writeHead(204);
    return res.end();
  }

  // =====================
  // Rota não encontrada
  res.writeHead(404, { "Content-Type": "text/plain" }).end("Rota não encontrada");
});

server.listen(3370, () => {
  console.log("Servidor rodando em http://localhost:3370");
});
