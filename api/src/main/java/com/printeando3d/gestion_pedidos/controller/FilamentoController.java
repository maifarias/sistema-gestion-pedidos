package com.printeando3d.gestion_pedidos.controller;

import com.printeando3d.gestion_pedidos.model.Filamento;
import com.printeando3d.gestion_pedidos.repository.FilamentoRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/filamentos")
public class FilamentoController {

    private final FilamentoRepository filamentoRepository;

    // Esto es la Inyección de Dependencias por Constructor
    public FilamentoController(FilamentoRepository filamentoRepository) {
        this.filamentoRepository = filamentoRepository;
    }

    // read
    @GetMapping
    public List<Filamento> listarTodos() {
        return filamentoRepository.findAll();
    }

    // create
    @PostMapping
    public Filamento guardar(@RequestBody Filamento filamento) {
        return filamentoRepository.save(filamento);
    }

    // update
    @PutMapping("/{id}")
    public Filamento actualizar(@PathVariable Long id, @RequestBody Filamento datosActualizados) {
        return filamentoRepository.findById(id)
                .map(filamento -> {
                    filamento.setMarca(datosActualizados.getMarca());
                    filamento.setTipo(datosActualizados.getTipo());
                    filamento.setColor(datosActualizados.getColor());
                    filamento.setCostoPorKg(datosActualizados.getCostoPorKg());
                    filamento.setGramosDisponibles(datosActualizados.getGramosDisponibles());
                    return filamentoRepository.save(filamento);
                })
                .orElseThrow(() -> new RuntimeException("Filamento no encontrado con id: " + id));
    }

    // delete
    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        filamentoRepository.deleteById(id);
    }

}