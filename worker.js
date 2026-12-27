const ALLOWED_ORIGIN = "https://mcmon03.github.io";

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), {status, headers: {...cors(origin), "Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store"}});
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, {status:204, headers:cors(origin)});
    const url = new URL(request.url);
    if (origin !== ALLOWED_ORIGIN) return json({error:"Nicht erlaubter Ursprung."},403,origin);
    if (request.method !== "POST" || url.pathname !== "/analyze") return json({error:"Nicht gefunden."},404,origin);
    if (!env.OPENAI_API_KEY) return json({error:"OPENAI_API_KEY ist im Backend noch nicht hinterlegt."},503,origin);
    try {
      const body = await request.json();
      if (!Array.isArray(body.images) || body.images.length < 1 || body.images.length > 4) return json({error:"Bitte 1 bis 4 Fotos senden."},400,origin);
      const total = body.images.reduce((n,x)=>n+(typeof x==="string"?x.length:0),0);
      if (total > 8_000_000) return json({error:"Die Fotos sind zu groß. Bitte kleinere Bilder verwenden."},413,origin);
      for (const img of body.images) if (typeof img!=="string" || !/^data:image\/(jpeg|png|webp);base64,/.test(img)) return json({error:"Ungültiges Bildformat. Erlaubt sind JPG, PNG und WebP."},400,origin);
      const prompt = `Du bist ein sorgfältiger Assistent für private Gebrauchtwarenanzeigen in Deutschland.
Analysiere die beigefügten Produktfotos. Erkenne Artikel, Marke und Modell nur soweit sichtbar; erfinde keine Details. Recherchiere mit der Websuche aktuelle vergleichbare Gebraucht-Angebote in Deutschland. Bevorzuge identische Modelle und gleiche Zustandsklasse. Unterscheide Angebotspreise von tatsächlich erzielten Verkaufspreisen: behaupte niemals, dass ein Angebot verkauft wurde, wenn du das nicht belegen kannst. Gib eine realistische Preisspanne und einen empfohlenen Startpreis in EUR. Wenn das Modell unklar ist, sage das deutlich und wähle eine vorsichtige Preisspanne.
Zustand vom Nutzer: ${String(body.condition||"nicht angegeben").slice(0,100)}
Zusätzliche Angaben: ${String(body.details||"keine").slice(0,1200)}
Versand: ${String(body.shipping||"nicht angegeben").slice(0,100)}
Ort: ${String(body.place||"nicht angegeben").slice(0,100)}
Antworte ausschließlich als valides JSON mit genau diesen Feldern:
{"item_name":"...","brand":"...","model":"...","confidence":"hoch/mittel/niedrig","price_min_eur":0,"price_max_eur":0,"recommended_price_eur":0,"price_note":"kurze Erklärung mit Hinweis auf Angebots- oder Verkaufspreise","description_facts":"kurze belegbare Produktfakten","title":"Anzeigentitel max. 65 Zeichen","description":"ehrlicher deutscher Anzeigentext mit Platzhaltern wo Angaben fehlen","sources":["URL 1","URL 2"]}
Preise als Zahlen ohne Währung. Falls keine brauchbaren Vergleichsangebote gefunden werden, lasse die Preisfelder null und erkläre es in price_note. Quellen müssen echte URLs aus der Websuche sein. Beschreibe sichtbare Gebrauchsspuren nicht als sicher, wenn sie nicht erkennbar sind.`;
      const content = [{type:"input_text", text:prompt}, ...body.images.map(image_url=>({type:"input_image",image_url,detail:"high"}))];
      const api = await fetch("https://api.openai.com/v1/responses", {
        method:"POST",
        headers:{"Authorization":"Bearer "+env.OPENAI_API_KEY,"Content-Type":"application/json"},
        body:JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-4.1-mini",
          tools:[{type:"web_search"}],
          input:[{role:"user",content}],
          max_output_tokens:1800
        })
      });
      const result = await api.json();
      if (!api.ok) return json({error:result.error?.message || "Fehler beim KI-Anbieter."},502,origin);
      const output = (result.output||[]).filter(x=>x.type==="message").flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
      if (!output) return json({error:"Die KI hat keine auswertbare Antwort geliefert."},502,origin);
      let analysis;
      try {
        const cleaned=output.replace(/^\s*```(?:json)?/i,"").replace(/```\s*$/,"").trim();
        analysis=JSON.parse(cleaned);
      } catch {
        return json({error:"Die KI-Antwort war nicht im erwarteten Format. Bitte erneut versuchen."},502,origin);
      }
      return json({analysis},200,origin);
    } catch (e) {
      return json({error:e.message || "Unbekannter Backend-Fehler."},500,origin);
    }
  }
};
