package com.printeando3d.gestion_pedidos.service;

import com.printeando3d.gestion_pedidos.dto.ItemRequest;
import com.printeando3d.gestion_pedidos.model.*;
import com.printeando3d.gestion_pedidos.repository.*;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class GestorService {

    private final CalculadoraDePrecios calculadora;
    private final ConfiguracionRepository configRepo;
    private final ClienteRepository clienteRepo;
    private final VarianteModeloRepository varianteRepo;
    private final FilamentoRepository filamentoRepo;

    public GestorService(CalculadoraDePrecios calculadora, ConfiguracionRepository configRepo, ClienteRepository clienteRepo, VarianteModeloRepository varianteRepo, FilamentoRepository filamentoRepo) {
        this.calculadora = calculadora;
        this.configRepo = configRepo;
        this.clienteRepo = clienteRepo;
        this.varianteRepo = varianteRepo;
        this.filamentoRepo = filamentoRepo;
    }


    public Pedido crearPedido(Long clienteId, List<ItemRequest> items) {
        // 1. Buscamos la configuración y el cliente
        Configuracion config = configRepo.findById(1L)
                .orElseThrow(() -> new RuntimeException("Configuración no inicializada"));
        Cliente cliente = clienteRepo.findById(clienteId)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

        // 2. Instanciamos el Pedido (El "Contenedor")
        Pedido nuevoPedido = new Pedido();
        nuevoPedido.setCliente(cliente);
        nuevoPedido.setFecha(LocalDateTime.now());
        nuevoPedido.setEstado(EstadoPedido.MANDAR_DISEÑO);

        List<DetallePedido> detalles = new ArrayList<>();
        //double totalPedido = 0;


        // 3. Procesamos cada ítem
        for (ItemRequest item : items) {

            VarianteModelo varianteReal = varianteRepo.findById(item.getVarianteId())
                    .orElseThrow(() -> new RuntimeException("Variante no encontrada con ID: " + item.getVarianteId()));
            
            Filamento filamentoReal = filamentoRepo.findById(item.getFilamentoId())
                    .orElseThrow(() -> new RuntimeException("Filamento no encontrado con ID: " + item.getFilamentoId()));
            
            Double descuentoReq = item.getDescuento() != null ? item.getDescuento() : 0.0;
            // Pasamos 'config' y 'nuevoPedido' como parámetros
            DetallePedido detalle = crearDetalle(
                    varianteReal,
                    filamentoReal,
                    item.getCantidad(),
                    config,
                    nuevoPedido,
                    descuentoReq
            );
            detalle.setObservaciones(item.getObservaciones());
            detalles.add(detalle);
        }


        // 4. Cerramos el pedido con el total
        nuevoPedido.setDetallesPedido(detalles);
        this.finalizarPedido(nuevoPedido);

        return nuevoPedido;
    }


    // 1. Calcular UNA línea (Detalle)
    public DetallePedido crearDetalle(VarianteModelo variante, Filamento filamento, int cantidad, Configuracion config, Pedido pedido, Double descuento) {

        // El gestor usa la calculadora
        Double precioUnitario = calculadora.calcularPrecioUnitario(variante, filamento, config);

        DetallePedido detalle = new DetallePedido();
        detalle.setVarianteModelo(variante);
        detalle.setFilamento(filamento);
        detalle.setCantidad(cantidad);
        detalle.setPrecioUnitario(precioUnitario);
        detalle.setDescuento(descuento);

        detalle.setPedido(pedido);

        // El detalle calcula su propio subtotal (lógica interna de la entidad)
        detalle.calcularSubtotal();

        return detalle;
    }

    // 2. Calcular todo el Pedido
    public void finalizarPedido(Pedido pedido) {
        double total = 0;
        if(pedido.getDetallesPedido() != null) {
            for (DetallePedido detalle : pedido.getDetallesPedido()) {
                total += detalle.getSubtotal();
            }
        }
        pedido.setPrecioTotal(total);
    }
}