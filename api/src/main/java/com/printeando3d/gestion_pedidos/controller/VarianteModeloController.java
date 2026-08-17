package com.printeando3d.gestion_pedidos.controller;

import com.printeando3d.gestion_pedidos.model.VarianteModelo;
import com.printeando3d.gestion_pedidos.repository.VarianteModeloRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/variantes")
public class VarianteModeloController {

    private final VarianteModeloRepository varianteModeloRepository;

    public VarianteModeloController(VarianteModeloRepository varianteModeloRepository) {
        this.varianteModeloRepository = varianteModeloRepository;
    }

    @GetMapping
    public List<VarianteModelo> listarTodos() {
        return varianteModeloRepository.findAll();
    }

    @PostMapping
    public VarianteModelo guardar(@RequestBody VarianteModelo variante) {
        return varianteModeloRepository.save(variante);
    }

    @PutMapping("/{id}")
    public VarianteModelo actualizar(@PathVariable Long id, @RequestBody VarianteModelo datosActualizados) {
        return varianteModeloRepository.findById(id)
                .map(variante -> {
                    variante.setAncho(datosActualizados.getAncho());
                    variante.setAlto(datosActualizados.getAlto());
                    variante.setProfundidad(datosActualizados.getProfundidad());
                    variante.setGramosNecesarios(datosActualizados.getGramosNecesarios());
                    variante.setHorasNecesarias(datosActualizados.getHorasNecesarias());

                    if(datosActualizados.getModelo() != null) {
                        variante.setModelo(datosActualizados.getModelo());
                    }

                    return varianteModeloRepository.save(variante);
                })
                .orElseThrow(() -> new RuntimeException("Variante no encontrada con id: " + id));
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        varianteModeloRepository.deleteById(id);
    }

}