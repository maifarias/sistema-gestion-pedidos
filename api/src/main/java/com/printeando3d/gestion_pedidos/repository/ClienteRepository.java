package com.printeando3d.gestion_pedidos.repository;

import com.printeando3d.gestion_pedidos.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long> {




}
