package com.printeando3d.gestion_pedidos.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;



@Entity
@Table(name = "detallePedido")
@Data
public class DetallePedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id") // Esto fuerza a que aparezca en el JSON
    private Long id;

    private int cantidad;
    private double precioUnitario;
    private double descuento;
    private double subtotal;
    private String observaciones;

    @ManyToOne
    @JoinColumn(name = "id_pedido")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Pedido pedido;

    @ManyToOne
    @JoinColumn(name = "id_filamento")
    private Filamento filamento;

    @ManyToOne
    @JoinColumn(name = "id_varianteModelo")
    private VarianteModelo varianteModelo;


    // Constructor vacío necesario para JPA
    public DetallePedido() {}

    public void calcularSubtotal() {
        this.subtotal = (this.precioUnitario * this.cantidad) - this.descuento;
    }

}
