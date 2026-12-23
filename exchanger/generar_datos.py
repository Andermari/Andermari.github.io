r"""Calcula datos.js: pasa las velas de un backtest por las seis estrategias con los agentes de Exchanger.

Se ejecuta desde la carpeta de Exchanger, con su Python:

    .venv\Scripts\python.exe ..\Andermari.github.io\exchanger\generar_datos.py data\backtests\FICHERO.sqlite3 ..\Andermari.github.io\exchanger\datos.js

Solo lee la base de datos. Usa los ajustes por defecto del código, no los del .env.
"""
import json, os, random, sqlite3, sys

sys.path.insert(0, os.getcwd())  # los módulos de Exchanger
from agents.strategies import CATALOGUE
from analysis.robustness import MIN_TRADES, SEED, bootstrap_total, shuffled_drawdowns, window_returns
from analysis.validation import simulate
from config.settings import Settings
from core.models import MarketData

def velas(ruta):
    db = sqlite3.connect(f"file:{ruta}?mode=ro&immutable=1", uri=True)
    return [MarketData(**m) for (fila,) in db.execute("SELECT markets_json FROM cycles ORDER BY cycle") for m in json.loads(fila)]

def correr(bars, ajustes, fast=10, slow=30):
    diario, equity, caja = [], [], []
    def espiar(coord):
        riesgo, original = coord.risk_manager, coord.risk_manager.run
        guardar, original_rec = coord.recorder, coord.recorder.run
        estado = {}
        async def run(signals, *a, **k):
            estado["s"], estado["d"] = signals, await original(signals, *a, **k)
            return estado["d"]
        async def rec(orders, *a, **k):
            trades = await original_rec(orders, *a, **k)
            i = len(equity)
            por_lado = {(t.symbol, t.side): t for t in trades}
            for s, d in zip(estado.get("s", []), estado.get("d", [])):
                t = por_lado.get((s.symbol, s.side))
                diario.append({"i": i, "lado": s.side.value, "motivo": s.reason, "ok": d.approved, "riesgo": d.reason,
                    **({"cant": round(t.quantity, 6), "precio": round(t.price, 2), "com": round(t.commission, 2)} if t else {}),
                    **({"pnl": round(t.metadata.get("realized_pnl", 0), 2)} if t and s.side.value == "sell" else {})})
            equity.append(round(coord.portfolio.equity(), 2)); caja.append(coord.portfolio.cash)
            return trades
        riesgo.run, guardar.run = run, rec
    r = simulate(bars, ajustes, fast, slow, with_trades=True, prepare=espiar)
    return r, diario, equity

if __name__ == "__main__":
    bars = velas(sys.argv[1]); print(len(bars), bars[0].timestamp, bars[-1].timestamp, {b.symbol for b in bars})
    salida = {"mercado": "BTC/USDT", "intervalo": "1 h", "capital": 10000, "comision": 0.1, "tamano": 5,
              "velas": [[int(b.timestamp.timestamp()), round(b.open, 1), round(b.high, 1), round(b.low, 1), round(b.close, 1)] for b in bars], "estrategias": []}
    for clave, info in CATALOGUE.items():
        r, d, e = correr(bars, Settings(strategy=clave))
        assert len(e) == len(bars)
        p = r["trade_pnls"]; rng = random.Random(SEED)
        suerte = bootstrap_total(p, rng) if len(p) >= MIN_TRADES else None
        item = {"clave": clave, "nombre": info["label"], "tipo": info["kind"], "resumen": info["summary"], "etiqueta": r["label"],
                "m": {k: (round(r[k], 2) if r[k] is not None else None) for k in ("final_equity", "return_pct", "max_drawdown_pct", "buy_hold_pct", "exposure_pct", "closed_trades", "win_rate_pct", "profit_factor", "average_trade")},
                "suerte": round(suerte["loss_probability_pct"], 1) if suerte else None,
                "tramos": [round(x, 2) for x in window_returns(e)], "equity": e, "diario": d}
        salida["estrategias"].append(item)
        print(info["label"], item["m"], "suerte", item["suerte"], item["tramos"], len(d), "rechazadas", sum(not x["ok"] for x in d))
    open(sys.argv[2], "w").write("// Generado con el motor de Exchanger. No editar a mano.\nwindow.DEMO = " + json.dumps(salida, ensure_ascii=False, separators=(",", ":")) + ";\n")
