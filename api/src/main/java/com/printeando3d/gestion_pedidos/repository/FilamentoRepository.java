package com.printeando3d.gestion_pedidos.repository;

import com.printeando3d.gestion_pedidos.model.Filamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FilamentoRepository extends JpaRepository<Filamento, Long> {
    // Al extender de JpaRepository, ya tenemos métodos para:
    // .save(filamento) -> Guardar
    // .findAll()       -> Listar todos
    // .findById(id)    -> Buscar por ID
    // .delete(id)      -> Borrar
}
