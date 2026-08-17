package com.printeando3d.gestion_pedidos.controller;

import com.printeando3d.gestion_pedidos.model.EstadoPedido;
import com.printeando3d.gestion_pedidos.model.Pedido;
import com.printeando3d.gestion_pedidos.repository.PedidoRepository;
import com.printeando3d.gestion_pedidos.service.GestorService;
import com.printeando3d.gestion_pedidos.dto.PedidoRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoRepository pedidoRepository;
    private final GestorService gestorService;

    // Esto es la Inyección de Dependencias por Constructor
    public PedidoController(PedidoRepository pedidoRepository, GestorService gestorService) {
        this.pedidoRepository = pedidoRepository;
        this.gestorService = gestorService;
    }

    // read by Id
    @GetMapping("/{id}")
    public ResponseEntity<Pedido> obtenerPorId(@PathVariable Long id) {
        return pedidoRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // read all
    @GetMapping
    public ResponseEntity<List<Pedido>> listarTodos() {
        return ResponseEntity.ok(pedidoRepository.findAll());
    }

    // create
    @PostMapping
    public ResponseEntity<Pedido> guardar(@RequestBody PedidoRequest request) {
        Pedido pedidoArmado = gestorService.crearPedido(request.getClienteId(), request.getItems());
        Pedido pedidoGuardado = pedidoRepository.save(pedidoArmado);
        return new ResponseEntity<> (pedidoGuardado, HttpStatus.CREATED);
    }

    // update
    @PutMapping("/{id}")
    public ResponseEntity<Pedido> actualizar(@PathVariable Long id, @RequestBody Pedido datosActualizados) {
        return pedidoRepository.findById(id)
                .map(pedido -> {
                    pedido.setEstado(datosActualizados.getEstado());
                    pedido.setPrecioTotal(datosActualizados.getPrecioTotal());
                    pedido.setFecha(datosActualizados.getFecha());
                    
                    Pedido actualizado = pedidoRepository.save(pedido);
                    return ResponseEntity.ok(actualizado);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // delete
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if(pedidoRepository.existsById(id)) {
            pedidoRepository.deleteById(id);
            return  ResponseEntity.noContent().build();
        }
        return  ResponseEntity.notFound().build();
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<Pedido> actualizarEstado(@PathVariable Long id, @RequestBody EstadoPedido nuevoEstado) {
        return pedidoRepository.findById(id)
                .map(pedido -> {
                    pedido.setEstado(nuevoEstado);
                    Pedido actualizado = pedidoRepository.save(pedido);
                    return ResponseEntity.ok(actualizado);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/entrega")
    public ResponseEntity<Pedido> agregarEntrega(@PathVariable Long id, @RequestBody com.printeando3d.gestion_pedidos.model.Entrega entrega) {
        return pedidoRepository.findById(id)
            .map(pedido -> {
                entrega.setPedido(pedido);
                pedido.setEntrega(entrega);
                Pedido actualizado = pedidoRepository.save(pedido);
                return ResponseEntity.ok(actualizado);
            })
            .orElse(ResponseEntity.notFound().build());
    }
}
