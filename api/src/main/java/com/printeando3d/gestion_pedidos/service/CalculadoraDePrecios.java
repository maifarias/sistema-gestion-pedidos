package com.printeando3d.gestion_pedidos.service;

import com.printeando3d.gestion_pedidos.model.Configuracion;
import com.printeando3d.gestion_pedidos.model.Filamento;
import com.printeando3d.gestion_pedidos.model.VarianteModelo;
import com.printeando3d.gestion_pedidos.repository.ConfiguracionRepository;
import org.springframework.stereotype.Service;

@Service
public class CalculadoraDePrecios {

    private final ConfiguracionRepository configuracionRepository;

    public CalculadoraDePrecios(ConfiguracionRepository configuracionRepository) {
        this.configuracionRepository = configuracionRepository;
    }

    public Double calcularPrecioUnitario(VarianteModelo variante, Filamento filamento, Configuracion configuracion) {
        double costoMaterial = 0.0;
        String tipoFilamento = filamento.getTipo().toUpperCase().replace(" ", "_");

        if(tipoFilamento.equals("PLA")) {
            costoMaterial = variante.getGramosNecesarios() * (configuracion.getCostoFilamentoNormal() / 1000.0);
        } else if (tipoFilamento.equals("PLA_SILK")) {
            costoMaterial = variante.getGramosNecesarios() * (configuracion.getCostoFilamentoSilk() / 1000.0);
        }

        double costoImpresion = variante.getHorasNecesarias() * configuracion.getCostoHoraImpresion();
        double costoDiseño = variante.getModelo().getHorasDisenoNecesarias() * configuracion.getCostoHoraDiseño();
        double costoBase = variante.getModelo().getCategoria().getCostoInsumoBase();

        double precioSinRedondeo = (costoMaterial + costoImpresion + costoDiseño + costoBase) * configuracion.getPorcentajeGanancia();
        return Math.round(precioSinRedondeo / 100.0) * 100.0;
    }
}