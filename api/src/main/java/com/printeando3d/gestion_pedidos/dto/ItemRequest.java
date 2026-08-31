package com.printeando3d.gestion_pedidos.dto;

import lombok.Data;

@Data
public class ItemRequest {
    private Long varianteId;
    private Long filamentoId;
    private Integer cantidad;
    private String observaciones;
    private Double descuento;
}