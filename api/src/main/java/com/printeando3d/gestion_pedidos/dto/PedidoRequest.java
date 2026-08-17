package com.printeando3d.gestion_pedidos.dto;

import lombok.Data;
import java.util.List;

@Data
public class PedidoRequest {
    private Long clienteId;
    private List<ItemRequest> items;
}