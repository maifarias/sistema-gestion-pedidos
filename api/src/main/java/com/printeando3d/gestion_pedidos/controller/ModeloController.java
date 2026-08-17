package com.printeando3d.gestion_pedidos.controller;

import com.printeando3d.gestion_pedidos.model.Modelo;
import com.printeando3d.gestion_pedidos.repository.ModeloRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/modelos")
public class ModeloController {

    private final ModeloRepository modeloRepository;

    public ModeloController(ModeloRepository modeloRepository) {
        this.modeloRepository = modeloRepository;
    }

    @GetMapping
    public List<Modelo> listarTodos() {
        return modeloRepository.findAll();
    }

    @PostMapping
    public Modelo guardar(@RequestBody Modelo modelo) {
        return modeloRepository.save(modelo);
    }

    @PutMapping("/{id}")
    public Modelo actualizar(@PathVariable Long id, @RequestBody Modelo datosActualizados) {
        return modeloRepository.findById(id)
                .map(modelo -> {
                    modelo.setDescripcion(datosActualizados.getDescripcion());
                    modelo.setEsPersonalizado(datosActualizados.isEsPersonalizado());
                    modelo.setHorasDisenoNecesarias(datosActualizados.getHorasDisenoNecesarias());

                    if(datosActualizados.getCategoria() != null) {
                        modelo.setCategoria(datosActualizados.getCategoria());
                    }

                    return modeloRepository.save(modelo);
                })
                .orElseThrow(() -> new RuntimeException("Modelo no encontrado con id: " + id));
    }

    @GetMapping("/{id}")
    public Modelo obtenerModeloPorId(@PathVariable Long id) {
        return modeloRepository.findById(id).orElseThrow(() -> new RuntimeException("Modelo no encontrado con id: " + id));
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        modeloRepository.deleteById(id);
    }
}
