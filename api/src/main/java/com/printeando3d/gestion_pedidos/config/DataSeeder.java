package com.printeando3d.gestion_pedidos.config;

import com.printeando3d.gestion_pedidos.model.Configuracion;
import com.printeando3d.gestion_pedidos.repository.ConfiguracionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ConfiguracionRepository configuracionRepository;

    public DataSeeder(ConfiguracionRepository configuracionRepository) {
        this.configuracionRepository = configuracionRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        // Verifica si la configuración 1L ya existe
        if (!configuracionRepository.existsById(1L)) {
            Configuracion configInicial = new Configuracion();
            configInicial.setId(1L);
            configInicial.setCostoHoraImpresion(150.0);
            configInicial.setCostoHoraDiseño(500.0);
            configInicial.setPorcentajeGanancia(3.0);
            configInicial.setCostoFilamentoNormal(15.0);
            configInicial.setCostoFilamentoSilk(20.0);
            
            configuracionRepository.save(configInicial);
            System.out.println("====== Configuración Inicial Sembrada en BD ======");
        }
    }
}
