package com.printeando3d.gestion_pedidos.repository;

import com.printeando3d.gestion_pedidos.model.Configuracion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ConfiguracionRepository extends JpaRepository<Configuracion, Long> {
    // Al extender de JpaRepository, ya tenemos métodos para:
    // .save(filamento) -> Guardar
    // .findAll()       -> Listar todos
    // .findById(id)    -> Buscar por ID
    // .delete(id)      -> Borrar
}
