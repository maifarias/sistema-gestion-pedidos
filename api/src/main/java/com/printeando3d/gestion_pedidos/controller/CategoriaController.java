package com.printeando3d.gestion_pedidos.controller;
import com.printeando3d.gestion_pedidos.model.Categoria;
import com.printeando3d.gestion_pedidos.repository.CategoriaRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaRepository categoriaRepository;

    // Esto es la Inyección de Dependencias por Constructor
    public CategoriaController(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    // read
    @GetMapping
    public List<Categoria> listarTodos() {
        return categoriaRepository.findAll();
    }

    // create
    @PostMapping
    public Categoria guardar(@RequestBody Categoria categoria) {
        return categoriaRepository.save(categoria);
    }

    // update
    @PutMapping("/{id}")
    public Categoria actualizar(@PathVariable Long id, @RequestBody Categoria datosActualizados) {
        return categoriaRepository.findById(id)
                .map(categoria -> {
                    categoria.setDescripcion(datosActualizados.getDescripcion());
                    categoria.setCostoInsumoBase(datosActualizados.getCostoInsumoBase());
                    return categoriaRepository.save(categoria);
                })
                .orElseThrow(() -> new RuntimeException("Categoría no encontrada con id: " + id));
    }

    // delete
    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        categoriaRepository.deleteById(id);
    }

}