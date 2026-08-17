package com.printeando3d.gestion_pedidos.controller;


import com.printeando3d.gestion_pedidos.model.Cliente;
import com.printeando3d.gestion_pedidos.repository.ClienteRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteRepository clienteRepository;

    // Esto es la Inyección de Dependencias por Constructor
    public ClienteController(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    // read by Id
    @GetMapping("/{id}")
    public ResponseEntity<Cliente> obtenerPorId(@PathVariable Long id) {

        return clienteRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());

    }

    // read all
    @GetMapping
    public List<Cliente> listarTodos() {
        return clienteRepository.findAll();
    }

    // create
    @PostMapping
    public ResponseEntity<Cliente> guardar(@RequestBody Cliente cliente) {

        Cliente nuevoCliente = clienteRepository.save(cliente);
        return new ResponseEntity<> (nuevoCliente, HttpStatus.CREATED);
    }

    // update
    @PutMapping("/{id}")
    public ResponseEntity<Cliente> actualizar(@PathVariable Long id, @RequestBody Cliente datosActualizados) {
        return clienteRepository.findById(id)
                .map(cliente -> {
                    cliente.setNombre(datosActualizados.getNombre());
                    cliente.setApellido(datosActualizados.getApellido());
                    cliente.setCelular(datosActualizados.getCelular());
                    cliente.setDomicilio(datosActualizados.getDomicilio());
                    Cliente actualizado = clienteRepository.save(cliente);
                    return ResponseEntity.ok(actualizado);
                })
                .orElse(ResponseEntity.notFound().build());
    }


    // delete
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if(clienteRepository.existsById(id)) {
            clienteRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

}
