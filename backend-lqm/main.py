import os
import psycopg2
import pandas as pd
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sklearn.linear_model import LinearRegression

app = FastAPI(title="LQM Quantitative Engine - Panadería Miguelito")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_connection():
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5432"),
        dbname=os.getenv("DB_NAME", "ventas_miguelito"),
        user=os.getenv("DB_USER", "admin"),
        password=os.getenv("DB_PASSWORD", "adminpassword"),
    )

@app.get("/api/lqm/predicciones")
def obtener_predicciones_cuantitativas():
    try:
        conn = get_connection()

        # 1. Consultar catálogo, stock y costo promedio actual
        df_prod = pd.read_sql("""
            SELECT id, nombre, precio, stock_actual, costo_promedio
            FROM productos
        """, conn)

        # 2. Consultar historial de salidas y mermas en Kardex
        df_kardex = pd.read_sql("""
            SELECT producto_id, tipo, cantidad,
                   DATE(fecha) AS dia
            FROM movimientos_kardex
        """, conn)

        conn.close()

        resultados = []

        for _, prod in df_prod.iterrows():
            pid = prod["id"]
            movs = df_kardex[df_kardex["producto_id"] == pid]

            # Filtrar salidas por venta y mermas
            salidas = movs[movs["tipo"].str.upper().isin(["SALIDA", "VENTA"])]
            mermas = movs[movs["tipo"].str.contains("MERMA", case=False, na=False)]

            ventas_diarias = salidas.groupby("dia")["cantidad"].sum().reset_index()

            # Modelo cuantitativo de proyección de demanda (Regresión + Media móvil)
            if len(ventas_diarias) >= 3:
                ventas_diarias["t"] = np.arange(len(ventas_diarias))
                modelo = LinearRegression()
                modelo.fit(ventas_diarias[["t"]], ventas_diarias["cantidad"])
                pred_siguiente_dia = float(modelo.predict([[len(ventas_diarias)]])[0])
                demanda_estimada = max(1, round(pred_siguiente_dia))
                desviacion = float(ventas_diarias["cantidad"].std() or 1.0)
            elif len(ventas_diarias) > 0:
                demanda_estimada = max(1, round(ventas_diarias["cantidad"].mean()))
                desviacion = 2.0
            else:
                demanda_estimada = 5  # Base inicial si aún no hay historial
                desviacion = 1.0

            # Stock mínimo dinámico (Demanda esperada + stock de seguridad 1.5*sigma)
            stock_optimo_minimo = max(5, round(demanda_estimada + 1.5 * desviacion))
            sugerencia_produccion = max(0, stock_optimo_minimo - int(prod["stock_actual"]))

            # Análisis cuantitativo de margen y mermas
            precio = float(prod["precio"])
            costo = float(prod["costo_promedio"])
            margen_pct = round(((precio - costo) / precio) * 100, 2) if precio > 0 else 0.0
            total_merma = int(mermas["cantidad"].sum()) if not mermas.empty else 0

            resultados.append({
                "productoId": int(pid),
                "producto": prod["nombre"],
                "stockActual": int(prod["stock_actual"]),
                "demandaProyectadaManana": demanda_estimada,
                "stockMinimoDinamico": stock_optimo_minimo,
                "sugerenciaProduccion": sugerencia_produccion,
                "margenBrutoPorcentaje": margen_pct,
                "mermasAcumuladas": total_merma,
                "alerta": "REABASTECER" if prod["stock_actual"] < stock_optimo_minimo else "ÓPTIMO"
            })

        return {"modelo": "LQM-DemandaCostos-v1", "analisis": resultados}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))