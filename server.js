const express = require("express");
const fetch = require("node-fetch");
const app = express();

// Traer eventos por deporte
async function getEventos(deporte, fecha) {
  try {
    const res = await fetch(
      `https://www.thesportsdb.com/api/v1/json/1/eventsday.php?d=${fecha}&s=${encodeURIComponent(deporte)}`
    );
    const data = await res.json();
    return data.events || [];
  } catch {
    return [];
  }
}

// Endpoint para resultados en vivo y próximos
app.get("/api/partidos", async (req, res) => {
  try {
    const hoy = new Date().toISOString().slice(0, 10);
    const deportes = ["Soccer", "NBA", "NFL", "Formula 1", "MLB"];
    let resultados = {};
    let proximos = {};

    for (let deporte of deportes) {
      const eventosHoy = await getEventos(deporte, hoy);
      resultados[deporte] = eventosHoy.filter(e => e.strStatus === "Live" || e.strStatus === "In Progress");
      proximos[deporte] = eventosHoy.filter(e => !resultados[deporte].includes(e));
    }

    res.json({ resultados, proximos });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error cargando datos" });
  }
});

app.listen(3000, () => console.log("Servidor corriendo en puerto 3000"));