package com.printeando3d.gestion_pedidos.controller;

import com.printeando3d.gestion_pedidos.model.Configuracion;
import com.printeando3d.gestion_pedidos.repository.ConfiguracionRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/configuracion")
public class ConfiguracionController {

    private final ConfiguracionRepository repository;

    public ConfiguracionController(ConfiguracionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public Configuracion obtenerConfig() {
        // Buscamos la única configuración que existe
        return repository.findById(1L)
                .orElseThrow(() -> new RuntimeException("No hay configuración. ¡Debes crearla!"));
    }

    @PostMapping
    public Configuracion guardarOActualizar(@RequestBody Configuracion nuevaConfig) {
        // Forzamos el ID 1 para asegurar que solo haya una fila de configuración
        nuevaConfig.setId(1L);
        return repository.save(nuevaConfig);
    }
}