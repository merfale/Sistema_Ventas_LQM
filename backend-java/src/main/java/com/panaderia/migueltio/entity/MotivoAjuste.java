package com.panaderia.migueltio.entity;

import com.panaderia.migueltio.entity.MovimientoKardex.TipoMovimiento;

/**
 * Motivo de un ajuste manual de inventario. El motivo determina si el ajuste suma o resta stock:
 *  - SOBRANTE: aparecen unidades que no estaban registradas  -> AJUSTE_ENTRADA
 *  - ROBO:     unidades sustraídas                           -> AJUSTE_SALIDA
 *  - MERMA:    unidades perdidas (vencidas, dañadas, etc.)   -> AJUSTE_SALIDA
 */
public enum MotivoAjuste {
    SOBRANTE(TipoMovimiento.AJUSTE_ENTRADA),
    ROBO(TipoMovimiento.AJUSTE_SALIDA),
    MERMA(TipoMovimiento.AJUSTE_SALIDA);

    private final TipoMovimiento tipoMovimiento;

    MotivoAjuste(TipoMovimiento tipoMovimiento) {
        this.tipoMovimiento = tipoMovimiento;
    }

    public TipoMovimiento tipoMovimiento() {
        return tipoMovimiento;
    }
}
