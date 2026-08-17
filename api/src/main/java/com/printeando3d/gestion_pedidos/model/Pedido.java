package com.printeando3d.gestion_pedidos.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "pedidos")
@Data
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id") // Esto fuerza a que aparezca en el JSON
    private Long id;

    @Enumerated(EnumType.STRING)
    private EstadoPedido estado;

    private Double precioTotal;

    private LocalDateTime fecha;

    @ManyToOne
    @JoinColumn(name = "id_cliente")
    private Cliente cliente;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DetallePedido> detallesPedido;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "id_entrega")
    private Entrega entrega;


    // Constructor vacío necesario para JPA
    public Pedido() {}

    
}
